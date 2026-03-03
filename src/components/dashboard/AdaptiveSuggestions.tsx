"use client";

import { motion } from "framer-motion";
import { Zap, ChevronRight, BookOpen, Clock, Target, Brain } from "lucide-react";
import { C } from "@/lib/constants";
import { useEngagementStore, type Suggestion } from "@/store/useEngagementStore";
import GlassCard from "@/components/ui/GlassCard";

const iconMap: Record<Suggestion["icon"], React.ReactNode> = {
  book: <BookOpen size={14} />,
  clock: <Clock size={14} />,
  target: <Target size={14} />,
  brain: <Brain size={14} />,
  zap: <Zap size={14} />,
};

export default function AdaptiveSuggestions() {
  const suggestions = useEngagementStore((s) => s.currentSuggestions);

  return (
    <GlassCard variant="accent" style={{ gridColumn: "span 7" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
        <Zap size={14} style={{ color: C.offWhite }} />
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            color: C.offWhite,
          }}
        >
          AI Adaptive Suggestions
        </span>
      </div>
      <p style={{ fontSize: 12, opacity: 0.85, marginBottom: 14 }}>
        Based on your current engagement, here&apos;s what I recommend:
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {suggestions.map((s) => (
          <motion.div
            key={s.id}
            whileHover={{ scale: 1.02, x: 4 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: "rgba(255,255,255,0.15)",
              backdropFilter: "blur(8px)",
              borderRadius: 16,
              padding: "10px 14px",
              cursor: "pointer",
              border: "1px solid rgba(255,255,255,0.22)",
            }}
          >
            <div
              style={{
                background: "rgba(255,255,255,0.22)",
                borderRadius: 10,
                padding: 7,
                display: "flex",
              }}
            >
              {iconMap[s.icon]}
            </div>
            <span style={{ fontSize: 13, fontWeight: 500, flex: 1 }}>{s.text}</span>
            <ChevronRight size={13} style={{ opacity: 0.65 }} />
          </motion.div>
        ))}
      </div>
    </GlassCard>
  );
}
