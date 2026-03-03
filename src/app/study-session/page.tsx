"use client";

import { motion } from "framer-motion";
import { BookOpen, Play, Pause, RotateCcw, AlertTriangle } from "lucide-react";
import { C } from "@/lib/constants";
import { useEngagementStore } from "@/store/useEngagementStore";
import GlassCard from "@/components/ui/GlassCard";
import RingMeter from "@/components/ui/RingMeter";
import GlassButton from "@/components/ui/GlassButton";
import RemedialIntervention from "@/components/study/RemedialIntervention";
import EmotionTracker from "@/components/study/EmotionTracker";
import { useInterventionTrigger } from "@/hooks/useInterventionTrigger";
import { useEffect, useRef, useState, useCallback } from "react";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.10 } },
};

export default function StudySessionPage() {
  const {
    focusLevel, joyLevel, frustrationLevel,
    sessionActive, sessionElapsed,
    startSession, endSession, tick,
    simulateFocusDrop, simulateEngagementBoost,
    setFrustration, setFocus,
  } = useEngagementStore();

  /* ── Remedial intervention state ── */
  const [showRemedial, setShowRemedial] = useState(false);

  const handleTrigger = useCallback(() => {
    setShowRemedial(true);
  }, []);

  const { reset: resetTrigger } = useInterventionTrigger({
    threshold: 80,
    holdMs: 1200,
    onTrigger: handleTrigger,
  });

  const handleDismiss = useCallback(() => {
    setShowRemedial(false);
    // Reset frustration so the trigger can re-arm
    setFrustration(35);
    setFocus(Math.min(focusLevel + 15, 100));
    resetTrigger();
  }, [setFrustration, setFocus, focusLevel, resetTrigger]);

  const handleStartLesson = useCallback(() => {
    // In production this would navigate to the micro-lesson view;
    // for the prototype we just dismiss and reset.
    handleDismiss();
  }, [handleDismiss]);

  /** Spike frustration to 85 to demo the intervention trigger. */
  const simulateStruggle = useCallback(() => {
    setFrustration(85);
    setFocus(Math.max(focusLevel - 30, 10));
  }, [setFrustration, setFocus, focusLevel]);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (sessionActive) {
      intervalRef.current = setInterval(() => tick(), 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [sessionActive, tick]);

  const mins = Math.floor(sessionElapsed / 60);
  const secs = sessionElapsed % 60;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      style={{ maxWidth: 960, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(12,1fr)", gap: 16 }}
    >
      {/* Header */}
      <GlassCard variant="hero" style={{ gridColumn: "1/-1", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
            <BookOpen size={14} style={{ color: C.orange }} />
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: C.orange }}>
              Study Session
            </span>
          </div>
          <h1 style={{ fontSize: "clamp(18px,3vw,26px)", fontWeight: 800, margin: 0 }}>
            Module 5: Cognitive Load Theory
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: 13, opacity: 0.75, maxWidth: 480 }}>
            The AI is monitoring your engagement in real-time and will suggest adaptations when needed.
          </p>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 28, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </div>
          <span style={{ fontSize: 10, opacity: 0.6 }}>Session Timer</span>
        </div>
      </GlassCard>

      {/* Controls */}
      <GlassCard style={{ gridColumn: "span 12", display: "flex", gap: 10, alignItems: "center", justifyContent: "center" }}>
        {!sessionActive ? (
          <GlassButton variant="primary" onClick={startSession}>
            <Play size={14} /> Start Session
          </GlassButton>
        ) : (
          <GlassButton variant="secondary" onClick={endSession}>
            <Pause size={14} /> End Session
          </GlassButton>
        )}
        <GlassButton variant="ghost" onClick={simulateFocusDrop}>
          <RotateCcw size={14} /> Simulate Focus Drop
        </GlassButton>
        <GlassButton variant="ghost" onClick={simulateEngagementBoost}>
          ⚡ Simulate Boost
        </GlassButton>
        <GlassButton variant="ghost" onClick={simulateStruggle}>
          <AlertTriangle size={14} /> Simulate Struggle
        </GlassButton>
      </GlassCard>

      {/* Live meters */}
      <GlassCard style={{ gridColumn: "span 4", textAlign: "center" }}>
        <RingMeter value={focusLevel} color={C.black} label="Focus" size={100} stroke={10} />
      </GlassCard>
      <GlassCard style={{ gridColumn: "span 4", textAlign: "center" }}>
        <RingMeter value={joyLevel} color={C.orange} label="Joy" size={100} stroke={10} />
      </GlassCard>
      <GlassCard style={{ gridColumn: "span 4", textAlign: "center" }}>
        <RingMeter value={frustrationLevel} color={C.pitch} label="Frustration" size={100} stroke={10} />
      </GlassCard>

      {/* Mock content area */}
      <GlassCard style={{ gridColumn: "1/-1", minHeight: 180 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: C.black, marginBottom: 10 }}>
          📖 Learning Content
        </div>
        <p style={{ fontSize: 13, color: "rgba(10,10,10,0.6)", lineHeight: 1.7 }}>
          Cognitive Load Theory (CLT) describes the amount of mental effort being used in working memory.
          It was developed by John Sweller in the late 1980s. CLT identifies three types of cognitive load:
          intrinsic (complexity of content), extraneous (caused by poor design), and germane (effort dedicated
          to creating mental schemas).
        </p>
        <p style={{ fontSize: 13, color: "rgba(10,10,10,0.6)", lineHeight: 1.7, marginTop: 10 }}>
          The AI monitors how you interact with this content and adjusts presentation format, pacing,
          and difficulty when engagement metrics shift. Use the simulation buttons above to see how the
          system reacts to changes.
        </p>
      </GlassCard>

      {/* ── Remedial Intervention overlay ── */}
      <RemedialIntervention
        open={showRemedial}
        onStartLesson={handleStartLesson}
        onDismiss={handleDismiss}
      />

      {/* ── Emotion & Attention Tracker (floating widget) ── */}
      <EmotionTracker />
    </motion.div>
  );
}
