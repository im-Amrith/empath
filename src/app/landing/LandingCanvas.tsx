"use client";

import { Canvas } from "@react-three/fiber";
import LandingScene from "@/components/landing/LandingScene";

/**
 * Isolated client component that mounts the R3F <Canvas>.
 * Loaded via next/dynamic with ssr: false in the parent page.
 */
export default function LandingCanvas() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5.5], fov: 50 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <LandingScene />
    </Canvas>
  );
}
