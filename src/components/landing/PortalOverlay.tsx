"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { landingScrollRef } from "@/lib/landing-scroll";

/**
 * "Enter Dashboard" CTA overlay — rendered as a fixed DOM element
 * OUTSIDE the R3F Canvas. Reads scroll progress from the shared
 * landingScrollRef (written by ScrollProgressBridge inside the Canvas).
 *
 * Fades in at scroll ≈ 0.88 and auto-navigates at scroll ≈ 1.0.
 */
export default function PortalOverlay() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const navigatedRef = useRef(false);

  useEffect(() => {
    let raf: number;
    const tick = () => {
      const p = landingScrollRef.current;
      setVisible(p >= 0.88);

      // Auto-navigate when fully scrolled
      if (p >= 0.995 && !navigatedRef.current) {
        navigatedRef.current = true;
        router.push("/dashboard");
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [router]);

  const handleEnter = useCallback(() => {
    if (!navigatedRef.current) {
      navigatedRef.current = true;
      router.push("/dashboard");
    }
  }, [router]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="portal-cta"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 10,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
            pointerEvents: "none",
          }}
        >
          {/* Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            style={{
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "rgba(244,240,230,0.35)",
            }}
          >
            Your AI Classroom Awaits
          </motion.p>

          {/* CTA button */}
          <motion.button
            onClick={handleEnter}
            initial={{ opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              delay: 0.3,
              duration: 0.7,
              type: "spring",
              stiffness: 80,
              damping: 14,
            }}
            whileHover={{
              scale: 1.06,
              boxShadow: "0 8px 40px rgba(255,77,0,0.5)",
            }}
            whileTap={{ scale: 0.96 }}
            style={{
              pointerEvents: "auto",
              padding: "16px 42px",
              borderRadius: 16,
              border: "1px solid rgba(255,77,0,0.4)",
              background: "rgba(255,77,0,0.12)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              fontSize: 16,
              fontWeight: 700,
              color: "#FF4D00",
              cursor: "pointer",
              letterSpacing: "0.02em",
              boxShadow:
                "0 4px 24px rgba(255,77,0,0.25), inset 0 1px 0 rgba(244,240,230,0.06)",
            }}
          >
            Enter Dashboard →
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
