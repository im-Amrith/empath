"use client";

import { motion } from "framer-motion";
import { Mic, MicOff, Video } from "lucide-react";
import { C } from "@/lib/constants";

// ─── Dark radial gradients per participant ───────────────
const GRADIENTS = [
  `radial-gradient(ellipse at 35% 30%, ${C.pitch} 0%, ${C.black} 75%)`,
  `radial-gradient(ellipse at 65% 40%, rgba(74,72,57,0.6) 0%, ${C.black} 80%)`,
  `radial-gradient(ellipse at 50% 25%, rgba(74,72,57,0.5) 0%, ${C.black} 70%)`,
  `radial-gradient(ellipse at 40% 55%, rgba(74,72,57,0.45) 0%, ${C.black} 85%)`,
];

interface VideoCardProps {
  name: string;
  isYou?: boolean;
  index: number;
  focusScore: number;
  muted?: boolean;
}

export default function VideoCard({
  name,
  isYou = false,
  index,
  focusScore,
  muted = false,
}: VideoCardProps) {
  const gradient = GRADIENTS[index % GRADIENTS.length];

  const borderColor =
    focusScore >= 70
      ? "rgba(255, 77, 0, 0.3)"
      : focusScore >= 50
        ? "rgba(74, 72, 57, 0.45)"
        : "rgba(255, 60, 60, 0.4)";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 220,
        damping: 20,
        delay: index * 0.09,
      }}
      style={{
        position: "relative",
        borderRadius: 24,
        overflow: "hidden",
        background: gradient,
        border: `1.5px solid ${borderColor}`,
        boxShadow: `
          0 8px 40px rgba(0,0,0,0.35),
          inset 0 0 80px rgba(0,0,0,0.2)
        `,
        aspectRatio: "16 / 10",
        display: "flex",
        alignItems: "flex-end",
      }}
    >
      {/* Simulated webcam ambient shimmer */}
      <motion.div
        animate={{ opacity: [0.35, 0.12, 0.35] }}
        transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 38%, rgba(255,255,255,0.06) 0%, transparent 65%)",
          pointerEvents: "none",
        }}
      />

      {/* Camera icon watermark (subtle) */}
      <div
        style={{
          position: "absolute",
          top: 14,
          right: 14,
          opacity: 0.15,
        }}
      >
        <Video size={18} style={{ color: C.offWhite }} />
      </div>

      {/* Avatar circle */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -55%)",
          width: 60,
          height: 60,
          borderRadius: "50%",
          background: "rgba(244, 240, 230, 0.08)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          border: `1px solid ${C.glassBorder}`,
          display: "grid",
          placeItems: "center",
          fontSize: 24,
          fontWeight: 800,
          color: C.offWhite,
          letterSpacing: "-0.02em",
        }}
      >
        {name.charAt(0).toUpperCase()}
      </div>

      {/* Bottom glass bar */}
      <div
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "11px 16px",
          background: "rgba(10, 10, 10, 0.6)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          borderTop: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        {/* Name tag */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {/* Pulsing green audio indicator */}
          {!muted && (
            <motion.div
              animate={{
                scale: [1, 1.3, 1],
                opacity: [0.9, 0.5, 0.9],
              }}
              transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#4ADE80",
                boxShadow: "0 0 8px rgba(74,222,128,0.6)",
                flexShrink: 0,
              }}
            />
          )}
          {muted && (
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "rgba(244,240,230,0.2)",
                flexShrink: 0,
              }}
            />
          )}
          <span
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: C.offWhite,
            }}
          >
            {name}
            {isYou && (
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: C.orange,
                  marginLeft: 5,
                }}
              >
                (You)
              </span>
            )}
          </span>
        </div>

        {/* Right side controls */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {/* Focus chip */}
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: focusScore >= 60 ? C.orange : "#FF6B6B",
              background: "rgba(255,255,255,0.06)",
              borderRadius: 8,
              padding: "3px 8px",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {focusScore}%
          </span>

          {/* Mic icon */}
          {muted ? (
            <MicOff size={13} style={{ color: "rgba(244,240,230,0.3)" }} />
          ) : (
            <Mic size={13} style={{ color: C.offWhite }} />
          )}
        </div>
      </div>
    </motion.div>
  );
}
