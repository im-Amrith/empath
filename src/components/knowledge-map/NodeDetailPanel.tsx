"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, AlertTriangle, BookOpen, ArrowRight, CheckCircle2 } from "lucide-react";
import { C } from "@/lib/constants";
import type { KNode } from "@/lib/knowledge-graph-data";

// ─── Animation variants ─────────────────────────────────
const panelVariant = {
  hidden: { x: 380, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: {
      type: "spring" as const,
      stiffness: 220,
      damping: 24,
    },
  },
  exit: {
    x: 380,
    opacity: 0,
    transition: { duration: 0.3, ease: [0.4, 0, 1, 1] as const },
  },
};

const stepVariant = {
  hidden: { opacity: 0, x: 16 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: 0.2 + i * 0.1, type: "spring" as const, stiffness: 200, damping: 18 },
  }),
};

// ─── Component ──────────────────────────────────────────
interface Props {
  node: KNode | null;
  onClose: () => void;
}

export default function NodeDetailPanel({ node, onClose }: Props) {
  const isStruggling = node?.status === "struggling";

  return (
    <AnimatePresence>
      {node && (
        <motion.aside
          key={node.id}
          variants={panelVariant}
          initial="hidden"
          animate="visible"
          exit="exit"
          style={{
            position: "fixed",
            top: 0,
            right: 0,
            bottom: 0,
            width: 370,
            zIndex: 100,
            display: "flex",
            flexDirection: "column",
            background: "rgba(10, 10, 10, 0.78)",
            backdropFilter: "blur(48px)",
            WebkitBackdropFilter: "blur(48px)",
            borderLeft: `1px solid ${C.glassBorder}`,
            boxShadow: "-12px 0 60px rgba(0,0,0,0.35)",
            fontFamily: "'Inter', system-ui, sans-serif",
            overflow: "hidden",
          }}
        >
          {/* ── Header ─────────────────────────────────── */}
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              padding: "28px 24px 20px",
              borderBottom: `1px solid rgba(255,255,255,0.06)`,
            }}
          >
            <div style={{ flex: 1 }}>
              {/* Status badge */}
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "3px 10px",
                  borderRadius: 8,
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  marginBottom: 10,
                  color: isStruggling ? C.orange : node.status === "mastered" ? C.offWhite : C.pitch,
                  background: isStruggling
                    ? "rgba(255,77,0,0.14)"
                    : node.status === "mastered"
                      ? "rgba(244,240,230,0.08)"
                      : "rgba(74,72,57,0.2)",
                  border: `1px solid ${isStruggling ? "rgba(255,77,0,0.25)" : "rgba(255,255,255,0.06)"}`,
                }}
              >
                {isStruggling && <AlertTriangle size={10} />}
                {node.status}
              </div>

              <h2
                style={{
                  fontSize: 20,
                  fontWeight: 800,
                  color: C.offWhite,
                  margin: 0,
                  lineHeight: 1.3,
                }}
              >
                {node.label}
              </h2>
              <p
                style={{
                  fontSize: 12,
                  color: "rgba(244,240,230,0.5)",
                  margin: "6px 0 0",
                  lineHeight: 1.5,
                }}
              >
                {node.description}
              </p>
            </div>

            {/* Close button */}
            <motion.button
              whileHover={{ scale: 1.15, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "none",
                borderRadius: 10,
                width: 32,
                height: 32,
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
                color: "rgba(244,240,230,0.5)",
                flexShrink: 0,
                marginLeft: 12,
              }}
            >
              <X size={16} />
            </motion.button>
          </div>

          {/* ── Body ───────────────────────────────────── */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "20px 24px",
            }}
          >
            {/* Group chip */}
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "4px 10px",
                borderRadius: 8,
                fontSize: 10,
                fontWeight: 600,
                color: "rgba(244,240,230,0.45)",
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.05)",
                marginBottom: 20,
              }}
            >
              <BookOpen size={10} />
              {node.group}
            </div>

            {/* Roadmap (struggling nodes only) */}
            {isStruggling && node.roadmap && (
              <>
                <h3
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: C.orange,
                    margin: "0 0 14px",
                    letterSpacing: "0.02em",
                  }}
                >
                  AI Remedial Micro-Roadmap
                </h3>

                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {node.roadmap.map((step, i) => (
                    <motion.div
                      key={i}
                      custom={i}
                      variants={stepVariant}
                      initial="hidden"
                      animate="visible"
                      style={{
                        display: "flex",
                        gap: 12,
                        alignItems: "flex-start",
                      }}
                    >
                      {/* Step number */}
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 10,
                          background: "rgba(255, 77, 0, 0.12)",
                          border: "1px solid rgba(255,77,0,0.2)",
                          display: "grid",
                          placeItems: "center",
                          fontSize: 11,
                          fontWeight: 800,
                          color: C.orange,
                          flexShrink: 0,
                        }}
                      >
                        {i + 1}
                      </div>

                      {/* Step text */}
                      <p
                        style={{
                          fontSize: 12,
                          fontWeight: 500,
                          color: "rgba(244,240,230,0.7)",
                          lineHeight: 1.55,
                          margin: "3px 0 0",
                        }}
                      >
                        {step}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </>
            )}

            {/* Mastered / In-progress info card */}
            {!isStruggling && (
              <div
                style={{
                  borderRadius: 16,
                  background: "rgba(244,240,230,0.05)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  padding: "18px 16px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 8,
                  }}
                >
                  <CheckCircle2
                    size={16}
                    style={{
                      color:
                        node.status === "mastered"
                          ? C.offWhite
                          : C.pitch,
                    }}
                  />
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: C.offWhite,
                    }}
                  >
                    {node.status === "mastered"
                      ? "Concept Mastered"
                      : "Currently Learning"}
                  </span>
                </div>
                <p
                  style={{
                    fontSize: 11,
                    color: "rgba(244,240,230,0.45)",
                    lineHeight: 1.6,
                    margin: 0,
                  }}
                >
                  {node.status === "mastered"
                    ? "You've demonstrated strong understanding of this topic across quizzes and study sessions. Keep it up!"
                    : "This concept is part of your current study plan. Continue your sessions to build mastery."}
                </p>
              </div>
            )}
          </div>

          {/* ── Footer CTA ─────────────────────────────── */}
          {isStruggling && (
            <div
              style={{
                padding: "16px 24px 24px",
                borderTop: "1px solid rgba(255,255,255,0.05)",
              }}
            >
              <motion.button
                whileHover={{
                  scale: 1.02,
                  boxShadow: "0 0 30px rgba(255,77,0,0.25)",
                }}
                whileTap={{ scale: 0.97 }}
                style={{
                  width: "100%",
                  padding: "14px 0",
                  borderRadius: 14,
                  border: "none",
                  background: `linear-gradient(135deg, ${C.orange}, #FF6B2B)`,
                  color: "white",
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  fontFamily: "'Inter', system-ui, sans-serif",
                }}
              >
                Start Revision
                <ArrowRight size={16} />
              </motion.button>
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
