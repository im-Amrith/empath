"use client";

import { C } from "@/lib/constants";

const blobKeyframes = `
  @keyframes blob1 {
    0%   { transform: translate(0px, 0px) scale(1); }
    33%  { transform: translate(60px, -40px) scale(1.15); }
    66%  { transform: translate(-30px, 50px) scale(0.9); }
    100% { transform: translate(0px, 0px) scale(1); }
  }
  @keyframes blob2 {
    0%   { transform: translate(0px, 0px) scale(1); }
    33%  { transform: translate(-70px, 30px) scale(1.2); }
    66%  { transform: translate(40px, -60px) scale(0.85); }
    100% { transform: translate(0px, 0px) scale(1); }
  }
  @keyframes blob3 {
    0%   { transform: translate(0px, 0px) scale(1); }
    33%  { transform: translate(50px, 60px) scale(0.95); }
    66%  { transform: translate(-60px, -20px) scale(1.1); }
    100% { transform: translate(0px, 0px) scale(1); }
  }
`;

export default function AnimatedBackground() {
  return (
    <>
      <style>{blobKeyframes}</style>
      <div style={{ position: "fixed", inset: 0, zIndex: 0, overflow: "hidden", pointerEvents: "none" }}>
        {/* Soft base gradient */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `
              radial-gradient(ellipse at 20% 50%, ${C.pitch}33 0%, transparent 60%),
              radial-gradient(ellipse at 80% 20%, ${C.orange}22 0%, transparent 55%),
              ${C.offWhite}
            `,
          }}
        />

        {/* Blob 1 – Orange */}
        <div
          style={{
            position: "absolute",
            top: "5%",
            left: "10%",
            width: 520,
            height: 480,
            background: `radial-gradient(circle, ${C.orange}55 0%, ${C.orange}22 50%, transparent 75%)`,
            borderRadius: "62% 38% 70% 30% / 45% 55% 45% 55%",
            filter: "blur(72px)",
            animation: "blob1 14s ease-in-out infinite",
            willChange: "transform",
          }}
        />

        {/* Blob 2 – Pitch */}
        <div
          style={{
            position: "absolute",
            top: "40%",
            right: "5%",
            width: 480,
            height: 440,
            background: `radial-gradient(circle, ${C.pitch}44 0%, ${C.pitch}22 50%, transparent 75%)`,
            borderRadius: "38% 62% 30% 70% / 55% 45% 55% 45%",
            filter: "blur(80px)",
            animation: "blob2 18s ease-in-out infinite",
            willChange: "transform",
          }}
        />

        {/* Blob 3 – Mixed */}
        <div
          style={{
            position: "absolute",
            bottom: "0%",
            left: "30%",
            width: 400,
            height: 360,
            background: `radial-gradient(circle, ${C.orange}33 0%, ${C.pitch}22 40%, transparent 70%)`,
            borderRadius: "55% 45% 40% 60% / 50% 60% 40% 50%",
            filter: "blur(90px)",
            animation: "blob3 22s ease-in-out infinite",
            willChange: "transform",
          }}
        />
      </div>
    </>
  );
}
