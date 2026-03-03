"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Route,
  Play,
  ArrowRight,
  X,
  Eye,
  Puzzle,
  ShieldCheck,
} from "lucide-react";
import { C } from "@/lib/constants";

/* ── Roadmap step data ── */
const ROADMAP_STEPS = [
  {
    icon: Eye,
    title: "Visual Recap",
    subtitle: "2 min interactive explainer",
    description:
      "A short animation breaking down matrix dimension rules with colour-coded visual cues.",
  },
  {
    icon: Puzzle,
    title: "Interactive Sandbox",
    subtitle: "Hands-on practice",
    description:
      "Drag and resize matrices to experiment with valid multiplication combos — instant feedback.",
  },
  {
    icon: ShieldCheck,
    title: "Confidence Check",
    subtitle: "3-question micro-quiz",
    description:
      "Quick, low-stakes questions to confirm the gap is patched before returning to the session.",
  },
];

/* ── Framer variants ── */
const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const modalVariants = {
  hidden: { opacity: 0, y: 60, scale: 0.94 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 220,
      damping: 22,
      when: "beforeChildren" as const,
      staggerChildren: 0.12,
    },
  },
  exit: {
    opacity: 0,
    y: 40,
    scale: 0.96,
    transition: { duration: 0.25 },
  },
};

const childFade = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 180, damping: 18 },
  },
};

const stepVariants = {
  hidden: { opacity: 0, x: -24 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: 0.2 * i,
      type: "spring" as const,
      stiffness: 200,
      damping: 20,
    },
  }),
};

/* ── Component ── */
interface RemedialInterventionProps {
  open: boolean;
  onStartLesson: () => void;
  onDismiss: () => void;
}

export default function RemedialIntervention({
  open,
  onStartLesson,
  onDismiss,
}: RemedialInterventionProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="remedial-backdrop"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 100,
              background: "rgba(10,10,10,0.82)",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
            }}
          />

          {/* Modal */}
          <motion.div
            key="remedial-modal"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 101,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 24,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                position: "relative",
                width: "100%",
                maxWidth: 540,
                maxHeight: "90vh",
                overflowY: "auto",
                borderRadius: 28,
                padding: "32px 30px 28px",
                background: "rgba(10,10,10,0.72)",
                backdropFilter: "blur(48px)",
                WebkitBackdropFilter: "blur(48px)",
                border: `1px solid ${C.pitch}55`,
                boxShadow:
                  "0 24px 80px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.04) inset",
                pointerEvents: "auto",
              }}
            >
              {/* Close button */}
              <motion.button
                onClick={onDismiss}
                whileHover={{ scale: 1.15, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                style={{
                  position: "absolute",
                  top: 18,
                  right: 18,
                  width: 30,
                  height: 30,
                  borderRadius: 10,
                  border: "1px solid rgba(244,240,230,0.08)",
                  background: "rgba(244,240,230,0.04)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "rgba(244,240,230,0.4)",
                }}
              >
                <X size={14} />
              </motion.button>

              {/* Header icon */}
              <motion.div
                variants={childFade}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 16,
                  background: "rgba(255,77,0,0.10)",
                  border: "1px solid rgba(255,77,0,0.18)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 18,
                }}
              >
                <Heart size={22} style={{ color: C.orange }} />
              </motion.div>

              {/* Empathetic header */}
              <motion.h2
                variants={childFade}
                style={{
                  fontSize: 20,
                  fontWeight: 800,
                  color: C.offWhite,
                  margin: "0 0 8px",
                  lineHeight: 1.25,
                }}
              >
                Let&apos;s take a quick detour.
              </motion.h2>
              <motion.p
                variants={childFade}
                style={{
                  fontSize: 13,
                  lineHeight: 1.6,
                  color: "rgba(244,240,230,0.55)",
                  margin: "0 0 20px",
                  maxWidth: 440,
                }}
              >
                It looks like the foundational concept here might be causing a
                roadblock. No worries — a short micro-lesson will get you back
                on track.
              </motion.p>

              {/* Skill gap badge */}
              <motion.div
                variants={childFade}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "8px 14px",
                  borderRadius: 12,
                  background: "rgba(74,72,57,0.20)",
                  border: "1px solid rgba(74,72,57,0.25)",
                  marginBottom: 24,
                }}
              >
                <Route size={13} style={{ color: C.pitch }} />
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 650,
                    color: C.offWhite,
                  }}
                >
                  Identified Gap:{" "}
                  <span style={{ color: C.orange }}>
                    Matrix Multiplication Constraints
                  </span>
                </span>
              </motion.div>

              {/* ── Micro-Roadmap Timeline ── */}
              <motion.div
                variants={childFade}
                style={{ marginBottom: 28 }}
              >
                <p
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "rgba(244,240,230,0.25)",
                    margin: "0 0 14px",
                  }}
                >
                  Micro-Roadmap
                </p>

                <div
                  style={{
                    position: "relative",
                    paddingLeft: 28,
                  }}
                >
                  {/* Vertical connector line */}
                  <div
                    style={{
                      position: "absolute",
                      left: 9,
                      top: 6,
                      bottom: 6,
                      width: 2,
                      borderRadius: 99,
                      background: `linear-gradient(180deg, ${C.orange}66, ${C.pitch}44)`,
                    }}
                  />

                  {ROADMAP_STEPS.map((step, i) => {
                    const Icon = step.icon;
                    return (
                      <motion.div
                        key={step.title}
                        custom={i}
                        variants={stepVariants}
                        style={{
                          position: "relative",
                          marginBottom: i < ROADMAP_STEPS.length - 1 ? 16 : 0,
                        }}
                      >
                        {/* Timeline dot */}
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{
                            delay: 0.2 * i + 0.15,
                            type: "spring" as const,
                            stiffness: 400,
                            damping: 15,
                          }}
                          style={{
                            position: "absolute",
                            left: -28,
                            top: 2,
                            width: 20,
                            height: 20,
                            borderRadius: 8,
                            background: "rgba(255,77,0,0.12)",
                            border: "1px solid rgba(255,77,0,0.25)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Icon size={10} style={{ color: C.orange }} />
                        </motion.div>

                        {/* Step card */}
                        <div
                          style={{
                            padding: "12px 14px",
                            borderRadius: 14,
                            background: "rgba(244,240,230,0.03)",
                            border: "1px solid rgba(244,240,230,0.06)",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              marginBottom: 4,
                            }}
                          >
                            <span
                              style={{
                                fontSize: 13,
                                fontWeight: 700,
                                color: C.offWhite,
                              }}
                            >
                              {i + 1}. {step.title}
                            </span>
                            <span
                              style={{
                                fontSize: 10,
                                fontWeight: 600,
                                color: "rgba(244,240,230,0.3)",
                                background: "rgba(244,240,230,0.04)",
                                padding: "2px 8px",
                                borderRadius: 6,
                              }}
                            >
                              {step.subtitle}
                            </span>
                          </div>
                          <p
                            style={{
                              fontSize: 12,
                              lineHeight: 1.5,
                              color: "rgba(244,240,230,0.45)",
                              margin: 0,
                            }}
                          >
                            {step.description}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>

              {/* ── CTAs ── */}
              <motion.div
                variants={childFade}
                style={{
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                {/* Primary — Start Micro-Lesson */}
                <motion.button
                  onClick={onStartLesson}
                  whileHover={{
                    scale: 1.03,
                    boxShadow: "0 8px 32px rgba(255,77,0,0.35)",
                  }}
                  whileTap={{ scale: 0.96 }}
                  transition={{
                    type: "spring" as const,
                    stiffness: 400,
                    damping: 22,
                  }}
                  style={{
                    flex: 1,
                    minWidth: 180,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    padding: "14px 22px",
                    borderRadius: 16,
                    border: "none",
                    background: C.orange,
                    color: "white",
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: "pointer",
                    boxShadow: "0 4px 20px rgba(255,77,0,0.25)",
                  }}
                >
                  <Play size={15} />
                  Start Micro-Lesson
                  <ArrowRight size={14} />
                </motion.button>

                {/* Ghost — Dismiss */}
                <motion.button
                  onClick={onDismiss}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  style={{
                    flex: 1,
                    minWidth: 160,
                    padding: "14px 18px",
                    borderRadius: 16,
                    border: "1px solid rgba(244,240,230,0.10)",
                    background: "rgba(244,240,230,0.04)",
                    color: "rgba(244,240,230,0.55)",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  I got this, let&apos;s continue
                </motion.button>
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
