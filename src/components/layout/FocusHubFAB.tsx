"use client";

import { motion } from "framer-motion";
import { Accessibility } from "lucide-react";
import { C } from "@/lib/constants";
import { useEngagementStore } from "@/store/useEngagementStore";

/**
 * Floating Action Button — always visible in the bottom-right corner.
 * Opens the Deep Focus Hub drawer on click.
 */
export default function FocusHubFAB() {
  const toggle = useEngagementStore((s) => s.toggleFocusHub);
  const isOpen = useEngagementStore((s) => s.focusHubOpen);

  return (
    <motion.button
      onClick={toggle}
      aria-label="Open Deep Focus Hub"
      animate={{
        rotate: isOpen ? 45 : 0,
        scale: isOpen ? 0.92 : 1,
      }}
      whileHover={{
        scale: isOpen ? 0.96 : 1.08,
        boxShadow: "0 8px 32px rgba(255,77,0,0.35)",
      }}
      whileTap={{ scale: 0.88 }}
      transition={{ type: "spring" as const, stiffness: 400, damping: 22 }}
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 80,
        width: 50,
        height: 50,
        borderRadius: 16,
        border: `1px solid ${C.pitch}55`,
        background: "rgba(10,10,10,0.78)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        boxShadow: "0 4px 20px rgba(10,10,10,0.3)",
        color: C.orange,
      }}
    >
      <Accessibility size={22} />
    </motion.button>
  );
}
