"use client";

import dynamic from "next/dynamic";
import AmbientBackground from "@/components/landing/AmbientBackground";
import PortalOverlay from "@/components/landing/PortalOverlay";

/**
 * Dynamically import the Canvas + scene with SSR disabled.
 * Three.js requires the DOM & WebGL context at import time,
 * so we must prevent any server-side evaluation.
 */
const LandingCanvas = dynamic(() => import("./LandingCanvas"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "#0A0A0A",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "rgba(244,240,230,0.35)",
        fontSize: 13,
        fontWeight: 600,
        letterSpacing: "0.05em",
      }}
    >
      Loading experience…
    </div>
  ),
});

export default function LandingPage() {
  return (
    <>
      {/* Liquid gradient blobs — fixed behind everything */}
      <AmbientBackground />

      {/* R3F Canvas — transparent so the blobs bleed through */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          overflow: "hidden",
        }}
      >
        <LandingCanvas />
      </div>

      {/* "Enter Dashboard" CTA — fades in near end of scroll */}
      <PortalOverlay />
    </>
  );
}
