"use client";

import AnimatedCounter from "@/components/ui/AnimatedCounter";

interface RingMeterProps {
  value: number;
  size?: number;
  stroke?: number;
  color: string;
  label: string;
}

export default function RingMeter({
  value,
  size = 80,
  stroke = 8,
  color,
  label,
}: RingMeterProps) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle
            cx={size / 2} cy={size / 2} r={r}
            fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={stroke}
          />
          <circle
            cx={size / 2} cy={size / 2} r={r}
            fill="none" stroke={color} strokeWidth={stroke}
            strokeDasharray={circ} strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 0.6s ease" }}
          />
        </svg>
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <AnimatedCounter value={value} suffix="%" style={{ fontSize: 13, fontWeight: 800, color }} />
        </div>
      </div>
      <span style={{ fontSize: 11, fontWeight: 600, color: "rgba(74,72,57,0.8)" }}>{label}</span>
    </div>
  );
}
