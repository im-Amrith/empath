"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  CheckCircle2,
  BookOpen,
  Clock,
  BarChart3,
  Sparkles,
  ArrowRight,
  Lightbulb,
} from "lucide-react";
import { C } from "@/lib/constants";
import type { StudyModule } from "./ProcessingSequence";

const IMPORTANCE_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  High: {
    bg: "rgba(255,77,0,0.10)",
    text: C.orange,
    dot: C.orange,
  },
  Medium: {
    bg: "rgba(74,72,57,0.15)",
    text: C.pitch,
    dot: C.pitch,
  },
  Low: {
    bg: "rgba(244,240,230,0.05)",
    text: "rgba(244,240,230,0.45)",
    dot: "rgba(244,240,230,0.3)",
  },
};

interface StudyModuleCardProps {
  module: StudyModule;
}

export default function StudyModuleCard({ module }: StudyModuleCardProps) {
  const highCount = module.extractedConcepts.filter(
    (c) => c.importance === "High",
  ).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.7,
        type: "spring" as const,
        stiffness: 80,
        damping: 16,
      }}
      style={{
        borderRadius: 24,
        padding: 0,
        background: "rgba(10,10,10,0.65)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        border: "1px solid rgba(255,255,255,0.08)",
        overflow: "hidden",
        boxShadow: "0 8px 40px rgba(0,0,0,0.2)",
      }}
    >
      {/* ── Success header ── */}
      <div
        style={{
          padding: "24px 28px 20px",
          background: "rgba(255,77,0,0.06)",
          borderBottom: "1px solid rgba(255,77,0,0.10)",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <motion.div
          initial={{ scale: 0, rotate: -120 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{
            delay: 0.2,
            type: "spring" as const,
            stiffness: 300,
            damping: 14,
          }}
          style={{
            width: 36,
            height: 36,
            borderRadius: 12,
            background: "rgba(255,77,0,0.15)",
            border: "1px solid rgba(255,77,0,0.25)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <CheckCircle2 size={18} style={{ color: C.orange }} />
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
            Study Module Ready
          </p>
          <p
            style={{
              fontSize: 11,
              color: "rgba(244,240,230,0.45)",
              margin: 0,
            }}
          >
            Gemini AI extraction complete — your personalised session is ready
          </p>
        </div>
      </div>

      {/* ── Body ── */}
      <div style={{ padding: "24px 28px 28px" }}>
        {/* Title */}
        <h3
          style={{
            fontSize: 22,
            fontWeight: 800,
            color: C.offWhite,
            margin: "0 0 8px",
            lineHeight: 1.3,
          }}
        >
          {module.moduleTitle}
        </h3>

        {/* Summary */}
        <p
          style={{
            fontSize: 13,
            lineHeight: 1.6,
            color: "rgba(244,240,230,0.6)",
            margin: "0 0 18px",
          }}
        >
          {module.summary}
        </p>

        {/* Meta row */}
        <div
          style={{
            display: "flex",
            gap: 12,
            marginBottom: 22,
            flexWrap: "wrap",
          }}
        >
          {[
            {
              icon: Clock,
              label: `${module.estimatedTimeMinutes} min`,
            },
            {
              icon: BarChart3,
              label: `${highCount} high-priority`,
            },
            {
              icon: Sparkles,
              label: `${module.extractedConcepts.length} concepts`,
            },
          ].map((meta) => (
            <div
              key={meta.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                fontSize: 11,
                fontWeight: 600,
                color: "rgba(244,240,230,0.45)",
                padding: "5px 10px",
                borderRadius: 10,
                background: "rgba(244,240,230,0.04)",
                border: "1px solid rgba(244,240,230,0.06)",
              }}
            >
              <meta.icon size={12} style={{ color: C.orange }} />
              {meta.label}
            </div>
          ))}
        </div>

        {/* Concepts label */}
        <p
          style={{
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "rgba(244,240,230,0.3)",
            margin: "0 0 10px",
          }}
        >
          Extracted Concepts
        </p>

        {/* Concepts grid — bento cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 10,
            marginBottom: 22,
          }}
        >
          {module.extractedConcepts.map((concept, i) => {
            const colors =
              IMPORTANCE_COLORS[concept.importance] ?? IMPORTANCE_COLORS.Low;

            return (
              <motion.div
                key={concept.name}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 + i * 0.06 }}
                style={{
                  padding: "14px 16px",
                  borderRadius: 16,
                  background: "rgba(244,240,230,0.04)",
                  border: "1px solid rgba(244,240,230,0.06)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 7,
                    }}
                  >
                    <Lightbulb
                      size={13}
                      style={{ color: colors.dot, flexShrink: 0 }}
                    />
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: C.offWhite,
                      }}
                    >
                      {concept.name}
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: 9,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      padding: "2px 7px",
                      borderRadius: 6,
                      background: colors.bg,
                      color: colors.text,
                    }}
                  >
                    {concept.importance}
                  </span>
                </div>
                <p
                  style={{
                    fontSize: 11,
                    lineHeight: 1.5,
                    color: "rgba(244,240,230,0.5)",
                    margin: 0,
                  }}
                >
                  {concept.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Pacing rule */}
        <div
          style={{
            padding: "14px 16px",
            borderRadius: 14,
            background: "rgba(74,72,57,0.12)",
            border: "1px solid rgba(74,72,57,0.18)",
            marginBottom: 24,
          }}
        >
          <p
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: C.pitch,
              margin: "0 0 6px",
            }}
          >
            Adaptive Pacing Rule
          </p>
          <p
            style={{
              fontSize: 12,
              lineHeight: 1.55,
              color: "rgba(244,240,230,0.55)",
              margin: 0,
            }}
          >
            {module.adaptivePacingRule}
          </p>
        </div>

        {/* CTA */}
        <Link href="/study-session" style={{ textDecoration: "none" }}>
          <motion.button
            whileHover={{
              scale: 1.02,
              boxShadow: "0 6px 28px rgba(255,77,0,0.35)",
            }}
            whileTap={{ scale: 0.96 }}
            transition={{
              type: "spring" as const,
              stiffness: 400,
              damping: 22,
            }}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              padding: "15px 24px",
              borderRadius: 16,
              border: "none",
              background: C.orange,
              color: "white",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 4px 18px rgba(255,77,0,0.25)",
            }}
          >
            <BookOpen size={16} />
            Start Session
            <ArrowRight size={15} />
          </motion.button>
        </Link>
      </div>
    </motion.div>
  );
}
