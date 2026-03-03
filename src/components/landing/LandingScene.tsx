"use client";

import { useFrame } from "@react-three/fiber";
import { Scroll, ScrollControls, useScroll } from "@react-three/drei";
import { landingScrollRef } from "@/lib/landing-scroll";
import NeuralCloud from "./NeuralCloud";
import ScrollCameraManager from "./ScrollCameraManager";
import HeroOverlay from "./HeroOverlay";
import SolutionOverlay from "./SolutionOverlay";
import FloatingCards from "./FloatingCards";

/** Sync drei scroll offset → module-level ref for DOM overlay. */
function ScrollProgressBridge() {
  const scroll = useScroll();
  useFrame(() => {
    landingScrollRef.current = scroll.offset;
  });
  return null;
}

/**
 * Root 3D scene rendered inside the R3F Canvas.
 *
 * ScrollControls wraps both the WebGL scene (<Scroll>)
 * and the DOM overlays (<Scroll html>).
 *
 * pages={4} reserves 4 viewport-heights of scroll travel.
 * damping={0.2} gives buttery inertia.
 */
export default function LandingScene() {
  return (
    <ScrollControls pages={4} damping={0.2}>
      {/* ── WebGL layer ─────────────────────────── */}
      <Scroll>
        {/* Subtle ambient + directional lights */}
        <ambientLight intensity={0.35} />
        <directionalLight position={[5, 5, 5]} intensity={0.4} color="#F4F0E6" />

        {/* Hero particle cloud centred at origin */}
        <NeuralCloud />

        {/* 3D glassmorphism cards floating beside the organised cloud */}
        <FloatingCards />
      </Scroll>

      {/* Scroll-linked camera zoom + pull-back + portal */}
      <ScrollCameraManager />
      <ScrollProgressBridge />

      {/* ── HTML overlay layer ──────────────────── */}
      <Scroll html style={{ width: "100%" }}>
        <HeroOverlay />
        <SolutionOverlay />

        {/* Placeholder sections for future scroll sections (60–100%) */}
        <section style={{ height: "100vh" }} />
        <section style={{ height: "100vh" }} />
      </Scroll>
    </ScrollControls>
  );
}
