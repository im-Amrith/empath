"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Network,
  CheckCircle2,
  AlertTriangle,
  Loader,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { C } from "@/lib/constants";
import { NODES, getStats, type KNode } from "@/lib/knowledge-graph-data";
import KnowledgeGraph from "@/components/knowledge-map/KnowledgeGraph";
import NodeDetailPanel from "@/components/knowledge-map/NodeDetailPanel";

// ─── Page ───────────────────────────────────────────────
export default function KnowledgeMapPage() {
  const [selectedNode, setSelectedNode] = useState<KNode | null>(null);
  const [dimensions, setDimensions] = useState({ w: 0, h: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const stats = getStats(NODES);

  // Track container size for graph
  useEffect(() => {
    const measure = () => {
      if (containerRef.current) {
        setDimensions({
          w: containerRef.current.clientWidth,
          h: containerRef.current.clientHeight,
        });
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const handleNodeClick = useCallback((node: KNode) => {
    setSelectedNode(node);
  }, []);

  const handleClose = useCallback(() => {
    setSelectedNode(null);
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: C.black,
        fontFamily: "'Inter', system-ui, sans-serif",
        overflow: "hidden",
      }}
    >
      {/* ── Back to Dashboard button ──────────────────── */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const }}
        style={{
          position: "absolute",
          top: 24,
          right: 24,
          zIndex: 70,
        }}
      >
        <Link href="/" style={{ textDecoration: "none" }}>
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: "0 4px 24px rgba(255,77,0,0.18)" }}
            whileTap={{ scale: 0.95 }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 18px",
              borderRadius: 14,
              background: "rgba(10, 10, 10, 0.65)",
              backdropFilter: "blur(32px)",
              WebkitBackdropFilter: "blur(32px)",
              border: `1px solid ${C.glassBorder}`,
              color: C.offWhite,
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "'Inter', system-ui, sans-serif",
            }}
          >
            <ArrowLeft size={14} style={{ color: C.orange }} />
            Dashboard
          </motion.button>
        </Link>
      </motion.div>

      {/* ── Left Stats Sidebar ─────────────────────────── */}
      <motion.div
        initial={{ x: -40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] as const }}
        style={{
          position: "absolute",
          top: 24,
          left: 24,
          zIndex: 60,
          width: 260,
          borderRadius: 22,
          background: "rgba(10, 10, 10, 0.68)",
          backdropFilter: "blur(48px)",
          WebkitBackdropFilter: "blur(48px)",
          border: `1px solid ${C.glassBorder}`,
          boxShadow: "0 12px 48px rgba(0,0,0,0.3)",
          padding: "24px 20px",
        }}
      >
        {/* Logo */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 24,
          }}
        >
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              background: `linear-gradient(135deg, ${C.orange}, #FF6B2B)`,
              display: "grid",
              placeItems: "center",
            }}
          >
            <Network size={18} style={{ color: "white" }} />
          </div>
          <div>
            <h2
              style={{
                fontSize: 16,
                fontWeight: 800,
                color: C.offWhite,
                margin: 0,
                lineHeight: 1.2,
              }}
            >
              Knowledge Map
            </h2>
            <p
              style={{
                fontSize: 10,
                color: "rgba(244,240,230,0.4)",
                margin: 0,
                fontWeight: 500,
              }}
            >
              3D Skill Topology
            </p>
          </div>
        </div>

        {/* Stat cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <StatCard
            icon={<CheckCircle2 size={15} />}
            label="Nodes Mastered"
            value={stats.mastered}
            color={C.offWhite}
            bg="rgba(244, 240, 230, 0.06)"
          />
          <StatCard
            icon={<AlertTriangle size={15} />}
            label="Requiring Attention"
            value={stats.struggling}
            color={C.orange}
            bg="rgba(255, 77, 0, 0.08)"
          />
          <StatCard
            icon={<Loader size={15} />}
            label="In Progress"
            value={stats.inProgress}
            color={C.pitch}
            bg="rgba(74, 72, 57, 0.15)"
          />
        </div>

        {/* Total */}
        <div
          style={{
            marginTop: 18,
            padding: "14px 16px",
            borderRadius: 14,
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.04)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: "rgba(244,240,230,0.4)",
            }}
          >
            Total Curriculum Nodes
          </span>
          <span
            style={{
              fontSize: 18,
              fontWeight: 800,
              color: C.offWhite,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {stats.total}
          </span>
        </div>

        {/* Legend */}
        <div style={{ marginTop: 18 }}>
          <p
            style={{
              fontSize: 10,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              color: "rgba(244,240,230,0.3)",
              marginBottom: 10,
            }}
          >
            Legend
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            <LegendRow color={C.offWhite} label="Mastered" />
            <LegendRow color={C.pitch} label="In Progress" />
            <LegendRow color={C.orange} label="Struggling" pulsing />
          </div>
        </div>

        {/* AI hint */}
        <div
          style={{
            marginTop: 18,
            padding: "12px 14px",
            borderRadius: 12,
            background: "rgba(255, 77, 0, 0.06)",
            border: "1px solid rgba(255,77,0,0.12)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              marginBottom: 6,
            }}
          >
            <Sparkles size={12} style={{ color: C.orange }} />
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: C.orange,
              }}
            >
              AI Insight
            </span>
          </div>
          <p
            style={{
              fontSize: 10,
              color: "rgba(244,240,230,0.45)",
              lineHeight: 1.6,
              margin: 0,
            }}
          >
            Click any orange node to see the AI&apos;s personalised remedial micro-roadmap.
          </p>
        </div>
      </motion.div>

      {/* ── 3D Graph Container ─────────────────────────── */}
      <div
        ref={containerRef}
        style={{ width: "100%", height: "100%", position: "relative" }}
      >
        {dimensions.w > 0 && (
          <KnowledgeGraph
            width={dimensions.w}
            height={dimensions.h}
            onNodeClick={handleNodeClick}
          />
        )}
      </div>

      {/* ── Right Detail Panel ─────────────────────────── */}
      <NodeDetailPanel node={selectedNode} onClose={handleClose} />

      {/* ── Bottom gradient fade ───────────────────────── */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          height: 80,
          background:
            "linear-gradient(to top, rgba(10,10,10,0.6) 0%, transparent 100%)",
          pointerEvents: "none",
          zIndex: 10,
        }}
      />
    </div>
  );
}

// ─── Sub-components ─────────────────────────────────────
function StatCard({
  icon,
  label,
  value,
  color,
  bg,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
  bg: string;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 14px",
        borderRadius: 14,
        background: bg,
        border: "1px solid rgba(255,255,255,0.04)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          color,
        }}
      >
        {icon}
        <span style={{ fontSize: 12, fontWeight: 600 }}>{label}</span>
      </div>
      <span
        style={{
          fontSize: 20,
          fontWeight: 800,
          color,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </span>
    </motion.div>
  );
}

function LegendRow({
  color,
  label,
  pulsing,
}: {
  color: string;
  label: string;
  pulsing?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
      }}
    >
      <motion.div
        animate={
          pulsing
            ? { scale: [1, 1.4, 1], opacity: [0.8, 1, 0.8] }
            : {}
        }
        transition={
          pulsing
            ? { repeat: Infinity, duration: 1.6, ease: "easeInOut" as const }
            : {}
        }
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: color,
          boxShadow: pulsing ? `0 0 8px ${color}` : "none",
        }}
      />
      <span
        style={{
          fontSize: 11,
          fontWeight: 500,
          color: "rgba(244,240,230,0.5)",
        }}
      >
        {label}
      </span>
    </div>
  );
}
