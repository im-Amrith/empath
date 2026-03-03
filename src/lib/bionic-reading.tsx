import React from "react";

/**
 * Bionic Reading helper — bolds the first half of every word
 * so the eye anchors on the fixation point, aiding ADHD-friendly
 * reading flow.
 *
 * Returns an array of React elements suitable for inline rendering.
 */
export function toBionicReading(text: string): React.ReactNode[] {
  return text.split(/(\s+)/).map((token, i) => {
    // Preserve whitespace tokens as-is
    if (/^\s+$/.test(token)) return token;

    const mid = Math.ceil(token.length / 2);
    const bold = token.slice(0, mid);
    const rest = token.slice(mid);

    return (
      <span key={i}>
        <strong style={{ fontWeight: 800 }}>{bold}</strong>
        <span style={{ fontWeight: 400, opacity: 0.72 }}>{rest}</span>
      </span>
    );
  });
}
