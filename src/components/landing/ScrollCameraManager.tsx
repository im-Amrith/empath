"use client";

import { useFrame } from "@react-three/fiber";
import { useScroll } from "@react-three/drei";
import * as THREE from "three";

/* ── Zoom-in phase (0 → 28 %) ─────────────────────────── */
const CAM_Z_START = 5.5;
const CAM_Z_CLOSE = 1.2;
const ZOOM_IN_END = 0.28;

/* ── Pull-back phase (28 → 50 %) ──────────────────────── */
const CAM_Z_MID = 4.2; // far enough to reveal floating cards
const PULLBACK_END = 0.50;

/* ── Portal approach (70 → 92 %) ────────────────────── */
const CAM_Z_PORTAL = 3.0;
const PORTAL_CAM_START = 0.70;
const PORTAL_CAM_END = 0.92;

/**
 * Drives the camera's Z position through four phases:
 *
 *  0 – 28 %   Zoom INTO the particle cloud     (5.5 → 1.2)
 *  28 – 50 %  Pull BACK to mid-distance          (1.2 → 4.2)
 *  50 – 70 %  Hold at mid-distance               (4.2)
 *  70 – 92 %  Approach portal line                (4.2 → 3.0)
 *  92 – 100 % Hold near portal                    (3.0)
 *
 * Uses MathUtils.damp for spring-like easing.
 */
export default function ScrollCameraManager() {
  const scroll = useScroll();

  useFrame((state, delta) => {
    const offset = scroll.offset;
    let targetZ: number;

    if (offset <= ZOOM_IN_END) {
      // Phase 1 — zoom in
      const t = THREE.MathUtils.clamp(offset / ZOOM_IN_END, 0, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      targetZ = THREE.MathUtils.lerp(CAM_Z_START, CAM_Z_CLOSE, eased);
    } else if (offset <= PULLBACK_END) {
      // Phase 2 — pull back
      const t = THREE.MathUtils.clamp(
        (offset - ZOOM_IN_END) / (PULLBACK_END - ZOOM_IN_END),
        0,
        1
      );
      const eased = 1 - Math.pow(1 - t, 3);
      targetZ = THREE.MathUtils.lerp(CAM_Z_CLOSE, CAM_Z_MID, eased);
    } else if (offset <= PORTAL_CAM_START) {
      // Phase 3 — hold
      targetZ = CAM_Z_MID;
    } else if (offset <= PORTAL_CAM_END) {
      // Phase 4 — approach portal
      const t = THREE.MathUtils.clamp(
        (offset - PORTAL_CAM_START) / (PORTAL_CAM_END - PORTAL_CAM_START),
        0,
        1,
      );
      const eased = 1 - Math.pow(1 - t, 3);
      targetZ = THREE.MathUtils.lerp(CAM_Z_MID, CAM_Z_PORTAL, eased);
    } else {
      // Phase 5 — hold near portal
      targetZ = CAM_Z_PORTAL;
    }

    state.camera.position.z = THREE.MathUtils.damp(
      state.camera.position.z,
      targetZ,
      4,
      delta
    );
    state.camera.updateProjectionMatrix();
  });

  return null;
}
