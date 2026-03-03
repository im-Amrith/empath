"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  CheckCircle2,
  Clock,
  Sparkles,
  Users,
  XCircle,
} from "lucide-react";
import { C } from "@/lib/constants";

// ─── Quiz Data ──────────────────────────────────────────
export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

/** Fallback used when the API is unreachable or key is missing. */
export const FALLBACK_QUIZ: QuizQuestion = {
  question:
    "AI Check-in: What is the worst-case time complexity of Merge Sort?",
  options: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"],
  correctIndex: 1,
  explanation:
    "Merge Sort always divides the array in half and takes linear time to merge, giving O(n log n) in all cases.",
};

const TIMER_DURATION = 30; // seconds

// ─── Animations ─────────────────────────────────────────
const backdropVariant = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.45, ease: "easeOut" as const },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.55, ease: "easeIn" as const },
  },
};

const cardVariant = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 240,
      damping: 24,
      delay: 0.1,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.92,
    y: -30,
    transition: { duration: 0.35, ease: [0.4, 0, 1, 1] as const },
  },
};

const optionVariant = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.25 + i * 0.08,
      type: "spring" as const,
      stiffness: 260,
      damping: 22,
    },
  }),
};

// ─── Component ──────────────────────────────────────────
interface QuizOverlayProps {
  onResolved: () => void;
  quiz?: QuizQuestion;
}

export default function QuizOverlay({ onResolved, quiz }: QuizOverlayProps) {
  const QUIZ = quiz ?? FALLBACK_QUIZ;
  const [selected, setSelected] = useState<number | null>(null);
  const [resolved, setResolved] = useState(false);
  const [peerCount, setPeerCount] = useState(1);
  const [timeLeft, setTimeLeft] = useState(TIMER_DURATION);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Timer countdown ──────────────────────────────────
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Auto-select when timer runs out (force wrong)
  useEffect(() => {
    if (timeLeft === 0 && selected === null) {
      // Pick an incorrect option to trigger resolution
      const wrong = QUIZ.correctIndex === 0 ? 1 : 0;
      setSelected(wrong);
    }
  }, [timeLeft, selected, QUIZ.correctIndex]);

  // ── Simulate peers answering ─────────────────────────
  useEffect(() => {
    if (selected === null) return;
    if (timerRef.current) clearInterval(timerRef.current);
    const timers = [
      setTimeout(() => setPeerCount(2), 500),
      setTimeout(() => setPeerCount(3), 1200),
      setTimeout(() => setPeerCount(4), 1800),
    ];
    const resolve = setTimeout(() => setResolved(true), 2000);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(resolve);
    };
  }, [selected]);

  // ── Dismiss after resolution ─────────────────────────
  useEffect(() => {
    if (!resolved) return;
    const t = setTimeout(onResolved, 1400);
    return () => clearTimeout(t);
  }, [resolved, onResolved]);

  const handleSelect = useCallback(
    (i: number) => {
      if (selected !== null) return;
      setSelected(i);
    },
    [selected],
  );

  const isCorrect = selected === QUIZ.correctIndex;
  const timerPct = (timeLeft / TIMER_DURATION) * 100;
  const timerColor =
    timeLeft > 15 ? C.orange : timeLeft > 7 ? "#FFB347" : "#FF5252";

  return (
    <AnimatePresence>
      {!resolved && (
        <motion.div
          key="quiz-backdrop"
          variants={backdropVariant}
          initial="hidden"
          animate="visible"
          exit="exit"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            display: "grid",
            placeItems: "center",
            background: "rgba(10, 10, 10, 0.65)",
            backdropFilter: "blur(32px)",
            WebkitBackdropFilter: "blur(32px)",
          }}
        >
          <motion.div
            variants={cardVariant}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={{
              width: "min(94vw, 640px)",
              borderRadius: 28,
              background:
                "linear-gradient(145deg, rgba(244,240,230,0.09) 0%, rgba(74,72,57,0.08) 100%)",
              backdropFilter: "blur(56px)",
              WebkitBackdropFilter: "blur(56px)",
              border: `1.5px solid ${C.glassBorder}`,
              boxShadow: `
                0 0 0 1px rgba(255,255,255,0.04),
                0 32px 100px rgba(0,0,0,0.45),
                inset 0 1px 0 rgba(255,255,255,0.1)
              `,
              overflow: "hidden",
              position: "relative",
            }}
          >
            {/* ── Timer Bar (top edge) ───────────────────── */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 4,
                background: "rgba(255,255,255,0.04)",
                overflow: "hidden",
                borderRadius: "28px 28px 0 0",
              }}
            >
              <motion.div
                animate={{ width: `${timerPct}%` }}
                transition={{ duration: 0.9, ease: "linear" }}
                style={{
                  height: "100%",
                  background: timerColor,
                  boxShadow: `0 0 12px ${timerColor}66`,
                  borderRadius: "4px 0 0 0",
                }}
              />
            </div>

            {/* ── Header ─────────────────────────────────── */}
            <div
              style={{
                padding: "30px 32px 22px",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 16,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 14,
                      background: `linear-gradient(135deg, ${C.orange}, #FF6B2B)`,
                      display: "grid",
                      placeItems: "center",
                      boxShadow: `0 4px 16px rgba(255,77,0,0.35)`,
                    }}
                  >
                    <Brain size={20} style={{ color: "white" }} />
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        textTransform: "uppercase",
                        letterSpacing: "0.12em",
                        color: C.orange,
                      }}
                    >
                      AI Intervention
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "rgba(244,240,230,0.45)",
                        fontWeight: 500,
                      }}
                    >
                      Focus dropped — let&apos;s re-engage the room!
                    </div>
                  </div>
                </div>

                {/* Timer badge */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "6px 12px",
                    borderRadius: 12,
                    background:
                      timeLeft <= 7
                        ? "rgba(255,82,82,0.15)"
                        : "rgba(255,255,255,0.05)",
                    border: `1px solid ${timeLeft <= 7 ? "rgba(255,82,82,0.3)" : "rgba(255,255,255,0.08)"}`,
                  }}
                >
                  <Clock
                    size={13}
                    style={{ color: timerColor }}
                  />
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 800,
                      color: timerColor,
                      fontVariantNumeric: "tabular-nums",
                      minWidth: 22,
                      textAlign: "right",
                    }}
                  >
                    {timeLeft}s
                  </span>
                </div>
              </div>

              <p
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: C.offWhite,
                  lineHeight: 1.55,
                  margin: 0,
                }}
              >
                {QUIZ.question}
              </p>
            </div>

            {/* ── Answer Grid (Bento 2×2) ────────────────── */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 12,
                padding: "22px 28px",
              }}
            >
              {QUIZ.options.map((opt, i) => {
                const isThis = selected === i;
                const wasCorrect = selected !== null && i === QUIZ.correctIndex;
                const locked = selected !== null;

                let bg = "rgba(244, 240, 230, 0.05)";
                let border = "1.5px solid rgba(255,255,255,0.08)";
                let textColor: string = C.offWhite;
                let chipBg = "rgba(255,255,255,0.06)";
                let chipColor = "rgba(244,240,230,0.5)";
                let shadow = "none";

                if (isThis && isCorrect) {
                  bg = "rgba(255, 77, 0, 0.18)";
                  border = `2px solid ${C.orange}`;
                  textColor = C.orange;
                  chipBg = C.orange;
                  chipColor = "white";
                  shadow = `0 4px 20px rgba(255,77,0,0.2)`;
                } else if (isThis && !isCorrect) {
                  bg = "rgba(255, 60, 60, 0.14)";
                  border = "2px solid rgba(255, 60, 60, 0.55)";
                  textColor = "#FF6B6B";
                  chipBg = "#FF6B6B";
                  chipColor = "white";
                  shadow = "0 4px 20px rgba(255,60,60,0.15)";
                } else if (wasCorrect && locked) {
                  bg = "rgba(255, 77, 0, 0.1)";
                  border = `1.5px solid rgba(255,77,0,0.35)`;
                  textColor = C.orange;
                  chipBg = `rgba(255,77,0,0.2)`;
                  chipColor = C.orange;
                }

                return (
                  <motion.button
                    key={i}
                    custom={i}
                    variants={optionVariant}
                    initial="hidden"
                    animate="visible"
                    whileHover={
                      locked
                        ? {}
                        : {
                            scale: 1.025,
                            boxShadow: "0 6px 24px rgba(255,77,0,0.15)",
                            borderColor: "rgba(255,77,0,0.3)",
                          }
                    }
                    whileTap={locked ? {} : { scale: 0.97 }}
                    onClick={() => handleSelect(i)}
                    style={{
                      background: bg,
                      border,
                      borderRadius: 18,
                      padding: "20px 18px",
                      cursor: locked ? "default" : "pointer",
                      textAlign: "left",
                      fontSize: 14,
                      fontWeight: 600,
                      color: textColor,
                      fontFamily: "'Inter', system-ui, sans-serif",
                      transition: "background 0.3s, border 0.3s, color 0.3s",
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      boxShadow: shadow,
                      minHeight: 64,
                    }}
                  >
                    <span
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 10,
                        background: chipBg,
                        display: "grid",
                        placeItems: "center",
                        fontSize: 12,
                        fontWeight: 800,
                        color: chipColor,
                        flexShrink: 0,
                        transition: "background 0.3s, color 0.3s",
                      }}
                    >
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span style={{ lineHeight: 1.4 }}>{opt}</span>
                  </motion.button>
                );
              })}
            </div>

            {/* ── Explanation (shown after answer) ────────── */}
            <AnimatePresence>
              {selected !== null && QUIZ.explanation && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.35, ease: "easeOut" as const }}
                  style={{ overflow: "hidden" }}
                >
                  <div
                    style={{
                      margin: "0 28px",
                      padding: "14px 16px",
                      borderRadius: 14,
                      background: "rgba(255,77,0,0.06)",
                      border: "1px solid rgba(255,77,0,0.15)",
                      fontSize: 12,
                      fontWeight: 500,
                      color: "rgba(244,240,230,0.7)",
                      lineHeight: 1.6,
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 8,
                    }}
                  >
                    <Sparkles
                      size={14}
                      style={{
                        color: C.orange,
                        flexShrink: 0,
                        marginTop: 2,
                      }}
                    />
                    {QUIZ.explanation}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Footer status ──────────────────────────── */}
            <div
              style={{
                padding: "18px 28px 26px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 12,
                  color: "rgba(244,240,230,0.5)",
                  fontWeight: 500,
                }}
              >
                <Users size={14} style={{ color: C.pitch }} />
                {selected === null ? (
                  "Waiting for your answer…"
                ) : (
                  <>
                    Waiting for peers… ({peerCount}/4 answered)
                    <motion.span
                      animate={{ opacity: [1, 0.3, 1] }}
                      transition={{ repeat: Infinity, duration: 1.2 }}
                    >
                      ●
                    </motion.span>
                  </>
                )}
              </div>

              <AnimatePresence>
                {selected !== null && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8, x: 10 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{
                      type: "spring" as const,
                      stiffness: 280,
                      damping: 18,
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 13,
                      fontWeight: 700,
                      color: isCorrect ? C.orange : "#FF6B6B",
                      padding: "5px 12px",
                      borderRadius: 10,
                      background: isCorrect
                        ? "rgba(255,77,0,0.1)"
                        : "rgba(255,60,60,0.1)",
                    }}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 size={16} /> Correct!
                      </>
                    ) : (
                      <>
                        <XCircle size={16} /> Incorrect
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
