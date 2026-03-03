"use client";

import { motion } from "framer-motion";
import { BarChart3, TrendingUp, TrendingDown } from "lucide-react";
import { C } from "@/lib/constants";
import { useEngagementStore } from "@/store/useEngagementStore";
import GlassCard from "@/components/ui/GlassCard";
import RingMeter from "@/components/ui/RingMeter";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.10 } },
};

// Mock historical data
const historyDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const focusHistory = [72, 68, 81, 75, 62, 85, 78];
const joyHistory = [60, 55, 70, 58, 63, 72, 65];

function MiniBar({ values, color, label }: { values: number[]; color: string; label: string }) {
  const max = 100;
  return (
    <div>
      <div style={{ fontSize: 12, fontWeight: 600, color: C.black, marginBottom: 10 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 80 }}>
        {values.map((v, i) => (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <div
              style={{
                width: "100%",
                height: `${(v / max) * 100}%`,
                background: color,
                borderRadius: 6,
                minHeight: 4,
                opacity: i === values.length - 1 ? 1 : 0.5,
                transition: "height 0.4s ease",
              }}
            />
            <span style={{ fontSize: 9, color: "rgba(10,10,10,0.4)", fontWeight: 500 }}>
              {historyDays[i]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const focus = useEngagementStore((s) => s.focusLevel);
  const joy = useEngagementStore((s) => s.joyLevel);
  const frustration = useEngagementStore((s) => s.frustrationLevel);

  const overall = Math.round((focus + joy + (100 - frustration)) / 3);
  const avgFocus = Math.round(focusHistory.reduce((a, b) => a + b, 0) / focusHistory.length);
  const avgJoy = Math.round(joyHistory.reduce((a, b) => a + b, 0) / joyHistory.length);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      style={{ maxWidth: 960, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(12,1fr)", gap: 16 }}
    >
      {/* Header */}
      <GlassCard variant="hero" style={{ gridColumn: "1/-1" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
          <BarChart3 size={14} style={{ color: C.orange }} />
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: C.orange }}>
            Analytics
          </span>
        </div>
        <h1 style={{ fontSize: "clamp(18px,3vw,26px)", fontWeight: 800, margin: 0 }}>
          Your Engagement History
        </h1>
        <p style={{ margin: "6px 0 0", fontSize: 13, opacity: 0.75 }}>
          Detailed breakdown of your focus, joy, and frustration trends over time.
        </p>
      </GlassCard>

      {/* Summary rings */}
      <GlassCard style={{ gridColumn: "span 4", textAlign: "center" }}>
        <RingMeter value={overall} color={C.orange} label="Overall Score" size={100} stroke={10} />
      </GlassCard>
      <GlassCard style={{ gridColumn: "span 4", textAlign: "center" }}>
        <RingMeter value={avgFocus} color={C.black} label="Avg Focus (7d)" size={100} stroke={10} />
      </GlassCard>
      <GlassCard style={{ gridColumn: "span 4", textAlign: "center" }}>
        <RingMeter value={avgJoy} color={C.pitch} label="Avg Joy (7d)" size={100} stroke={10} />
      </GlassCard>

      {/* Charts */}
      <GlassCard style={{ gridColumn: "span 6" }}>
        <MiniBar values={focusHistory} color={C.black} label="📊 Focus — Last 7 Days" />
      </GlassCard>
      <GlassCard style={{ gridColumn: "span 6" }}>
        <MiniBar values={joyHistory} color={C.orange} label="📊 Joy — Last 7 Days" />
      </GlassCard>

      {/* Insights */}
      <GlassCard variant="accent" style={{ gridColumn: "1/-1" }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>🧠 AI Insights</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
          <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: 14, padding: "12px 14px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>
              <TrendingUp size={12} />
              <span style={{ fontSize: 11, fontWeight: 600 }}>Peak Day</span>
            </div>
            <span style={{ fontSize: 14, fontWeight: 700 }}>Saturday — 85% Focus</span>
          </div>
          <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: 14, padding: "12px 14px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>
              <TrendingDown size={12} />
              <span style={{ fontSize: 11, fontWeight: 600 }}>Low Point</span>
            </div>
            <span style={{ fontSize: 14, fontWeight: 700 }}>Friday — 62% Focus</span>
          </div>
          <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: 14, padding: "12px 14px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>
              <BarChart3 size={12} />
              <span style={{ fontSize: 11, fontWeight: 600 }}>Recommendation</span>
            </div>
            <span style={{ fontSize: 14, fontWeight: 700 }}>Schedule hard topics on Sat</span>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}
