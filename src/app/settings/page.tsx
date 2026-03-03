"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Settings, Sliders, ToggleLeft, ToggleRight, Brain, Bell, Shield } from "lucide-react";
import { C } from "@/lib/constants";
import { useEngagementStore } from "@/store/useEngagementStore";
import GlassCard from "@/components/ui/GlassCard";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.10 } },
};

const frequencies = ["low", "medium", "high"] as const;

export default function SettingsPage() {
  const interventionFrequency = useEngagementStore((s) => s.interventionFrequency);
  const autoAdapt = useEngagementStore((s) => s.autoAdapt);
  const setFrequency = useEngagementStore((s) => s.setInterventionFrequency);
  const setAutoAdapt = useEngagementStore((s) => s.setAutoAdapt);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      style={{ maxWidth: 960, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(12,1fr)", gap: 16 }}
    >
      {/* Header */}
      <GlassCard variant="hero" style={{ gridColumn: "1/-1" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
          <Settings size={14} style={{ color: C.orange }} />
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: C.orange }}>
            Settings
          </span>
        </div>
        <h1 style={{ fontSize: "clamp(18px,3vw,26px)", fontWeight: 800, margin: 0 }}>
          AI Preferences
        </h1>
        <p style={{ margin: "6px 0 0", fontSize: 13, opacity: 0.75 }}>
          Control how the AI assistant interacts with your learning experience.
        </p>
      </GlassCard>

      {/* Intervention frequency */}
      <GlassCard style={{ gridColumn: "span 6" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 14 }}>
          <Sliders size={14} style={{ color: C.orange }} />
          <span style={{ fontWeight: 700, fontSize: 13, color: C.black }}>Intervention Frequency</span>
        </div>
        <p style={{ fontSize: 12, color: "rgba(10,10,10,0.55)", marginBottom: 14, lineHeight: 1.6 }}>
          How often should the AI interrupt with suggestions?
        </p>
        <div style={{ display: "flex", gap: 8 }}>
          {frequencies.map((f) => (
            <motion.button
              key={f}
              whileTap={{ scale: 0.93 }}
              onClick={() => setFrequency(f)}
              style={{
                flex: 1,
                padding: "10px 0",
                borderRadius: 14,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                textTransform: "capitalize",
                border: `2px solid ${interventionFrequency === f ? C.orange : "rgba(10,10,10,0.1)"}`,
                background: "transparent",
                color: interventionFrequency === f ? "white" : C.black,
                position: "relative",
                overflow: "hidden",
                zIndex: 0,
                transition: "border-color 0.2s ease, color 0.2s ease",
              }}
            >
              {interventionFrequency === f && (
                <motion.div
                  layoutId="freq-highlight"
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: 12,
                    background: C.orange,
                    zIndex: -1,
                  }}
                  transition={{ type: "spring" as const, stiffness: 400, damping: 30 }}
                />
              )}
              {interventionFrequency !== f && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.4)",
                    zIndex: -1,
                  }}
                />
              )}
              {f}
            </motion.button>
          ))}
        </div>
      </GlassCard>

      {/* Auto-adapt toggle */}
      <GlassCard style={{ gridColumn: "span 6" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 14 }}>
          <Brain size={14} style={{ color: C.orange }} />
          <span style={{ fontWeight: 700, fontSize: 13, color: C.black }}>Auto-Adapt Content</span>
        </div>
        <p style={{ fontSize: 12, color: "rgba(10,10,10,0.55)", marginBottom: 14, lineHeight: 1.6 }}>
          Allow the AI to automatically adjust content difficulty based on your engagement.
        </p>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => setAutoAdapt(!autoAdapt)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "12px 18px",
            borderRadius: 16,
            border: "1px solid rgba(10,10,10,0.08)",
            background: autoAdapt ? "rgba(255,77,0,0.08)" : "rgba(10,10,10,0.04)",
            cursor: "pointer",
            width: "100%",
            transition: "background 0.2s ease, border-color 0.2s ease",
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            {autoAdapt ? (
              <motion.span
                key="on"
                initial={{ rotate: -30, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 30, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <ToggleRight size={22} style={{ color: C.orange }} />
              </motion.span>
            ) : (
              <motion.span
                key="off"
                initial={{ rotate: 30, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: -30, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <ToggleLeft size={22} style={{ color: "rgba(10,10,10,0.3)" }} />
              </motion.span>
            )}
          </AnimatePresence>
          <span style={{ fontSize: 13, fontWeight: 600, color: autoAdapt ? C.orange : C.pitch }}>
            {autoAdapt ? "Enabled" : "Disabled"}
          </span>
        </motion.button>
      </GlassCard>

      {/* Additional settings */}
      <GlassCard style={{ gridColumn: "span 6" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 14 }}>
          <Bell size={14} style={{ color: C.orange }} />
          <span style={{ fontWeight: 700, fontSize: 13, color: C.black }}>Notifications</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {["Break reminders", "Achievement alerts", "Weekly summaries"].map((item) => (
            <div
              key={item}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 14px",
                borderRadius: 14,
                background: "rgba(244,240,230,0.5)",
                border: "1px solid rgba(255,255,255,0.3)",
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 500, color: C.black }}>{item}</span>
              <div
                style={{
                  width: 36,
                  height: 20,
                  borderRadius: 99,
                  background: C.orange,
                  position: "relative",
                }}
              >
                <div
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    background: "white",
                    position: "absolute",
                    top: 2,
                    right: 2,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard style={{ gridColumn: "span 6" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 14 }}>
          <Shield size={14} style={{ color: C.orange }} />
          <span style={{ fontWeight: 700, fontSize: 13, color: C.black }}>Privacy</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {["Share engagement data with instructors", "Anonymous usage analytics", "Store session recordings"].map((item) => (
            <div
              key={item}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 14px",
                borderRadius: 14,
                background: "rgba(244,240,230,0.5)",
                border: "1px solid rgba(255,255,255,0.3)",
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 500, color: C.black }}>{item}</span>
              <div
                style={{
                  width: 36,
                  height: 20,
                  borderRadius: 99,
                  background: "rgba(10,10,10,0.15)",
                  position: "relative",
                }}
              >
                <div
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    background: "white",
                    position: "absolute",
                    top: 2,
                    left: 2,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </motion.div>
  );
}
