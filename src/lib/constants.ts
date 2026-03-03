// ─── Design Tokens ───────────────────────────────────────
// Strict high-contrast modern palette
export const C = {
  black:  "#0A0A0A",    // Classic Black
  pitch:  "#4A4839",    // Golden Pitch
  orange: "#FF4D00",    // Power Orange
  offWhite: "#F4F0E6",  // Off White

  // Derived / accent shades used across cards
  orangeLight: "#FF6B2B",
  pitchLight:  "#6B6550",
  glass:       "rgba(244, 240, 230, 0.35)",
  glassBorder: "rgba(255,255,255,0.18)",
} as const;

export type ColorKey = keyof typeof C;
