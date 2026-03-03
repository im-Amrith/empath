"use client";

import { Float, Html, useScroll } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

/* ────────────────────────────────────────────────────────────
   FloatingCards – Two 3 D glassmorphism cards rendered with
   <Float> + <Html transform> inside the R3F scene.

   Visible during the "Solution" phase (scroll 0.34 → 0.60).
   They scale from 0 and drift in from the sides.
──────────────────────────────────────────────────────────── */

interface CardDef {
  title: string;
  value: string;
  subtitle: string;
  position: [number, number, number];
  rotation: [number, number, number];
  floatIntensity: number;
  floatSpeed: number;
}

const CARDS: CardDef[] = [
  {
    title: "Engagement Meter",
    value: "78 %",
    subtitle: "Focus Level — Rising",
    position: [-2.2, 0.3, 0.6],
    rotation: [0, 0.35, 0],
    floatIntensity: 0.5,
    floatSpeed: 1.8,
  },
  {
    title: "AI Suggestion",
    value: "Adapt",
    subtitle: "Switch to visual content delivery",
    position: [2.2, -0.2, 0.4],
    rotation: [0, -0.35, 0],
    floatIntensity: 0.4,
    floatSpeed: 1.4,
  },
];

/**
 * Glassmorphism card rendered via <Html transform>.
 */
function GlassCard3D({
  card,
  groupRef,
}: {
  card: CardDef;
  groupRef: React.RefObject<THREE.Group | null>;
}) {
  return (
    <Float
      floatIntensity={card.floatIntensity}
      speed={card.floatSpeed}
      rotationIntensity={0.15}
    >
      <group ref={groupRef} position={card.position} rotation={card.rotation} scale={0}>
        <Html
          transform
          distanceFactor={3.2}
          style={{ pointerEvents: "none", userSelect: "none" }}
        >
          <div
            style={{
              width: 260,
              padding: "22px 24px",
              borderRadius: 18,
              background: "rgba(244,240,230,0.07)",
              backdropFilter: "blur(18px)",
              WebkitBackdropFilter: "blur(18px)",
              border: "1px solid rgba(244,240,230,0.14)",
              boxShadow:
                "0 8px 32px rgba(0,0,0,0.35), inset 0 1px 0 rgba(244,240,230,0.08)",
              display: "flex",
              flexDirection: "column" as const,
              gap: 6,
            }}
          >
            {/* title */}
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase" as const,
                color: "rgba(244,240,230,0.45)",
              }}
            >
              {card.title}
            </span>

            {/* value */}
            <span
              style={{
                fontSize: 32,
                fontWeight: 800,
                color: "#FF4D00",
                lineHeight: 1.1,
              }}
            >
              {card.value}
            </span>

            {/* subtitle */}
            <span
              style={{
                fontSize: 12,
                fontWeight: 500,
                color: "rgba(244,240,230,0.50)",
              }}
            >
              {card.subtitle}
            </span>

            {/* decorative bar */}
            <div
              style={{
                marginTop: 8,
                height: 3,
                borderRadius: 2,
                background:
                  "linear-gradient(90deg, #FF4D00 0%, rgba(255,77,0,0.15) 100%)",
                width: "70%",
              }}
            />
          </div>
        </Html>
      </group>
    </Float>
  );
}

export default function FloatingCards() {
  const scroll = useScroll();
  const leftRef = useRef<THREE.Group>(null);
  const rightRef = useRef<THREE.Group>(null);
  const refs = [leftRef, rightRef];

  useFrame(() => {
    const t = scroll.offset;

    // Visibility ramp: scale in 0.34→0.46, hold, scale out 0.58→0.66
    let visibility = 0;
    if (t < 0.34) visibility = 0;
    else if (t < 0.46) visibility = (t - 0.34) / (0.46 - 0.34);
    else if (t < 0.58) visibility = 1;
    else if (t < 0.66) visibility = 1 - (t - 0.58) / (0.66 - 0.58);
    else visibility = 0;

    // Ease out cubic for a plush feel
    const eased = 1 - Math.pow(1 - visibility, 3);

    refs.forEach((ref, i) => {
      const g = ref.current;
      if (!g) return;
      g.scale.setScalar(eased);

      // Slight horizontal slide-in from edges
      const card = CARDS[i];
      const slideOffset = (1 - eased) * (i === 0 ? -0.8 : 0.8);
      g.position.x = card.position[0] + slideOffset;
    });
  });

  return (
    <>
      {CARDS.map((card, i) => (
        <GlassCard3D key={card.title} card={card} groupRef={refs[i]} />
      ))}
    </>
  );
}
