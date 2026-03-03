"use client";

/**
 * AmbientBackground — slow-drifting liquid gradient blobs
 * rendered behind the R3F canvas via CSS keyframes.
 *
 * Three massive blobs (Golden Pitch + two faint Power Oranges)
 * are heavily blurred so they look like soft glowing clouds.
 * Each blob drifts on its own 18–24 s infinite loop.
 */

const blobBase: React.CSSProperties = {
  position: "absolute",
  borderRadius: "50%",
  filter: "blur(120px)",
  willChange: "transform",
  pointerEvents: "none",
};

export default function AmbientBackground() {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: -1,
        overflow: "hidden",
        background: "#0A0A0A",
      }}
    >
      {/* Blob 1 — deep Golden Pitch */}
      <div
        style={{
          ...blobBase,
          width: 800,
          height: 800,
          top: "-15%",
          left: "-10%",
          background: "rgba(74,72,57,0.45)",
          animation: "drift1 20s ease-in-out infinite alternate",
        }}
      />

      {/* Blob 2 — faint Power Orange, upper-right */}
      <div
        style={{
          ...blobBase,
          width: 700,
          height: 700,
          top: "10%",
          right: "-12%",
          background: "rgba(255,77,0,0.12)",
          animation: "drift2 18s ease-in-out infinite alternate",
        }}
      />

      {/* Blob 3 — very faint Power Orange, bottom-centre */}
      <div
        style={{
          ...blobBase,
          width: 900,
          height: 900,
          bottom: "-20%",
          left: "30%",
          background: "rgba(255,77,0,0.08)",
          animation: "drift3 24s ease-in-out infinite alternate",
        }}
      />

      {/* CSS keyframes for slow drift */}
      <style>{`
        @keyframes drift1 {
          0%   { transform: translate(0, 0) scale(1); }
          50%  { transform: translate(80px, 60px) scale(1.12); }
          100% { transform: translate(-40px, 100px) scale(0.95); }
        }
        @keyframes drift2 {
          0%   { transform: translate(0, 0) scale(1); }
          50%  { transform: translate(-70px, 50px) scale(1.08); }
          100% { transform: translate(30px, -60px) scale(1.15); }
        }
        @keyframes drift3 {
          0%   { transform: translate(0, 0) scale(1); }
          50%  { transform: translate(60px, -40px) scale(1.1); }
          100% { transform: translate(-50px, 30px) scale(0.92); }
        }
      `}</style>
    </div>
  );
}
