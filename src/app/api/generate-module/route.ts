import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

// ─── Types ──────────────────────────────────────────────
interface ModuleRequestBody {
  sourceText: string;
}

interface ExtractedConcept {
  name: string;
  description: string;
  importance: "High" | "Medium" | "Low";
}

interface ModuleResponse {
  moduleTitle: string;
  summary: string;
  estimatedTimeMinutes: number;
  extractedConcepts: ExtractedConcept[];
  adaptivePacingRule: string;
}

// ─── System prompt ──────────────────────────────────────
const SYSTEM_PROMPT = `You are an expert curriculum designer and educational AI. Your task is to analyze raw study notes or educational text provided by a student, and produce a structured Study Module in strict JSON format.

RULES:
- Analyze the provided sourceText deeply. Identify core topics, key definitions, and relationships between concepts.
- Produce a concise, engaging moduleTitle that captures the essence of the material.
- Write a 2-sentence summary that gives a high-level overview.
- Estimate a realistic study time in minutes (estimatedTimeMinutes) based on the volume and complexity.
- Extract between 4 and 8 core concepts. Each concept must have:
  - "name": a short label
  - "description": a clear, simple 1-2 sentence explanation
  - "importance": one of "High", "Medium", or "Low"
- Provide one adaptivePacingRule — a concrete recommendation for pacing the study session (e.g., breaks, review order, spaced repetition hints).
- Output ONLY the JSON object. No markdown fences, no conversational text, no preamble.

OUTPUT SCHEMA (strict — follow exactly):
{
  "moduleTitle": "string",
  "summary": "string — 2 sentences",
  "estimatedTimeMinutes": number,
  "extractedConcepts": [
    {
      "name": "string",
      "description": "string",
      "importance": "High" | "Medium" | "Low"
    }
  ],
  "adaptivePacingRule": "string"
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
    let body: ModuleRequestBody;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON in request body." },
        { status: 400 },
      );
    }

    const { sourceText } = body;

    if (
      !sourceText ||
      typeof sourceText !== "string" ||
      sourceText.trim().length < 20
    ) {
      return NextResponse.json(
        {
          error:
            "`sourceText` is required and must be at least 20 characters of study material.",
        },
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
        temperature: 0.6,
        maxOutputTokens: 2048,
      },
    });

    // 4. Prompt — send the student's raw text
    const userPrompt = `Analyze the following study material and produce a structured Study Module:\n\n---\n${sourceText.trim()}\n---`;

    const result = await model.generateContent(userPrompt);

    // 5. Extract text — guard against empty / blocked responses
    let text: string;
    try {
      text = result.response.text();
    } catch (extractErr) {
      console.error("[generate-module] Could not extract text:", extractErr);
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

    console.log("[generate-module] Cleaned Gemini output:", text.slice(0, 300));

    // 6. Parse the JSON response
    let module: ModuleResponse;
    try {
      module = JSON.parse(text);
    } catch {
      return NextResponse.json(
        { error: "Gemini returned non-JSON output.", raw: text },
        { status: 502 },
      );
    }

    // 6. Validate shape
    if (
      typeof module.moduleTitle !== "string" ||
      typeof module.summary !== "string" ||
      typeof module.estimatedTimeMinutes !== "number" ||
      !Array.isArray(module.extractedConcepts) ||
      module.extractedConcepts.length === 0 ||
      typeof module.adaptivePacingRule !== "string"
    ) {
      return NextResponse.json(
        {
          error: "Gemini response did not match the expected schema.",
          raw: module,
        },
        { status: 502 },
      );
    }

    // 7. Validate each concept
    for (const concept of module.extractedConcepts) {
      if (
        typeof concept.name !== "string" ||
        typeof concept.description !== "string" ||
        !["High", "Medium", "Low"].includes(concept.importance)
      ) {
        return NextResponse.json(
          {
            error: "One or more extractedConcepts have invalid shape.",
            raw: module,
          },
          { status: 502 },
        );
      }
    }

    // 8. Success
    return NextResponse.json(module, { status: 200 });
  } catch (err: unknown) {
    console.error("[generate-module] Unexpected error:", err);
    const message =
      err instanceof Error ? err.message : "An unknown error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
