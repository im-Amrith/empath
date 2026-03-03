"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  BookOpen,
  BarChart3,
  Settings,
  Brain,
  Sparkles,
  PlusCircle,
  ChevronsLeft,
  ChevronsRight,
  Users,
  Network,
  Zap,
} from "lucide-react";
import { C } from "@/lib/constants";
import { useEngagementStore } from "@/store/useEngagementStore";

export const SIDEBAR_EXPANDED = 240;
export const SIDEBAR_COLLAPSED = 64;

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/create", label: "Create Session", icon: PlusCircle },
  { href: "/study-session", label: "Study Session", icon: BookOpen },
  { href: "/adaptive-quiz", label: "Adaptive Quiz", icon: Zap },
  { href: "/collaborate", label: "Sync-Study", icon: Users },
  { href: "/knowledge-map", label: "Knowledge Map", icon: Network },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const collapsed = useEngagementStore((s) => s.sidebarCollapsed);
  const toggle = useEngagementStore((s) => s.toggleSidebar);

  return (
    <motion.aside
      animate={{ width: collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_EXPANDED }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        bottom: 0,
        zIndex: 50,
        display: "flex",
        flexDirection: "column",
        background: "rgba(10, 10, 10, 0.82)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        borderRight: "1px solid rgba(255,255,255,0.06)",
        padding: collapsed ? "20px 8px" : "20px 12px",
        fontFamily: "'Inter', system-ui, sans-serif",
        overflow: "hidden",
      }}
    >
      {/* ── Logo ── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: collapsed ? "8px 4px" : "8px 12px",
          marginBottom: 32,
          justifyContent: collapsed ? "center" : "flex-start",
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 12,
            background: C.orange,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Brain size={20} style={{ color: "white" }} />
        </div>
        {!collapsed && (
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: C.offWhite, lineHeight: 1.2 }}>
              LearnAI
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 3, marginTop: 1 }}>
              <Sparkles size={9} style={{ color: C.orange }} />
              <span style={{ fontSize: 9, fontWeight: 600, color: "rgba(244,240,230,0.5)", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                Adaptive Engine
              </span>
            </div>
          </div>
        )}
      </div>

      {/* ── Navigation ── */}
      <nav style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <SidebarLink
              key={item.href}
              href={item.href}
              isActive={isActive}
              icon={Icon}
              label={item.label}
              collapsed={collapsed}
            />
          );
        })}
      </nav>

      {/* ── Footer ── */}
      {!collapsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          whileHover={{ scale: 1.02, boxShadow: "0 0 20px rgba(255,77,0,0.12)" }}
          transition={{ type: "spring" as const, stiffness: 300, damping: 20 }}
          style={{
            padding: "14px",
            borderRadius: 16,
            background: "rgba(255,77,0,0.08)",
            border: "1px solid rgba(255,77,0,0.12)",
            cursor: "default",
            marginBottom: 8,
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 600, color: C.orange, marginBottom: 4 }}>
            AI Status
          </div>
          <div style={{ fontSize: 10, color: "rgba(244,240,230,0.5)", lineHeight: 1.5 }}>
            Engine active · 3 adaptations today
          </div>
        </motion.div>
      )}

      {/* ── Collapse / Expand toggle ── */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggle}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        style={{
          background: "rgba(255,255,255,0.06)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 10,
          padding: "8px 0",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "rgba(244,240,230,0.5)",
          transition: "color 0.2s",
        }}
      >
        {collapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
      </motion.button>
    </motion.aside>
  );
}

/* ── Sidebar link with hover states ── */
function SidebarLink({
  href,
  isActive,
  icon: Icon,
  label,
  collapsed,
}: {
  href: string;
  isActive: boolean;
  icon: React.ComponentType<{ size: number; style?: React.CSSProperties }>;
  label: string;
  collapsed: boolean;
}) {
  const [hovered, setHovered] = useState(false);

  const color = isActive
    ? "white"
    : hovered
      ? C.orange
      : "rgba(244,240,230,0.55)";
  const bg = isActive
    ? "rgba(255,77,0,0.20)"
    : hovered
      ? "rgba(255,77,0,0.08)"
      : "transparent";
  const iconColor = isActive
    ? C.orange
    : hovered
      ? C.orange
      : "rgba(244,240,230,0.4)";

  return (
    <Link
      href={href}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      title={collapsed ? label : undefined}
      style={{
        display: "flex",
        alignItems: "center",
        gap: collapsed ? 0 : 12,
        padding: collapsed ? "10px 0" : "10px 14px",
        borderRadius: 14,
        fontSize: 13,
        fontWeight: isActive ? 700 : 500,
        color,
        background: bg,
        textDecoration: "none",
        transition: "all 0.2s ease",
        justifyContent: collapsed ? "center" : "flex-start",
        overflow: "hidden",
        whiteSpace: "nowrap",
      }}
    >
      <Icon
        size={18}
        style={{ color: iconColor, flexShrink: 0, transition: "color 0.2s ease" }}
      />
      {!collapsed && label}
    </Link>
  );
}
