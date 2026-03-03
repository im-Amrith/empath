"use client";

import { motion } from "framer-motion";
import { Sparkles, Brain } from "lucide-react";
import { C } from "@/lib/constants";
import GlassCard from "@/components/ui/GlassCard";
import EngagementMeter from "@/components/dashboard/EngagementMeter";
import AdaptiveSuggestions from "@/components/dashboard/AdaptiveSuggestions";
import FeedbackWidget from "@/components/dashboard/FeedbackWidget";
import LearningSnapshot from "@/components/dashboard/LearningSnapshot";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.10 } },
};

export default function DashboardPage() {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      style={{
        maxWidth: 960,
        margin: "0 auto",
        display: "grid",
        gridTemplateColumns: "repeat(12, 1fr)",
        gap: 16,
      }}
    >
      {/* ── HERO ── */}
      <GlassCard
        variant="hero"
        style={{
          gridColumn: "1 / -1",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
            <Sparkles size={14} style={{ color: C.orange }} />
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: C.orange,
              }}
            >
              AI Learning Assistant
            </span>
          </div>
          <h1 style={{ fontSize: "clamp(20px, 4vw, 30px)", fontWeight: 800, margin: 0 }}>
            Welcome back, Alex 👋
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: 14, opacity: 0.82, maxWidth: 520 }}>
            Your personalized companion is monitoring your engagement and adapting content to help
            you thrive.
          </p>
        </div>
        <div
          style={{
            background: "rgba(255,255,255,0.10)",
            backdropFilter: "blur(10px)",
            borderRadius: 20,
            width: 68,
            height: 68,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            border: "1px solid rgba(255,255,255,0.15)",
          }}
        >
          <Brain size={34} style={{ color: C.orange }} />
        </div>
      </GlassCard>

      {/* ── ROW 2 ── */}
      <EngagementMeter />
      <AdaptiveSuggestions />

      {/* ── ROW 3 ── */}
      <FeedbackWidget />
      <LearningSnapshot />
    </motion.div>
  );
}
