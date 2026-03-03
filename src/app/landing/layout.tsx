import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "LearnAI — Inclusive Learning. Powered by Real-Time AI.",
  description:
    "A cinematic 3D showcase of engagement-driven AI for inclusive education.",
};

/**
 * Landing page has its own layout — no sidebar, no navbar.
 * The root layout wraps everything in LayoutShell, so we opt out
 * by simply rendering children here (the root layout-shell checks
 * are handled via the route group approach in the root layout).
 */
export default function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
