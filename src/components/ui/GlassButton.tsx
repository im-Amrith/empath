"use client";

import { ReactNode, ButtonHTMLAttributes } from "react";
import { motion } from "framer-motion";
import { C } from "@/lib/constants";

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
}

const baseStyles: Record<string, React.CSSProperties> = {
  primary: {
    background: C.orange,
    color: "white",
    border: "none",
    boxShadow: "0 4px 14px rgba(255,77,0,0.25)",
  },
  secondary: {
    background: C.black,
    color: C.offWhite,
    border: "none",
    boxShadow: "0 4px 14px rgba(10,10,10,0.18)",
  },
  ghost: {
    background: "rgba(10,10,10,0.08)",
    color: C.black,
    border: "1px solid rgba(10,10,10,0.12)",
  },
};

const hoverStyles: Record<string, Record<string, string | number>> = {
  primary: {
    scale: 1.02,
    boxShadow: "0 6px 22px rgba(255,77,0,0.35)",
    background: "#FF6B2B",
  },
  secondary: {
    scale: 1.02,
    boxShadow: "0 6px 22px rgba(10,10,10,0.28)",
    background: "#1a1a1a",
  },
  ghost: {
    scale: 1.02,
    boxShadow: "0 4px 16px rgba(10,10,10,0.08)",
    background: "rgba(10,10,10,0.14)",
  },
};

export default function GlassButton({
  children,
  variant = "primary",
  style,
  ...rest
}: GlassButtonProps) {
  return (
    <motion.button
      whileHover={hoverStyles[variant]}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring" as const, stiffness: 400, damping: 22 }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        borderRadius: 14,
        padding: "9px 18px",
        fontSize: 12,
        fontWeight: 700,
        cursor: "pointer",
        willChange: "transform, box-shadow",
        ...baseStyles[variant],
        ...style,
      }}
      {...(rest as any)}
    >
      {children}
    </motion.button>
  );
}
