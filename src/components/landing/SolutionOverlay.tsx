"use client";

import { useScroll } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";

/**
 * "Solution" text overlay — fades in at 0.32 → 0.44 scroll,
 * holds visible until 0.56, then fades out by 0.64.
 * Rendered inside <Scroll html> in the second virtual page.
 */
export default function SolutionOverlay() {
  const scroll = useScroll();
  const containerRef = useRef<HTMLDivElement>(null);

  useFrame(() => {
    if (!containerRef.current) return;
    const t = scroll.offset;

    // Fade in: 0.32 → 0.44 | Hold: 0.44 → 0.68 | Fade out: 0.68 → 0.78
    let opacity = 0;
    if (t < 0.32) opacity = 0;
    else if (t < 0.44) opacity = (t - 0.32) / (0.44 - 0.32);
    else if (t < 0.68) opacity = 1;
    else if (t < 0.78) opacity = 1 - (t - 0.68) / (0.78 - 0.68);
    else opacity = 0;

    const translateY = (1 - opacity) * 30; // rise into place
    containerRef.current.style.opacity = String(opacity);
    containerRef.current.style.transform = `translateY(${translateY}px)`;
  });

  return (
    <section
      style={{
        position: "absolute",
        top: "100vh",          // second virtual page
        left: 0,
        height: "100vh",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
        userSelect: "none",
      }}
    >
      <div
        ref={containerRef}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: 0,
        }}
      >
        {/* Solution badge */}
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "5px 14px",
            borderRadius: 99,
            border: "1px solid rgba(244,240,230,0.12)",
            background: "rgba(74,72,57,0.25)",
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#F4F0E6",
            marginBottom: 20,
            backdropFilter: "blur(8px)",
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#F4F0E6",
              boxShadow: "0 0 6px rgba(244,240,230,0.5)",
            }}
          />
          The Solution
        </span>

        {/* Main heading */}
        <h2
          style={{
            fontSize: "clamp(28px, 4.5vw, 56px)",
            fontWeight: 800,
            lineHeight: 1.12,
            color: "#F4F0E6",
            textAlign: "center",
            maxWidth: 680,
            margin: 0,
            letterSpacing: "-0.02em",
          }}
        >
          Real-Time Emotion Detection
          <br />
          <span style={{ color: "#FF4D00" }}>Meets Adaptive Learning.</span>
        </h2>

        {/* Sub-text */}
        <p
          style={{
            marginTop: 16,
            fontSize: "clamp(13px, 1.4vw, 17px)",
            fontWeight: 400,
            lineHeight: 1.55,
            color: "rgba(244,240,230,0.50)",
            textAlign: "center",
            maxWidth: 480,
          }}
        >
          Our AI continuously reads facial cues, posture, and interaction
          patterns to modulate content difficulty, pacing, and delivery —
          keeping every learner in their optimal zone.
        </p>
      </div>
    </section>
  );
}
