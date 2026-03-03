"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import AnimatedBackground from "@/components/layout/AnimatedBackground";
import Sidebar, { SIDEBAR_EXPANDED, SIDEBAR_COLLAPSED } from "@/components/layout/Sidebar";
import Navbar from "@/components/layout/Navbar";
import FocusHubDrawer from "@/components/layout/FocusHubDrawer";
import FocusHubFAB from "@/components/layout/FocusHubFAB";
import { useEngagementStore } from "@/store/useEngagementStore";

/** Routes that render their own full-screen chrome (no sidebar / navbar). */
const FULL_SCREEN_ROUTES = ["/landing", "/knowledge-map"];

/** Spring-up reveal for the entire dashboard shell. */
const dashboardReveal = {
  initial: { opacity: 0, y: 100 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 1.5,
      ease: [0.22, 1, 0.36, 1] as const,   // smooth ease-out-expo feel
      opacity: { duration: 0.9 },            // opacity finishes a bit earlier
    },
  },
  exit: { opacity: 0, transition: { duration: 0.3 } },
};

export default function LayoutShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isFullScreen = FULL_SCREEN_ROUTES.some((r) => pathname.startsWith(r));
  const tunnelVision = useEngagementStore((s) => s.tunnelVision);
  const sidebarCollapsed = useEngagementStore((s) => s.sidebarCollapsed);
  const sidebarWidth = sidebarCollapsed ? SIDEBAR_COLLAPSED : SIDEBAR_EXPANDED;

  return (
    <AnimatePresence mode="wait">
      {isFullScreen ? (
        <motion.div
          key="fullscreen"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4 } }}
        >
          {children}
        </motion.div>
      ) : (
        <motion.div
          key="dashboard"
          variants={dashboardReveal}
          initial="initial"
          animate="animate"
          exit="exit"
          style={{ position: "relative" }}
        >
          {/* Animated blobs — hidden in tunnel vision */}
          {!tunnelVision && <AnimatedBackground />}

          {/* Tunnel vision overlay — pure black behind content */}
          <AnimatePresence>
            {tunnelVision && (
              <motion.div
                key="tunnel-bg"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                style={{
                  position: "fixed",
                  inset: 0,
                  zIndex: 0,
                  background: "#0A0A0A",
                }}
              />
            )}
          </AnimatePresence>

          {/* Sidebar — hidden in tunnel vision */}
          <AnimatePresence>
            {!tunnelVision && (
              <motion.div
                key="sidebar-wrap"
                initial={{ x: 0, opacity: 1 }}
                exit={{ x: -sidebarWidth, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] as const }}
              >
                <Sidebar />
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            animate={{
              marginLeft: tunnelVision ? 0 : sidebarWidth,
            }}
            transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] as const }}
            style={{
              position: "relative",
              zIndex: 1,
              minHeight: "100vh",
            }}
          >
            {!tunnelVision && <Navbar />}
            <main style={{ padding: 24 }}>{children}</main>
          </motion.div>

          {/* Focus Hub drawer + FAB — always available */}
          <FocusHubDrawer />
          <FocusHubFAB />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
