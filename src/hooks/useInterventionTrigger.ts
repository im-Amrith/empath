"use client";

import { useEffect, useRef, useState } from "react";
import { useEngagementStore } from "@/store/useEngagementStore";

/**
 * Watches the global frustration level. When it stays at or above the
 * threshold for `holdMs` milliseconds, fires `onTrigger()`.
 *
 * Resets automatically when frustration drops below threshold.
 */
export function useInterventionTrigger({
  threshold = 80,
  holdMs = 1200,
  onTrigger,
}: {
  threshold?: number;
  holdMs?: number;
  onTrigger: () => void;
}) {
  const frustration = useEngagementStore((s) => s.frustrationLevel);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firedRef = useRef(false);

  useEffect(() => {
    if (frustration >= threshold && !firedRef.current) {
      // Start hold timer
      timerRef.current = setTimeout(() => {
        firedRef.current = true;
        onTrigger();
      }, holdMs);
    } else if (frustration < threshold) {
      // Reset when frustration drops
      if (timerRef.current) clearTimeout(timerRef.current);
      firedRef.current = false;
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [frustration, threshold, holdMs, onTrigger]);

  /** Call this after the user dismisses the modal so it can re-fire later. */
  const reset = () => {
    firedRef.current = false;
  };

  return { reset };
}
