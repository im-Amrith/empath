"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2,
  CheckCircle2,
  Brain,
  Sparkles,
  FileSearch,
  Zap,
  Layers,
} from "lucide-react";
import { C } from "@/lib/constants";

// ─── Shared Types ───────────────────────────────────────
export interface ExtractedConcept {
  name: string;
  description: string;
  importance: "High" | "Medium" | "Low";
}

export interface StudyModule {
  moduleTitle: string;
  summary: string;
  estimatedTimeMinutes: number;
  extractedConcepts: ExtractedConcept[];
  adaptivePacingRule: string;
}

// ─── Animation Steps ────────────────────────────────────
const PROCESSING_STEPS = [
  { label: "Parsing document structure…", icon: FileSearch, duration: 2200 },
  { label: "Extracting key concepts…", icon: Brain, duration: 2800 },
  { label: "Building adaptive module…", icon: Sparkles, duration: 2400 },
  { label: "Calibrating pacing rules…", icon: Zap, duration: 2000 },
  { label: "Finalizing study plan…", icon: Layers, duration: 1600 },
];

// ─── Props ──────────────────────────────────────────────
interface ProcessingSequenceProps {
  sourceLabel: string;
  /** When true, animation fast-completes and fires onReady */
  apiDone: boolean;
  onReady: () => void;
}

export default function ProcessingSequence({
  sourceLabel,
  apiDone,
  onReady,
}: ProcessingSequenceProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [completed, setCompleted] = useState<boolean[]>(
    PROCESSING_STEPS.map(() => false),
  );
  const [allAnimDone, setAllAnimDone] = useState(false);

  // Run the cinematic step animation
  useEffect(() => {
    let step = 0;
    let timeout: ReturnType<typeof setTimeout>;

    const advance = () => {
      if (step < PROCESSING_STEPS.length) {
        setCurrentStep(step);
        timeout = setTimeout(() => {
          setCompleted((prev) => {
            const next = [...prev];
            next[step] = true;
            return next;
          });
          step++;
          advance();
        }, PROCESSING_STEPS[step].duration);
      } else {
        setAllAnimDone(true);
      }
    };

    advance();
    return () => clearTimeout(timeout);
  }, []);

  // Transition when both animation and API are done
  useEffect(() => {
    if (apiDone && allAnimDone) {
      const t = setTimeout(onReady, 500);
      return () => clearTimeout(t);
    }
    // If API finishes before animation, we'll wait for animation
    // If animation finishes before API, we'll show a "waiting for AI" state
  }, [apiDone, allAnimDone, onReady]);

  // Also allow fast-forward: if API done but animation still running, speed it up
  useEffect(() => {
    if (apiDone && !allAnimDone) {
      // Complete remaining steps quickly
      const remaining = PROCESSING_STEPS.length - completed.filter(Boolean).length;
      if (remaining > 0) {
        let delay = 0;
        for (let i = 0; i < PROCESSING_STEPS.length; i++) {
          if (!completed[i]) {
            delay += 300;
            const idx = i;
            setTimeout(() => {
              setCurrentStep(idx);
              setTimeout(() => {
                setCompleted((prev) => {
                  const next = [...prev];
                  next[idx] = true;
                  return next;
                });
              }, 200);
            }, delay);
          }
        }
        setTimeout(() => setAllAnimDone(true), delay + 400);
      }
    }
  }, [apiDone, allAnimDone, completed]);

  const doneCount = completed.filter(Boolean).length;
  const progress = (doneCount / PROCESSING_STEPS.length) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20, transition: { duration: 0.3 } }}
      transition={{ duration: 0.5 }}
      style={{
        borderRadius: 24,
        padding: 32,
        background: "rgba(10,10,10,0.65)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "0 8px 40px rgba(0,0,0,0.2)",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 24,
        }}
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
          style={{ display: "flex" }}
        >
          <Loader2 size={18} style={{ color: C.orange }} />
        </motion.div>
        <div>
          <p
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: C.offWhite,
              margin: 0,
            }}
          >
            AI Processing Pipeline
          </p>
          <p
            style={{
              fontSize: 11,
              color: "rgba(244,240,230,0.4)",
              margin: 0,
            }}
          >
            Analyzing {sourceLabel} with Gemini AI
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div
        style={{
          height: 3,
          borderRadius: 99,
          background: "rgba(244,240,230,0.08)",
          marginBottom: 24,
          overflow: "hidden",
        }}
      >
        <motion.div
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          style={{
            height: "100%",
            borderRadius: 99,
            background: `linear-gradient(90deg, ${C.orange}, ${C.orangeLight})`,
            boxShadow: `0 0 12px ${C.orange}66`,
          }}
        />
      </div>

      {/* Steps */}
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <AnimatePresence mode="popLayout">
          {PROCESSING_STEPS.map((step, i) => {
            const Icon = step.icon;
            const done = completed[i];
            const active = i === currentStep && !done;

            return (
              <motion.div
                key={step.label}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1, duration: 0.3 }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "10px 14px",
                  borderRadius: 14,
                  background: active ? "rgba(255,77,0,0.06)" : "transparent",
                  transition: "background 0.3s",
                }}
              >
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 10,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: done
                      ? "rgba(255,77,0,0.15)"
                      : active
                        ? "rgba(255,77,0,0.10)"
                        : "rgba(244,240,230,0.04)",
                    border: `1px solid ${
                      done
                        ? "rgba(255,77,0,0.3)"
                        : active
                          ? "rgba(255,77,0,0.15)"
                          : "rgba(244,240,230,0.06)"
                    }`,
                    transition: "all 0.3s",
                    flexShrink: 0,
                  }}
                >
                  <AnimatePresence mode="wait">
                    {done ? (
                      <motion.div
                        key="check"
                        initial={{ scale: 0, rotate: -90 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{
                          type: "spring" as const,
                          stiffness: 400,
                          damping: 15,
                        }}
                        style={{ display: "flex" }}
                      >
                        <CheckCircle2
                          size={14}
                          style={{ color: C.orange }}
                        />
                      </motion.div>
                    ) : active ? (
                      <motion.div
                        key="spinner"
                        animate={{ rotate: 360 }}
                        transition={{
                          repeat: Infinity,
                          duration: 1.2,
                          ease: "linear",
                        }}
                        style={{ display: "flex" }}
                      >
                        <Loader2
                          size={13}
                          style={{ color: C.orange }}
                        />
                      </motion.div>
                    ) : (
                      <Icon
                        size={13}
                        style={{ color: "rgba(244,240,230,0.2)" }}
                      />
                    )}
                  </AnimatePresence>
                </div>

                <span
                  style={{
                    fontSize: 13,
                    fontWeight: done ? 600 : active ? 600 : 400,
                    color: done
                      ? C.offWhite
                      : active
                        ? C.orange
                        : "rgba(244,240,230,0.3)",
                    transition: "color 0.3s",
                  }}
                >
                  {step.label}
                </span>

                <AnimatePresence>
                  {done && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      style={{
                        marginLeft: "auto",
                        fontSize: 10,
                        fontWeight: 600,
                        color: "rgba(244,240,230,0.3)",
                        background: "rgba(244,240,230,0.04)",
                        padding: "2px 8px",
                        borderRadius: 6,
                      }}
                    >
                      ✓
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Waiting for AI indicator (when animation is done but API hasn't returned) */}
      <AnimatePresence>
        {allAnimDone && !apiDone && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              marginTop: 16,
              padding: "12px 16px",
              borderRadius: 14,
              background: "rgba(255,77,0,0.06)",
              border: "1px solid rgba(255,77,0,0.12)",
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 12,
              fontWeight: 600,
              color: C.orange,
            }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
              style={{ display: "flex" }}
            >
              <Sparkles size={14} />
            </motion.div>
            Gemini is generating your study module…
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
