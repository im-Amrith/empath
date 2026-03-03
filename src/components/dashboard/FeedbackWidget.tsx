"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Heart, Smile, Meh, Frown, CheckCircle, XCircle } from "lucide-react";
import { C } from "@/lib/constants";
import { useEngagementStore } from "@/store/useEngagementStore";
import GlassCard from "@/components/ui/GlassCard";

const moods = [
  { id: "happy" as const, icon: Smile, label: "Good", color: C.orange },
  { id: "neutral" as const, icon: Meh, label: "Okay", color: C.pitch },
  { id: "sad" as const, icon: Frown, label: "Struggling", color: C.black },
];

export default function FeedbackWidget() {
  const mood = useEngagementStore((s) => s.mood);
  const confirmed = useEngagementStore((s) => s.moodConfirmed);
  const setMood = useEngagementStore((s) => s.setMood);
  const confirmMood = useEngagementStore((s) => s.confirmMood);
  const resetMood = useEngagementStore((s) => s.resetMood);

  return (
    <GlassCard variant="warm" style={{ gridColumn: "span 6" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
        <Heart size={14} style={{ color: C.black }} />
        <span style={{ fontWeight: 700, fontSize: 13, color: C.black }}>
          How are you feeling?
        </span>
      </div>
      <p style={{ fontSize: 12, color: "rgba(10,10,10,0.55)", marginBottom: 14 }}>
        Confirm or correct my engagement detection.
      </p>

      {/* Mood buttons with layoutId sliding highlight */}
      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
        {moods.map((m) => {
          const isActive = mood === m.id;
          const Icon = m.icon;
          return (
            <motion.button
              key={m.id}
              whileTap={{ scale: 0.92 }}
              onClick={() => setMood(m.id)}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
                borderRadius: 18,
                padding: "12px 6px",
                background: "transparent",
                backdropFilter: "blur(8px)",
                color: isActive ? "white" : m.color,
                border: `2px solid ${m.color}`,
                fontWeight: 600,
                fontSize: 12,
                cursor: "pointer",
                position: "relative",
                overflow: "hidden",
                zIndex: 0,
              }}
            >
              {/* Animated background fill that slides to active button */}
              {isActive && (
                <motion.div
                  layoutId="mood-highlight"
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: 16,
                    background: m.color,
                    zIndex: -1,
                  }}
                  transition={{ type: "spring" as const, stiffness: 400, damping: 30 }}
                />
              )}
              {!isActive && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: 16,
                    background: "rgba(255,255,255,0.45)",
                    zIndex: -1,
                  }}
                />
              )}
              {/* Icon bounces on selection */}
              <motion.span
                animate={isActive ? { scale: [1, 1.3, 1], rotate: [0, -8, 8, 0] } : { scale: 1 }}
                transition={{ duration: 0.4 }}
              >
                <Icon size={22} />
              </motion.span>
              {m.label}
            </motion.button>
          );
        })}
      </div>

      {/* Confirm / Reset — now motion.buttons */}
      <AnimatePresence mode="wait">
        {mood && !confirmed && (
          <motion.div
            key="actions"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            style={{ display: "flex", gap: 8 }}
          >
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              onClick={confirmMood}
              style={{
                flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
                background: C.black, color: "white", borderRadius: 14,
                padding: "9px 0", fontSize: 12, fontWeight: 700, border: "none", cursor: "pointer",
              }}
            >
              <motion.span
                initial={{ rotate: 0 }}
                whileTap={{ rotate: 20 }}
              >
                <CheckCircle size={13} />
              </motion.span>
              Confirm
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              onClick={resetMood}
              style={{
                flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
                background: "rgba(10,10,10,0.08)", color: C.black, borderRadius: 14,
                padding: "9px 0", fontSize: 12, fontWeight: 700, border: "none", cursor: "pointer",
              }}
            >
              <motion.span whileTap={{ rotate: -90 }}>
                <XCircle size={13} />
              </motion.span>
              Reset
            </motion.button>
          </motion.div>
        )}
        {confirmed && (
          <motion.div
            key="confirmed"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring" as const, stiffness: 350, damping: 25 }}
            style={{
              background: C.black, color: "white", borderRadius: 14,
              padding: "9px 0", fontSize: 12, fontWeight: 600, textAlign: "center",
            }}
          >
            ✓ Got it! Adjusting your learning path…
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}
