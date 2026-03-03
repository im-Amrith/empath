"use client";

import { ReactNode } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  variant?: "default" | "hero" | "accent" | "warm";
  className?: string;
}

const variants: Record<string, React.CSSProperties> = {
  default: {
    background: "rgba(244, 240, 230, 0.35)",
    border: "1px solid rgba(255,255,255,0.18)",
    boxShadow: "0 8px 32px rgba(10,10,10,0.08), 0 1.5px 8px rgba(255,77,0,0.06)",
  },
  hero: {
    background: "rgba(10, 10, 10, 0.78)",
    border: "1px solid rgba(255,255,255,0.10)",
    boxShadow: "0 8px 40px rgba(10,10,10,0.30)",
    color: "white",
  },
  accent: {
    background: "rgba(255, 77, 0, 0.55)",
    border: "1px solid rgba(255,255,255,0.22)",
    boxShadow: "0 8px 32px rgba(255,77,0,0.15)",
    color: "white",
  },
  warm: {
    background: "rgba(74, 72, 57, 0.25)",
    border: "1px solid rgba(255,255,255,0.15)",
    boxShadow: "0 8px 32px rgba(74,72,57,0.10)",
  },
};

const cardAnimation = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 100, damping: 15 },
  },
};

export default function GlassCard({
  children,
  variant = "default",
  className = "",
  style,
  ...motionProps
}: GlassCardProps) {
  return (
    <motion.div
      variants={cardAnimation}
      whileHover={{
        y: -5,
        boxShadow:
          variant === "accent"
            ? "0 14px 44px rgba(255,77,0,0.22), 0 2px 12px rgba(255,77,0,0.12)"
            : variant === "hero"
              ? "0 14px 44px rgba(10,10,10,0.35), 0 2px 12px rgba(10,10,10,0.15)"
              : "0 14px 44px rgba(10,10,10,0.12), 0 2px 12px rgba(255,77,0,0.10)",
      }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring" as const, stiffness: 260, damping: 20 }}
      className={className}
      style={{
        borderRadius: 24,
        padding: 22,
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        willChange: "transform, box-shadow",
        ...variants[variant],
        ...style,
      }}
      {...motionProps}
    >
      {children}
    </motion.div>
  );
}
