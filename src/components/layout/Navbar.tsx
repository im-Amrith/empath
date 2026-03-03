"use client";

import { motion } from "framer-motion";
import { Brain, Bell } from "lucide-react";
import { C } from "@/lib/constants";
import { useEngagementStore } from "@/store/useEngagementStore";
import AnimatedCounter from "@/components/ui/AnimatedCounter";

/* Bell wiggle triggered on hover */
const bellVariants = {
  idle: { rotate: 0 },
  ring: {
    rotate: [0, 14, -14, 10, -10, 4, -4, 0],
    transition: { duration: 0.55, ease: "easeInOut" as const },
  },
};

export default function Navbar() {
  const overall = useEngagementStore(
    (s) => Math.round((s.focusLevel + s.joyLevel + (100 - s.frustrationLevel)) / 3)
  );

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 40,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 24px",
        background: "rgba(244,240,230,0.45)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(255,255,255,0.12)",
      }}
    >
      {/* Left — breadcrumb-style label */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: C.pitch }}>
          Inclusive Learning Quality
        </span>
        <span style={{ fontSize: 11, color: "rgba(74,72,57,0.45)", fontWeight: 500 }}>
          / Engagement-Driven AI
        </span>
      </div>

      {/* Right — status pill + avatar */}
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        {/* Engagement pill — animated counter */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "5px 12px",
            borderRadius: 99,
            background: overall >= 60 ? "rgba(255,77,0,0.12)" : "rgba(10,10,10,0.08)",
            fontSize: 11,
            fontWeight: 700,
            color: overall >= 60 ? C.orange : C.pitch,
          }}
        >
          <Brain size={12} />
          <AnimatedCounter value={overall} suffix="%" /> Engaged
        </div>

        {/* Notification — bell wiggles on hover */}
        <motion.button
          variants={bellVariants}
          initial="idle"
          whileHover="ring"
          whileTap={{ scale: 0.9 }}
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            border: "1px solid rgba(10,10,10,0.08)",
            background: "rgba(244,240,230,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <Bell size={14} style={{ color: C.pitch }} />
        </motion.button>

        {/* Avatar */}
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            background: C.orange,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 13,
            fontWeight: 700,
            color: "white",
          }}
        >
          A
        </div>
      </div>
    </header>
  );
}
