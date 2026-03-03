"use client";

import { motion } from "framer-motion";
import { Star, BookOpen, Zap, Brain, Clock } from "lucide-react";
import { C } from "@/lib/constants";
import GlassCard from "@/components/ui/GlassCard";

const stats = [
  { label: "Modules Done", value: "4 / 6", icon: <BookOpen size={14} /> },
  { label: "Streak", value: "🔥 7 days", icon: <Zap size={14} /> },
  { label: "Adaptations", value: "3 today", icon: <Brain size={14} /> },
  { label: "Focus Time", value: "2h 14m", icon: <Clock size={14} /> },
];

export default function LearningSnapshot() {
  return (
    <GlassCard style={{ gridColumn: "span 6" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 14 }}>
        <Star size={14} style={{ color: C.orange }} />
        <span style={{ fontWeight: 700, fontSize: 13, color: C.black }}>
          Today&apos;s Learning Snapshot
        </span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {stats.map((s, i) => (
          <motion.div
            key={i}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
            style={{
              background: "rgba(244,240,230,0.55)",
              backdropFilter: "blur(8px)",
              borderRadius: 16,
              padding: "10px 14px",
              border: "1px solid rgba(255,255,255,0.3)",
              cursor: "default",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 5, color: C.orange, marginBottom: 4 }}>
              {s.icon}
              <span style={{ fontSize: 11, color: "rgba(74,72,57,0.65)", fontWeight: 500 }}>
                {s.label}
              </span>
            </div>
            <span style={{ fontSize: 15, fontWeight: 700, color: C.black }}>{s.value}</span>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  );
}
