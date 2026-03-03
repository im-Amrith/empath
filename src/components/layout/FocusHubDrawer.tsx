"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Eye,
  EyeOff,
  BookOpenText,
  Volume2,
  AlertTriangle,
  Gauge,
} from "lucide-react";
import { C } from "@/lib/constants";
import { useEngagementStore } from "@/store/useEngagementStore";
import { toBionicReading } from "@/lib/bionic-reading";

/* ── Slide-in from right ── */
const drawerVariants = {
  hidden: { x: "100%", opacity: 0.6 },
  visible: {
    x: 0,
    opacity: 1,
    transition: {
      type: "spring" as const,
      stiffness: 260,
      damping: 28,
    },
  },
  exit: {
    x: "100%",
    opacity: 0,
    transition: { duration: 0.28, ease: [0.4, 0, 1, 1] as const },
  },
};

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const SAMPLE_TEXT =
  "Neural networks learn representations by adjusting weights through backpropagation. " +
  "Gradient descent optimizes the loss function, guiding the model toward accurate predictions. " +
  "Regularization techniques prevent overfitting and improve generalization to unseen data.";

/* ── Reusable toggle row ── */
function ToggleRow({
  icon: Icon,
  label,
  description,
  active,
  onToggle,
}: {
  icon: React.ComponentType<{ size: number; style?: React.CSSProperties }>;
  label: string;
  description: string;
  active: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "14px 16px",
        borderRadius: 16,
        background: active ? "rgba(255,77,0,0.06)" : "rgba(244,240,230,0.03)",
        border: `1px solid ${active ? "rgba(255,77,0,0.15)" : "rgba(244,240,230,0.06)"}`,
        transition: "all 0.25s ease",
      }}
    >
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: 11,
          background: active ? "rgba(255,77,0,0.12)" : "rgba(244,240,230,0.05)",
          border: `1px solid ${active ? "rgba(255,77,0,0.2)" : "rgba(244,240,230,0.08)"}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          transition: "all 0.25s ease",
        }}
      >
        <Icon size={16} style={{ color: active ? C.orange : "rgba(244,240,230,0.35)" }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 13, fontWeight: 650, color: C.offWhite, margin: 0 }}>
          {label}
        </p>
        <p
          style={{
            fontSize: 11,
            color: "rgba(244,240,230,0.4)",
            margin: 0,
            lineHeight: 1.45,
          }}
        >
          {description}
        </p>
      </div>
      {/* Toggle switch */}
      <motion.button
        onClick={onToggle}
        style={{
          position: "relative",
          width: 42,
          height: 24,
          borderRadius: 99,
          border: "none",
          cursor: "pointer",
          background: active ? C.orange : "rgba(244,240,230,0.10)",
          transition: "background 0.25s ease",
          flexShrink: 0,
          padding: 0,
        }}
      >
        <motion.div
          animate={{ x: active ? 19 : 1 }}
          transition={{ type: "spring" as const, stiffness: 500, damping: 30 }}
          style={{
            width: 20,
            height: 20,
            borderRadius: "50%",
            background: "white",
            marginTop: 2,
            boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
          }}
        />
      </motion.button>
    </div>
  );
}

/* ── Main component ── */
export default function FocusHubDrawer() {
  const open = useEngagementStore((s) => s.focusHubOpen);
  const toggleHub = useEngagementStore((s) => s.toggleFocusHub);

  const tunnelVision = useEngagementStore((s) => s.tunnelVision);
  const setTunnelVision = useEngagementStore((s) => s.setTunnelVision);

  const bionicReading = useEngagementStore((s) => s.bionicReading);
  const setBionicReading = useEngagementStore((s) => s.setBionicReading);

  const ttsSpeed = useEngagementStore((s) => s.ttsSpeed);
  const setTtsSpeed = useEngagementStore((s) => s.setTtsSpeed);

  const frustration = useEngagementStore((s) => s.frustrationLevel);

  // Adaptive TTS: when frustration is high, recommend slower/calmer
  const adaptiveSpeed = Math.max(0.5, 1.0 - (frustration / 100) * 0.5);
  const isAdapted = Math.abs(ttsSpeed - adaptiveSpeed) < 0.15;

  const ttsLabel =
    frustration >= 60
      ? "Calm & slow — high frustration detected"
      : frustration >= 35
        ? "Steady pace — moderate focus"
        : "Normal pace — learner engaged";

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="focus-backdrop"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={toggleHub}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 90,
              background: "rgba(10,10,10,0.5)",
            }}
          />

          {/* Drawer panel */}
          <motion.aside
            key="focus-drawer"
            variants={drawerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              bottom: 0,
              width: 380,
              maxWidth: "92vw",
              zIndex: 95,
              display: "flex",
              flexDirection: "column",
              background: "rgba(10,10,10,0.78)",
              backdropFilter: "blur(48px)",
              WebkitBackdropFilter: "blur(48px)",
              borderLeft: `1px solid ${C.pitch}55`,
              fontFamily: "'Inter', system-ui, sans-serif",
              overflowY: "auto",
            }}
          >
            {/* ── Header ── */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "20px 22px 16px",
                borderBottom: "1px solid rgba(244,240,230,0.06)",
              }}
            >
              <div>
                <p
                  style={{
                    fontSize: 15,
                    fontWeight: 800,
                    color: C.offWhite,
                    margin: 0,
                  }}
                >
                  Deep Focus Hub
                </p>
                <p
                  style={{
                    fontSize: 11,
                    color: "rgba(244,240,230,0.4)",
                    margin: 0,
                  }}
                >
                  Accessibility & adaptive settings
                </p>
              </div>
              <motion.button
                onClick={toggleHub}
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  border: "1px solid rgba(244,240,230,0.08)",
                  background: "rgba(244,240,230,0.04)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "rgba(244,240,230,0.5)",
                }}
              >
                <X size={15} />
              </motion.button>
            </div>

            {/* ── Body ── */}
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: 16,
                padding: "20px 22px 32px",
              }}
            >
              {/* 1 — Tunnel Vision */}
              <ToggleRow
                icon={tunnelVision ? EyeOff : Eye}
                label="Tunnel Vision Mode"
                description="Hides navigation, darkens surroundings — pure content focus."
                active={tunnelVision}
                onToggle={() => setTunnelVision(!tunnelVision)}
              />

              {/* 2 — Bionic Reading */}
              <ToggleRow
                icon={BookOpenText}
                label="Bionic Reading"
                description="Bolds the first half of words for faster, ADHD-friendly scanning."
                active={bionicReading}
                onToggle={() => setBionicReading(!bionicReading)}
              />

              {/* Bionic preview */}
              <AnimatePresence>
                {bionicReading && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{ overflow: "hidden" }}
                  >
                    <div
                      style={{
                        padding: "14px 16px",
                        borderRadius: 14,
                        background: "rgba(244,240,230,0.04)",
                        border: "1px solid rgba(244,240,230,0.06)",
                      }}
                    >
                      <p
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          letterSpacing: "0.1em",
                          textTransform: "uppercase",
                          color: "rgba(244,240,230,0.25)",
                          margin: "0 0 8px",
                        }}
                      >
                        Preview
                      </p>
                      <p
                        style={{
                          fontSize: 13,
                          lineHeight: 1.65,
                          color: C.offWhite,
                          margin: 0,
                        }}
                      >
                        {toBionicReading(SAMPLE_TEXT)}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Divider */}
              <div
                style={{
                  height: 1,
                  background: "rgba(244,240,230,0.06)",
                  margin: "4px 0",
                }}
              />

              {/* 3 — Adaptive TTS */}
              <div
                style={{
                  padding: "14px 16px",
                  borderRadius: 16,
                  background: "rgba(244,240,230,0.03)",
                  border: "1px solid rgba(244,240,230,0.06)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 11,
                      background: "rgba(244,240,230,0.05)",
                      border: "1px solid rgba(244,240,230,0.08)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Volume2 size={16} style={{ color: "rgba(244,240,230,0.35)" }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p
                      style={{
                        fontSize: 13,
                        fontWeight: 650,
                        color: C.offWhite,
                        margin: 0,
                      }}
                    >
                      Adaptive TTS Speed
                    </p>
                    <p
                      style={{
                        fontSize: 11,
                        color: "rgba(244,240,230,0.4)",
                        margin: 0,
                        lineHeight: 1.45,
                      }}
                    >
                      Linked to frustration meter — auto-adjusts tone
                    </p>
                  </div>
                </div>

                {/* Slider */}
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 6,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: "rgba(244,240,230,0.5)",
                      }}
                    >
                      {ttsSpeed.toFixed(1)}×
                    </span>
                    <span
                      style={{
                        fontSize: 10,
                        color: "rgba(244,240,230,0.3)",
                      }}
                    >
                      AI suggests {adaptiveSpeed.toFixed(1)}×
                    </span>
                  </div>

                  <input
                    type="range"
                    min={0.5}
                    max={2}
                    step={0.1}
                    value={ttsSpeed}
                    onChange={(e) => setTtsSpeed(parseFloat(e.target.value))}
                    style={{
                      width: "100%",
                      accentColor: C.orange,
                      height: 4,
                      cursor: "pointer",
                    }}
                  />

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginTop: 2,
                    }}
                  >
                    <span style={{ fontSize: 9, color: "rgba(244,240,230,0.2)" }}>
                      0.5× (Calm)
                    </span>
                    <span style={{ fontSize: 9, color: "rgba(244,240,230,0.2)" }}>
                      2.0× (Fast)
                    </span>
                  </div>
                </div>

                {/* Frustration indicator */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "10px 12px",
                    borderRadius: 12,
                    background:
                      frustration >= 60
                        ? "rgba(255,77,0,0.08)"
                        : "rgba(244,240,230,0.03)",
                    border: `1px solid ${
                      frustration >= 60
                        ? "rgba(255,77,0,0.15)"
                        : "rgba(244,240,230,0.05)"
                    }`,
                    transition: "all 0.3s ease",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flex: 1 }}>
                    {frustration >= 60 ? (
                      <AlertTriangle size={13} style={{ color: C.orange }} />
                    ) : (
                      <Gauge size={13} style={{ color: "rgba(244,240,230,0.3)" }} />
                    )}
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        color:
                          frustration >= 60 ? C.orange : "rgba(244,240,230,0.45)",
                      }}
                    >
                      {ttsLabel}
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color:
                        frustration >= 60 ? C.orange : "rgba(244,240,230,0.4)",
                    }}
                  >
                    {frustration}%
                  </span>
                </div>

                {/* Sync button */}
                {!isAdapted && (
                  <motion.button
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => setTtsSpeed(adaptiveSpeed)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    style={{
                      padding: "9px 16px",
                      borderRadius: 12,
                      border: "1px solid rgba(255,77,0,0.20)",
                      background: "rgba(255,77,0,0.08)",
                      color: C.orange,
                      fontSize: 12,
                      fontWeight: 650,
                      cursor: "pointer",
                    }}
                  >
                    Sync to AI recommendation ({adaptiveSpeed.toFixed(1)}×)
                  </motion.button>
                )}
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
