"use client";

import { useScroll } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";

/**
 * Hero HTML overlay rendered inside <Scroll html>.
 * Fades out completely between scroll offset 0.10 → 0.28.
 */
export default function HeroOverlay() {
  const scroll = useScroll();
  const containerRef = useRef<HTMLDivElement>(null);

  useFrame(() => {
    if (!containerRef.current) return;
    const offset = scroll.offset;
    // Fade-out range: fully visible at 0.10, gone by 0.28
    const opacity = 1 - Math.min(Math.max((offset - 0.10) / (0.28 - 0.10), 0), 1);
    const translateY = (1 - opacity) * -40; // drift upward as it fades
    containerRef.current.style.opacity = String(opacity);
    containerRef.current.style.transform = `translateY(${translateY}px)`;
  });

  return (
    <section
      style={{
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
      <div ref={containerRef} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        {/* Tiny top badge */}
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "5px 14px",
            borderRadius: 99,
            border: "1px solid rgba(244,240,230,0.12)",
            background: "rgba(244,240,230,0.06)",
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#FF4D00",
            marginBottom: 24,
            backdropFilter: "blur(8px)",
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#FF4D00",
              boxShadow: "0 0 8px rgba(255,77,0,0.6)",
            }}
          />
          Engagement-Driven AI
        </span>

        {/* Main heading */}
        <h1
          style={{
            fontSize: "clamp(36px, 6vw, 72px)",
            fontWeight: 800,
            lineHeight: 1.08,
            color: "#F4F0E6",
            textAlign: "center",
            maxWidth: 780,
            margin: 0,
            letterSpacing: "-0.02em",
          }}
        >
          Inclusive Learning.
          <br />
          <span style={{ color: "#FF4D00" }}>Powered by Real-Time AI.</span>
        </h1>

        {/* Sub-heading */}
        <p
          style={{
            marginTop: 18,
            fontSize: "clamp(14px, 1.6vw, 18px)",
            fontWeight: 400,
            lineHeight: 1.55,
            color: "rgba(244,240,230,0.55)",
            textAlign: "center",
            maxWidth: 520,
          }}
        >
          Our neural engine continuously monitors engagement signals and
          adapts learning content in real time — for every student.
        </p>

        {/* CTA row */}
        <div
          style={{
            display: "flex",
            gap: 12,
            marginTop: 36,
            pointerEvents: "auto",
          }}
        >
          <a
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "12px 28px",
              borderRadius: 14,
              fontSize: 13,
              fontWeight: 700,
              background: "#FF4D00",
              color: "white",
              textDecoration: "none",
              boxShadow: "0 4px 20px rgba(255,77,0,0.35)",
              transition: "transform 0.15s ease, box-shadow 0.15s ease",
            }}
          >
            Open Dashboard →
          </a>
          <a
            href="#learn-more"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "12px 28px",
              borderRadius: 14,
              fontSize: 13,
              fontWeight: 700,
              background: "rgba(244,240,230,0.06)",
              color: "#F4F0E6",
              border: "1px solid rgba(244,240,230,0.12)",
              textDecoration: "none",
              transition: "background 0.15s ease",
            }}
          >
            Learn More
          </a>
        </div>
      </div>
    </section>
  );
}
