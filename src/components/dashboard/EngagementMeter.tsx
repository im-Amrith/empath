"use client";

import { TrendingUp, Award } from "lucide-react";
import { C } from "@/lib/constants";
import { useEngagementStore } from "@/store/useEngagementStore";
import GlassCard from "@/components/ui/GlassCard";
import RingMeter from "@/components/ui/RingMeter";
import AnimatedCounter from "@/components/ui/AnimatedCounter";

export default function EngagementMeter() {
  const focus = useEngagementStore((s) => s.focusLevel);
  const joy = useEngagementStore((s) => s.joyLevel);
  const frustration = useEngagementStore((s) => s.frustrationLevel);

  const overall = Math.round((focus + joy + (100 - frustration)) / 3);

  const metrics = [
    { label: "Focus", value: focus, color: C.black },
    { label: "Joy", value: joy, color: C.orange },
    { label: "Frustration", value: frustration, color: C.pitch },
  ];

  return (
    <GlassCard style={{ gridColumn: "span 5" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 16 }}>
        <TrendingUp size={14} style={{ color: C.black }} />
        <span style={{ fontWeight: 700, fontSize: 13, color: C.black }}>Engagement Meter</span>
      </div>

      <div style={{ display: "flex", justifyContent: "space-around" }}>
        {metrics.map((m) => (
          <RingMeter key={m.label} {...m} />
        ))}
      </div>

      <div
        style={{
          marginTop: 14,
          background: "rgba(244,240,230,0.5)",
          backdropFilter: "blur(8px)",
          borderRadius: 16,
          padding: "10px 14px",
          border: "1px solid rgba(255,255,255,0.3)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            fontSize: 12,
            fontWeight: 600,
            color: C.black,
            marginBottom: 6,
          }}
        >
          <Award size={12} /> Overall:&nbsp;
          <span style={{ color: C.orange }}>
            {overall >= 70 ? "High" : overall >= 45 ? "Medium" : "Low"} (<AnimatedCounter value={overall} suffix="%" />)
          </span>
        </div>
        <div style={{ height: 7, background: "rgba(0,0,0,0.08)", borderRadius: 99, overflow: "hidden" }}>
          <div
            style={{
              width: `${overall}%`,
              height: "100%",
              borderRadius: 99,
              background: `linear-gradient(90deg, ${C.black}, ${C.orange})`,
              transition: "width 0.6s ease",
            }}
          />
        </div>
      </div>
    </GlassCard>
  );
}
