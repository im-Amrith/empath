"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  MonitorPlay,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { C } from "@/lib/constants";
import VideoCard from "@/components/collaborate/VideoCard";
import QuizOverlay from "@/components/collaborate/QuizOverlay";
import type { QuizQuestion } from "@/components/collaborate/QuizOverlay";

// ─── Participants ───────────────────────────────────────
const PARTICIPANTS = [
  { name: "Alex", isYou: true },
  { name: "Sarah", isYou: false },
  { name: "David", isYou: false },
  { name: "Priya", isYou: false },
];

// ─── Page ───────────────────────────────────────────────
export default function CollaboratePage() {
  const [roomFocus, setRoomFocus] = useState(85);
  const [isInterventionActive, setIsInterventionActive] = useState(false);
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);
  const [quizData, setQuizData] = useState<QuizQuestion | undefined>(undefined);
  const drainRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Derived per-participant focus jitter
  const participantFocus = PARTICIPANTS.map((_, i) => {
    const jitter = [3, -5, 7, -2][i];
    return Math.max(0, Math.min(100, roomFocus + jitter));
  });

  /* ── AI Trigger: roomFocus < 50 → fetch quiz from Gemini ─── */
  useEffect(() => {
    if (roomFocus < 50 && !isInterventionActive && !isLoadingQuiz) {
      setIsLoadingQuiz(true);
      const controller = new AbortController();

      (async () => {
        try {
          const res = await fetch("/api/generate-quiz", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              topic: "Advanced Algorithms",
              difficulty: "medium",
            }),
            signal: controller.signal,
          });

          if (res.ok) {
            const data = await res.json();
            setQuizData({
              question: data.question,
              options: data.options,
              correctIndex:
                data.correctAnswerIndex ?? data.correctIndex ?? 1,
              explanation: data.explanation,
            });
          }
        } catch {
          // Fallback handled by QuizOverlay
          setQuizData(undefined);
        } finally {
          setIsLoadingQuiz(false);
          setIsInterventionActive(true);
        }
      })();

      return () => controller.abort();
    }
  }, [roomFocus, isInterventionActive, isLoadingQuiz]);

  /* ── Simulate Focus Drop → drains to 45% ───────────── */
  const simulateDrop = useCallback(() => {
    if (drainRef.current) return;
    drainRef.current = setInterval(() => {
      setRoomFocus((prev) => {
        if (prev <= 45) {
          if (drainRef.current) clearInterval(drainRef.current);
          drainRef.current = null;
          return 45;
        }
        return prev - 3;
      });
    }, 90);
  }, []);

  /* ── Quiz resolved → reset focus to 100% ───────────── */
  const handleResolved = useCallback(() => {
    setIsInterventionActive(false);
    setQuizData(undefined);
    // Animate focus back to 100
    const rise = setInterval(() => {
      setRoomFocus((prev) => {
        if (prev >= 100) {
          clearInterval(rise);
          return 100;
        }
        return prev + 4;
      });
    }, 50);
  }, []);

  /* ── Bar colour logic ──────────────────────────────── */
  const barColor =
    roomFocus >= 70
      ? C.orange
      : roomFocus >= 50
        ? C.pitch
        : "#FF5252";

  return (
    <>
      <div
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          fontFamily: "'Inter', system-ui, sans-serif",
        }}
      >
        {/* ═══════════ HEADER ═══════════════════════════ */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 28,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 16,
                background: `linear-gradient(135deg, ${C.orange}, #FF6B2B)`,
                display: "grid",
                placeItems: "center",
                boxShadow: "0 4px 16px rgba(255,77,0,0.3)",
              }}
            >
              <MonitorPlay size={22} style={{ color: "white" }} />
            </div>
            <div>
              <h1
                style={{
                  fontSize: 24,
                  fontWeight: 800,
                  color: C.offWhite,
                  margin: 0,
                  lineHeight: 1.2,
                  letterSpacing: "-0.02em",
                }}
              >
                Sync-Study Room
              </h1>
              <p
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: "rgba(244,240,230,0.4)",
                  margin: 0,
                  marginTop: 2,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span
                  style={{
                    color: C.orange,
                    fontWeight: 700,
                  }}
                >
                  Advanced Algorithms
                </span>
                <span style={{ opacity: 0.4 }}>·</span>
                <Users size={12} style={{ opacity: 0.5 }} />
                4 participants
              </p>
            </div>
          </div>

          {/* Simulate Drop button */}
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={simulateDrop}
            disabled={roomFocus < 50}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "11px 20px",
              borderRadius: 14,
              background: "rgba(255, 77, 0, 0.1)",
              border: "1px solid rgba(255, 77, 0, 0.25)",
              color: C.orange,
              fontSize: 13,
              fontWeight: 700,
              cursor: roomFocus < 50 ? "not-allowed" : "pointer",
              opacity: roomFocus < 50 ? 0.35 : 1,
              fontFamily: "'Inter', system-ui, sans-serif",
              transition: "opacity 0.3s",
            }}
          >
            <Zap size={15} />
            Simulate Drop
          </motion.button>
        </div>

        {/* ═══════════ ROOM FOCUS METER ════════════════ */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{
            borderRadius: 22,
            background: "rgba(244, 240, 230, 0.05)",
            backdropFilter: "blur(28px)",
            WebkitBackdropFilter: "blur(28px)",
            border: `1px solid ${C.glassBorder}`,
            padding: "20px 26px",
            marginBottom: 24,
            boxShadow: "0 4px 30px rgba(0,0,0,0.15)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Activity size={16} style={{ color: barColor }} />
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: C.offWhite,
                }}
              >
                Average Room Focus
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {roomFocus < 50 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    fontSize: 10,
                    fontWeight: 700,
                    color: "#FF5252",
                    background: "rgba(255,82,82,0.12)",
                    borderRadius: 8,
                    padding: "4px 10px",
                  }}
                >
                  <AlertTriangle size={11} />
                  Low Focus
                </motion.div>
              )}
              <span
                style={{
                  fontSize: 24,
                  fontWeight: 800,
                  color: barColor,
                  fontVariantNumeric: "tabular-nums",
                  minWidth: 54,
                  textAlign: "right",
                  transition: "color 0.3s",
                }}
              >
                {roomFocus}%
              </span>
            </div>
          </div>

          {/* Progress bar */}
          <div
            style={{
              height: 8,
              borderRadius: 4,
              background: "rgba(255,255,255,0.05)",
              overflow: "hidden",
            }}
          >
            <motion.div
              animate={{ width: `${roomFocus}%` }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              style={{
                height: "100%",
                borderRadius: 4,
                background: `linear-gradient(90deg, ${barColor}, ${barColor}cc)`,
                boxShadow: `0 0 16px ${barColor}55`,
              }}
            />
          </div>
        </motion.div>

        {/* ═══════════ VIDEO GRID 2×2 ═════════════════ */}
        <motion.div
          animate={{
            filter:
              isInterventionActive || isLoadingQuiz
                ? "blur(8px) brightness(0.45)"
                : "none",
            scale: isInterventionActive || isLoadingQuiz ? 0.97 : 1,
          }}
          transition={{ duration: 0.5 }}
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
          }}
        >
          {PARTICIPANTS.map((p, i) => (
            <VideoCard
              key={p.name}
              name={p.name}
              isYou={p.isYou}
              index={i}
              focusScore={participantFocus[i]}
              muted={i === 2}
            />
          ))}
        </motion.div>

        {/* ═══════════ ROOM INFO FOOTER ═══════════════ */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
            marginTop: 22,
            fontSize: 11,
            color: "rgba(244,240,230,0.3)",
            fontWeight: 500,
          }}
        >
          <span>🔒 End-to-end encrypted</span>
          <span style={{ opacity: 0.4 }}>·</span>
          <span>AI monitoring active</span>
          <span style={{ opacity: 0.4 }}>·</span>
          <span>Session 00:34:12</span>
        </div>
      </div>

      {/* ═══════════ LOADING STATE (pre-quiz) ════════ */}
      <AnimatePresence>
        {isLoadingQuiz && !isInterventionActive && (
          <motion.div
            key="loading-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 999,
              display: "grid",
              placeItems: "center",
              background: "rgba(10, 10, 10, 0.5)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 16,
                padding: "40px 48px",
                borderRadius: 24,
                background: "rgba(244, 240, 230, 0.06)",
                backdropFilter: "blur(40px)",
                WebkitBackdropFilter: "blur(40px)",
                border: `1px solid ${C.glassBorder}`,
                boxShadow: "0 24px 60px rgba(0,0,0,0.3)",
              }}
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
              >
                <Sparkles size={28} style={{ color: C.orange }} />
              </motion.div>
              <div style={{ textAlign: "center" }}>
                <p
                  style={{
                    fontSize: 15,
                    fontWeight: 700,
                    color: C.offWhite,
                    margin: 0,
                    marginBottom: 6,
                  }}
                >
                  AI detecting focus drop...
                </p>
                <p
                  style={{
                    fontSize: 12,
                    fontWeight: 500,
                    color: "rgba(244,240,230,0.45)",
                    margin: 0,
                  }}
                >
                  Generating interactive module...
                </p>
              </div>
              {/* Animated loading bar */}
              <div
                style={{
                  width: 180,
                  height: 3,
                  borderRadius: 2,
                  background: "rgba(255,255,255,0.06)",
                  overflow: "hidden",
                }}
              >
                <motion.div
                  animate={{ x: ["-100%", "100%"] }}
                  transition={{
                    repeat: Infinity,
                    duration: 1.2,
                    ease: "easeInOut",
                  }}
                  style={{
                    width: "40%",
                    height: "100%",
                    borderRadius: 2,
                    background: C.orange,
                    boxShadow: `0 0 10px ${C.orange}66`,
                  }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════════ QUIZ OVERLAY ═════════════════════ */}
      <AnimatePresence>
        {isInterventionActive && !isLoadingQuiz && (
          <QuizOverlay onResolved={handleResolved} quiz={quizData} />
        )}
      </AnimatePresence>
    </>
  );
}
