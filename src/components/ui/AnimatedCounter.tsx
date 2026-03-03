"use client";

import { useEffect, useState } from "react";
import { useMotionValue, useSpring } from "framer-motion";

interface AnimatedCounterProps {
  value: number;
  /** Spring stiffness — higher = faster snap (default 120) */
  stiffness?: number;
  /** Spring damping — higher = less bounce (default 28) */
  damping?: number;
  /** Optional suffix rendered after the number, e.g. "%" */
  suffix?: string;
  /** Style applied to the wrapping <span> */
  style?: React.CSSProperties;
}

/**
 * Smoothly animates between numeric values using a spring-based
 * motion value that counts up / down rather than snapping.
 */
export default function AnimatedCounter({
  value,
  stiffness = 120,
  damping = 28,
  suffix = "",
  style,
}: AnimatedCounterProps) {
  const motionValue = useMotionValue(value);
  const spring = useSpring(motionValue, { stiffness, damping });
  const [display, setDisplay] = useState(value);

  // Drive the spring whenever the target value changes
  useEffect(() => {
    motionValue.set(value);
  }, [value, motionValue]);

  // Subscribe to the spring and round the output
  useEffect(() => {
    const unsub = spring.on("change", (v) => setDisplay(Math.round(v)));
    return unsub;
  }, [spring]);

  return <span style={style}>{display}{suffix}</span>;
}
