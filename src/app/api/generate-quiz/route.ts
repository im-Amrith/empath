import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

// ─── Types ──────────────────────────────────────────────
interface QuizRequestBody {
  topic: string;
  difficulty?: "easy" | "medium" | "hard";
}

interface QuizResponse {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

// ─── System prompt ──────────────────────────────────────
const SYSTEM_PROMPT = `You are an expert educational assessor and quiz master. Your task is to generate exactly ONE multiple-choice question about the provided topic.

RULES:
- The question must be well-formed, clear, and at the requested difficulty level.
- Provide exactly 4 answer options labelled implicitly by array index (0–3).
- Exactly ONE option must be correct.
- Distractors should be plausible but clearly wrong to someone who understands the material.
- Include a concise 1–2 sentence explanation of why the correct answer is right.
- Output ONLY the JSON object. No markdown fences, no extra text, no preamble.

OUTPUT SCHEMA (strict — follow exactly):
{
  "question": "string — the question text",
  "options": ["string", "string", "string", "string"],
  "correctAnswerIndex": 0,
  "explanation": "string — short explanation"
}`;

// ─── POST handler ───────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    // 1. Validate API key
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured on the server." },
        { status: 500 },
      );
    }

    // 2. Parse & validate request body
    let body: QuizRequestBody;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON in request body." },
        { status: 400 },
      );
    }

    const { topic, difficulty = "medium" } = body;

    if (!topic || typeof topic !== "string" || topic.trim().length === 0) {
      return NextResponse.json(
        { error: "`topic` is required and must be a non-empty string." },
        { status: 400 },
      );
    }

    // 3. Initialise Gemini
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.7,
        maxOutputTokens: 2048,
      },
    });

    // 4. Prompt
    const userPrompt = `Generate a ${difficulty}-difficulty multiple-choice question about: "${topic.trim()}"`;

    const result = await model.generateContent(userPrompt);

    // 5. Extract text — guard against empty / blocked responses
    let text: string;
    try {
      text = result.response.text();
    } catch (extractErr) {
      console.error("[generate-quiz] Could not extract text from Gemini response:", extractErr);
      console.error("[generate-quiz] Full response:", JSON.stringify(result.response, null, 2));
      return NextResponse.json(
        { error: "Gemini returned an empty or blocked response. Try again." },
        { status: 502 },
      );
    }

    // 6. Strip markdown fences if Gemini wraps the JSON
    text = text.trim();
    if (text.startsWith("```")) {
      text = text.replace(/^```[\w]*\n?/, "");
      text = text.replace(/\n?```\s*$/, "");
      text = text.trim();
    }

    // Also strip any leading non-JSON text (thinking models sometimes prepend text)
    const jsonStart = text.indexOf("{");
    if (jsonStart > 0) {
      text = text.slice(jsonStart);
    }

    console.log("[generate-quiz] Cleaned Gemini output:", text.slice(0, 300));

    // 7. Parse the JSON response
    let quiz: QuizResponse;
    try {
      quiz = JSON.parse(text);
    } catch {
      return NextResponse.json(
        {
          error: "Gemini returned non-JSON output.",
          raw: text,
        },
        { status: 502 },
      );
    }

    // 6. Validate shape
    if (
      typeof quiz.question !== "string" ||
      !Array.isArray(quiz.options) ||
      quiz.options.length !== 4 ||
      typeof quiz.correctAnswerIndex !== "number" ||
      quiz.correctAnswerIndex < 0 ||
      quiz.correctAnswerIndex > 3
    ) {
      return NextResponse.json(
        {
          error: "Gemini response did not match the expected schema.",
          raw: quiz,
        },
        { status: 502 },
      );
    }

    // 7. Success
    return NextResponse.json(quiz, { status: 200 });
  } catch (err: unknown) {
    console.error("[generate-quiz] Unexpected error:", err);
    const message =
      err instanceof Error ? err.message : "An unknown error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
