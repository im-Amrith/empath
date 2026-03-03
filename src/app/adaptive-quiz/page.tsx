"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Brain, ArrowRight, Zap, Trophy, XCircle } from "lucide-react";
import { C } from "@/lib/constants";

/* ═══════════════════════════════════════════════════════════
   Types
   ═══════════════════════════════════════════════════════════ */
type Difficulty = "easy" | "medium" | "hard";

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

/* ═══════════════════════════════════════════════════════════
   Difficulty colour map
   ═══════════════════════════════════════════════════════════ */
const DIFF_META: Record<
  Difficulty,
  { label: string; bg: string; text: string; glow: string }
> = {
  easy: {
    label: "Easy",
    bg: "rgba(244,240,230,0.12)",
    text: C.offWhite,
    glow: "0 0 14px rgba(244,240,230,0.15)",
  },
  medium: {
    label: "Medium",
    bg: "rgba(74,72,57,0.25)",
    text: "#C8C1A9",
    glow: `0 0 14px ${C.pitch}66`,
  },
  hard: {
    label: "Hard",
    bg: "rgba(255,77,0,0.18)",
    text: C.orange,
    glow: `0 0 14px ${C.orange}55`,
  },
};

/* ═══════════════════════════════════════════════════════════
   Motion variants
   ═══════════════════════════════════════════════════════════ */
const questionVariants = {
  enter: { x: 280, opacity: 0, scale: 0.96 },
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: { type: "spring" as const, stiffness: 220, damping: 26 },
  },
  exit: {
    x: -280,
    opacity: 0,
    scale: 0.96,
    transition: { duration: 0.28, ease: "easeIn" as const },
  },
};

const optionVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.97 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { delay: 0.06 * i, type: "spring" as const, stiffness: 240, damping: 22 },
  }),
};

/* ═══════════════════════════════════════════════════════════
   Page Component
   ═══════════════════════════════════════════════════════════ */
export default function AdaptiveQuizPage() {
  /* ── state ── */
  const [topic, setTopic] = useState("Data Structures & Algorithms");
  const [editingTopic, setEditingTopic] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<QuizQuestion | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [questionKey, setQuestionKey] = useState(0);
  const [apiError, setApiError] = useState<string | null>(null);

  const controllerRef = useRef<AbortController | null>(null);

  /* keep difficulty in a ref so the closure in handleAnswer always reads the latest */
  const diffRef = useRef<Difficulty>(difficulty);
  diffRef.current = difficulty;

  /* ── fetch next question ── */
  const fetchNextQuestion = useCallback(
    async (diff?: Difficulty) => {
      const useDiff = diff ?? diffRef.current;
      setIsLoading(true);
      setSelectedIdx(null);
      setShowFeedback(false);
      setApiError(null);

      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;

      try {
        const res = await fetch("/api/generate-quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic, difficulty: useDiff }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({ error: "Unknown error" }));
          throw new Error(err.error || `Server returned ${res.status}`);
        }

        const data: QuizQuestion = await res.json();
        setCurrentQuestion(data);
        setQuestionKey((k) => k + 1);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setApiError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setIsLoading(false);
      }
    },
    [topic],
  );

  /* ── adaptive answer handler ── */
  const handleAnswer = useCallback(
    (idx: number) => {
      if (!currentQuestion || showFeedback) return;

      setSelectedIdx(idx);
      setShowFeedback(true);
      setTotalAnswered((t) => t + 1);

      const isCorrect = idx === currentQuestion.correctAnswerIndex;

      if (isCorrect) {
        const newStreak = streak + 1;
        setScore((s) => s + 1);
        setStreak(newStreak);

        // Upgrade logic — after 2 consecutive correct answers
        if (newStreak >= 2) {
          if (diffRef.current === "easy") {
            setDifficulty("medium");
            setStreak(0);
          } else if (diffRef.current === "medium") {
            setDifficulty("hard");
            setStreak(0);
          }
          // stay at hard, keep counting the streak
        }
      } else {
        setStreak(0);

        // Downgrade logic
        if (diffRef.current === "hard") {
          setDifficulty("medium");
        } else if (diffRef.current === "medium") {
          setDifficulty("easy");
        }
      }
    },
    [currentQuestion, showFeedback, streak],
  );

  /* ── initial fetch ── */
  useEffect(() => {
    fetchNextQuestion("medium");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── derived ── */
  const dm = DIFF_META[difficulty];
  const isCorrectAnswer =
    selectedIdx !== null &&
    currentQuestion !== null &&
    selectedIdx === currentQuestion.correctAnswerIndex;

  /* ═══════════════════ RENDER ════════════════════════════ */
  return (
    <div
      style={{
        maxWidth: 760,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: 24,
        paddingBottom: 48,
      }}
    >
      {/* ══════════════ TOP HUD ══════════════════════════ */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 24 }}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          padding: "16px 22px",
          borderRadius: 22,
          background: "rgba(10,10,10,0.55)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          border: `1px solid ${C.glassBorder}`,
          boxShadow: "0 8px 32px rgba(0,0,0,0.25)",
        }}
      >
        {/* Topic */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0 }}>
          <Brain size={18} style={{ color: C.orange, flexShrink: 0 }} />
          {editingTopic ? (
            <input
              autoFocus
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onBlur={() => setEditingTopic(false)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setEditingTopic(false);
                  fetchNextQuestion();
                }
              }}
              style={{
                flex: 1,
                background: "rgba(244,240,230,0.08)",
                border: `1px solid ${C.orange}55`,
                borderRadius: 10,
                padding: "6px 12px",
                fontSize: 13,
                fontWeight: 600,
                color: C.offWhite,
                outline: "none",
                fontFamily: "inherit",
              }}
            />
          ) : (
            <span
              onClick={() => setEditingTopic(true)}
              title="Click to change topic"
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: C.offWhite,
                cursor: "pointer",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {topic}
            </span>
          )}
        </div>

        {/* Difficulty badge */}
        <motion.div
          key={difficulty}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 360, damping: 20 }}
          style={{
            padding: "5px 14px",
            borderRadius: 10,
            background: dm.bg,
            color: dm.text,
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            boxShadow: dm.glow,
          }}
        >
          {dm.label}
        </motion.div>

        {/* Score */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "5px 14px",
            borderRadius: 10,
            background: "rgba(244,240,230,0.06)",
            fontSize: 12,
            fontWeight: 700,
            color: C.offWhite,
          }}
        >
          <Trophy size={13} style={{ color: "#FFD700" }} />
          {score}/{totalAnswered}
        </div>

        {/* Streak */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            padding: "5px 14px",
            borderRadius: 10,
            background:
              streak >= 2
                ? "rgba(255,77,0,0.15)"
                : "rgba(244,240,230,0.06)",
            fontSize: 12,
            fontWeight: 700,
            color: streak >= 2 ? C.orange : C.offWhite,
            transition: "all 0.3s",
          }}
        >
          <Flame
            size={14}
            style={{
              color: streak >= 2 ? C.orange : "rgba(244,240,230,0.4)",
              transition: "color 0.3s",
            }}
          />
          {streak}
        </div>
      </motion.div>

      {/* ══════════════ MAIN QUIZ AREA ══════════════════ */}
      <div style={{ position: "relative", minHeight: 420 }}>
        {/* Loading overlay */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              style={{
                position: "absolute",
                inset: 0,
                zIndex: 10,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 18,
                borderRadius: 24,
                background: "rgba(10,10,10,0.7)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
              }}
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.6, ease: "linear" }}
              >
                <Zap size={28} style={{ color: C.orange }} />
              </motion.div>
              <motion.p
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ repeat: Infinity, duration: 2 }}
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: C.offWhite,
                  textAlign: "center",
                }}
              >
                AI is crafting your next challenge…
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error state */}
        <AnimatePresence>
          {apiError && !isLoading && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 14,
                padding: 48,
                borderRadius: 24,
                background: "rgba(10,10,10,0.55)",
                backdropFilter: "blur(24px)",
                border: "1px solid rgba(255,82,82,0.2)",
              }}
            >
              <XCircle size={32} style={{ color: "#FF6B6B" }} />
              <p style={{ fontSize: 13, fontWeight: 600, color: "#FF6B6B", textAlign: "center" }}>
                {apiError}
              </p>
              <motion.button
                onClick={() => fetchNextQuestion()}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                style={{
                  padding: "10px 24px",
                  borderRadius: 12,
                  border: "none",
                  background: C.orange,
                  color: "white",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Retry
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Question card */}
        <AnimatePresence mode="wait">
          {currentQuestion && !apiError && (
            <motion.div
              key={questionKey}
              variants={questionVariants}
              initial="enter"
              animate="center"
              exit="exit"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 22,
                padding: "32px 28px 28px",
                borderRadius: 24,
                background: "rgba(10,10,10,0.55)",
                backdropFilter: "blur(24px)",
                WebkitBackdropFilter: "blur(24px)",
                border: `1px solid ${C.glassBorder}`,
                boxShadow: "0 12px 48px rgba(0,0,0,0.3)",
              }}
            >
              {/* Question number chip */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: C.orange,
                    padding: "4px 10px",
                    borderRadius: 8,
                    background: "rgba(255,77,0,0.12)",
                  }}
                >
                  Question {totalAnswered + (showFeedback ? 0 : 1)}
                </span>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    color: "rgba(244,240,230,0.3)",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                  }}
                >
                  {difficulty} difficulty
                </span>
              </div>

              {/* Question text */}
              <h2
                style={{
                  fontSize: "clamp(17px, 3vw, 22px)",
                  fontWeight: 700,
                  lineHeight: 1.5,
                  color: C.offWhite,
                  margin: 0,
                }}
              >
                {currentQuestion.question}
              </h2>

              {/* Options — bento 2×2 grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                }}
              >
                {currentQuestion.options.map((opt, i) => {
                  const isSelected = selectedIdx === i;
                  const isCorrect = i === currentQuestion.correctAnswerIndex;
                  const revealed = showFeedback;

                  let bg = "rgba(244,240,230,0.04)";
                  let border = "rgba(244,240,230,0.08)";
                  let glow = "none";

                  if (revealed && isCorrect) {
                    bg = "rgba(34,197,94,0.14)";
                    border = "rgba(34,197,94,0.4)";
                    glow = "0 0 20px rgba(34,197,94,0.15)";
                  } else if (revealed && isSelected && !isCorrect) {
                    bg = "rgba(255,77,0,0.14)";
                    border = "rgba(255,77,0,0.4)";
                    glow = `0 0 20px ${C.orange}22`;
                  }

                  return (
                    <motion.button
                      key={i}
                      custom={i}
                      variants={optionVariants}
                      initial="hidden"
                      animate="visible"
                      onClick={() => handleAnswer(i)}
                      disabled={showFeedback}
                      whileHover={!showFeedback ? { scale: 1.02, borderColor: `${C.orange}88` } : {}}
                      whileTap={!showFeedback ? { scale: 0.98 } : {}}
                      style={{
                        position: "relative",
                        padding: "18px 16px",
                        borderRadius: 16,
                        background: bg,
                        border: `1.5px solid ${border}`,
                        backdropFilter: "blur(8px)",
                        WebkitBackdropFilter: "blur(8px)",
                        cursor: showFeedback ? "default" : "pointer",
                        textAlign: "left",
                        fontSize: 13,
                        fontWeight: 600,
                        lineHeight: 1.55,
                        color: C.offWhite,
                        fontFamily: "'Inter', system-ui, sans-serif",
                        boxShadow: glow,
                        transition: "background 0.25s, border-color 0.25s, box-shadow 0.25s",
                      }}
                    >
                      {/* option index badge */}
                      <span
                        style={{
                          position: "absolute",
                          top: 10,
                          right: 12,
                          fontSize: 10,
                          fontWeight: 800,
                          color:
                            revealed && isCorrect
                              ? "rgba(34,197,94,0.7)"
                              : revealed && isSelected
                                ? C.orange
                                : "rgba(244,240,230,0.2)",
                          transition: "color 0.25s",
                        }}
                      >
                        {String.fromCharCode(65 + i)}
                      </span>
                      {opt}
                    </motion.button>
                  );
                })}
              </div>

              {/* Feedback panel */}
              <AnimatePresence>
                {showFeedback && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 24 }}
                    style={{ overflow: "hidden" }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 14,
                        padding: "18px 20px",
                        borderRadius: 16,
                        background: isCorrectAnswer
                          ? "rgba(34,197,94,0.08)"
                          : "rgba(255,77,0,0.08)",
                        border: `1px solid ${
                          isCorrectAnswer
                            ? "rgba(34,197,94,0.2)"
                            : "rgba(255,77,0,0.2)"
                        }`,
                      }}
                    >
                      {/* Result label */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          fontSize: 13,
                          fontWeight: 800,
                          color: isCorrectAnswer ? "#22C55E" : C.orange,
                        }}
                      >
                        {isCorrectAnswer ? (
                          <>
                            <Zap size={15} /> Correct!
                          </>
                        ) : (
                          <>
                            <XCircle size={15} /> Incorrect
                          </>
                        )}
                      </div>

                      {/* Explanation */}
                      <p
                        style={{
                          fontSize: 13,
                          lineHeight: 1.65,
                          fontWeight: 500,
                          color: "rgba(244,240,230,0.65)",
                          margin: 0,
                        }}
                      >
                        {currentQuestion.explanation}
                      </p>

                      {/* Next button */}
                      <motion.button
                        onClick={() => fetchNextQuestion()}
                        whileHover={{
                          scale: 1.03,
                          boxShadow: `0 6px 24px ${C.orange}44`,
                        }}
                        whileTap={{ scale: 0.97 }}
                        style={{
                          alignSelf: "flex-end",
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          padding: "10px 22px",
                          borderRadius: 12,
                          border: "none",
                          background: C.orange,
                          color: "white",
                          fontSize: 13,
                          fontWeight: 700,
                          cursor: "pointer",
                          fontFamily: "'Inter', system-ui, sans-serif",
                          boxShadow: `0 4px 16px ${C.orange}33`,
                        }}
                      >
                        Next Question
                        <ArrowRight size={15} />
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
