"use client";

import { useRef, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Points, PointMaterial, useScroll } from "@react-three/drei";
import * as THREE from "three";

const PARTICLE_COUNT = 5_000;
const SPHERE_RADIUS = 2.4;

/* ── Cheap hash / noise helpers ── */
function hash(n: number) {
  const x = Math.sin(n) * 43758.5453;
  return x - Math.floor(x);
}
function noise3(x: number, y: number, z: number) {
  const n = x * 157.0 + y * 113.0 + z * 271.0;
  return hash(n) * 2.0 - 1.0;
}

/* ── Grid-target positions for the "organised" formation ── */
function buildGridTargets(count: number): Float32Array {
  const out = new Float32Array(count * 3);
  // Structured sphere (clean Fibonacci — no radius noise)
  for (let i = 0; i < count; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = SPHERE_RADIUS * 1.15; // slightly larger, perfectly uniform
    out[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    out[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    out[i * 3 + 2] = r * Math.cos(phi);
  }
  return out;
}

/* ── Portal-target positions: tight horizontal line at y ≈ 0 ── */
function buildPortalTargets(count: number): Float32Array {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    out[i * 3]     = ((i / count) * 2 - 1) * 4.0;
    out[i * 3 + 1] = (hash(i * 31 + 7) - 0.5) * 0.012;
    out[i * 3 + 2] = (hash(i * 47 + 13) - 0.5) * 0.012;
  }
  return out;
}

/**
 * 5 000-particle cloud with four scroll-driven phases:
 *
 *  Phase 1 — Idle sphere    (0.00 → 0.08)
 *  Phase 2 — Explosion      (0.08 → 0.30)  Orange chaos
 *  Phase 3 — Reorganise     (0.30 → 0.58)  Grid formation, colour returns
 *  Phase 4 — Portal         (0.66 → 0.90)  Converge to glowing line
 */
export default function NeuralCloud() {
  const pointsRef = useRef<THREE.Points>(null!);
  const { pointer } = useThree();
  const scroll = useScroll();

  /* ── Static geometry ── */
  const { basePositions, seeds, baseColors, gridTargets, portalTargets } = useMemo(() => {
    const base = new Float32Array(PARTICLE_COUNT * 3);
    const sd = new Float32Array(PARTICLE_COUNT * 3);
    const col = new Float32Array(PARTICLE_COUNT * 3);

    const offWhite = new THREE.Color("#F4F0E6");
    const goldenPitch = new THREE.Color("#4A4839");

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / PARTICLE_COUNT);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = SPHERE_RADIUS * (0.85 + Math.random() * 0.3);

      base[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      base[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      base[i * 3 + 2] = r * Math.cos(phi);

      const sx = Math.random() * 2 - 1;
      const sy = Math.random() * 2 - 1;
      const sz = Math.random() * 2 - 1;
      const len = Math.sqrt(sx * sx + sy * sy + sz * sz) || 1;
      sd[i * 3] = sx / len;
      sd[i * 3 + 1] = sy / len;
      sd[i * 3 + 2] = sz / len;

      const c = Math.random() > 0.35 ? offWhite : goldenPitch;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    return {
      basePositions: base,
      seeds: sd,
      baseColors: col,
      gridTargets: buildGridTargets(PARTICLE_COUNT),
      portalTargets: buildPortalTargets(PARTICLE_COUNT),
    };
  }, []);

  const livePositions = useMemo(() => new Float32Array(basePositions), [basePositions]);
  const liveColors = useMemo(() => new Float32Array(baseColors), [baseColors]);

  const powerOrange = useMemo(() => new THREE.Color("#FF4D00"), []);
  const portalGold = useMemo(() => new THREE.Color("#C4B777"), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);
  const matRef = useRef<THREE.PointsMaterial>(null!);

  /* ── Per-frame ── */
  useFrame((state, delta) => {
    if (!pointsRef.current) return;

    const offset = scroll.offset;
    const clock = state.clock.elapsedTime;

    /* --- Phase 2: Explosion (0.08 → 0.30) --- */
    const explosionRaw = THREE.MathUtils.clamp((offset - 0.08) / (0.30 - 0.08), 0, 1);
    const explosion =
      explosionRaw < 0.5
        ? 4 * explosionRaw ** 3
        : 1 - Math.pow(-2 * explosionRaw + 2, 3) / 2;

    /* --- Phase 3: Organise (0.30 → 0.58) --- */
    const organiseRaw = THREE.MathUtils.clamp((offset - 0.30) / (0.58 - 0.30), 0, 1);
    const organise =
      organiseRaw < 0.5
        ? 4 * organiseRaw ** 3
        : 1 - Math.pow(-2 * organiseRaw + 2, 3) / 2;

    /* --- Phase 4: Portal line (0.66 → 0.90) --- */
    const portalRaw = THREE.MathUtils.clamp((offset - 0.66) / (0.90 - 0.66), 0, 1);
    const portal =
      portalRaw < 0.5
        ? 4 * portalRaw ** 3
        : 1 - Math.pow(-2 * portalRaw + 2, 3) / 2;

    /* --- Rotation --- */
    const rotSpeed = 0.06 * (1 - explosion * 0.7) * (0.3 + organise * 0.7) * (1 - portal);
    pointsRef.current.rotation.y += delta * rotSpeed;

    // Mouse parallax: fades during explosion, returns during organise
    const parallaxFade = (1 - explosion) + organise * 0.6;
    const txr = pointer.y * 0.25 * Math.min(parallaxFade, 1);
    const tzr = -pointer.x * 0.2 * Math.min(parallaxFade, 1);
    pointsRef.current.rotation.x = THREE.MathUtils.lerp(pointsRef.current.rotation.x, txr, 0.04);
    pointsRef.current.rotation.z = THREE.MathUtils.lerp(pointsRef.current.rotation.z, tzr, 0.04);

    /* --- Update particles --- */
    const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const colAttr = pointsRef.current.geometry.attributes.color as THREE.BufferAttribute;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;

      const bx = basePositions[i3];
      const by = basePositions[i3 + 1];
      const bz = basePositions[i3 + 2];

      // Explosion offset
      const expStr = explosion * (3.5 + hash(i * 7) * 4.0);
      const vibAmp = explosion * 0.35 * (1 - organise); // vibration fades with organise
      const vibX = noise3(bx + clock * 8, by, bz) * vibAmp;
      const vibY = noise3(bx, by + clock * 8, bz) * vibAmp;
      const vibZ = noise3(bx, by, bz + clock * 8) * vibAmp;

      // Exploded position
      const ex = bx + seeds[i3] * expStr + vibX;
      const ey = by + seeds[i3 + 1] * expStr + vibY;
      const ez = bz + seeds[i3 + 2] * expStr + vibZ;

      // Grid target (organised formation)
      const gx = gridTargets[i3];
      const gy = gridTargets[i3 + 1];
      const gz = gridTargets[i3 + 2];

      // Phase 3: lerp exploded → grid
      let fx = ex + (gx - ex) * organise;
      let fy = ey + (gy - ey) * organise;
      let fz = ez + (gz - ez) * organise;

      // Phase 4: lerp grid → portal line
      const px = portalTargets[i3];
      const py = portalTargets[i3 + 1];
      const pz = portalTargets[i3 + 2];
      fx += (px - fx) * portal;
      fy += (py - fy) * portal;
      fz += (pz - fz) * portal;

      livePositions[i3]     = fx;
      livePositions[i3 + 1] = fy;
      livePositions[i3 + 2] = fz;

      // Colour: base → orange (explosion) → base (organise) → portal glow
      const effectiveOrange = explosion * (1 - organise);
      tmpColor.setRGB(baseColors[i3], baseColors[i3 + 1], baseColors[i3 + 2]);
      tmpColor.lerp(powerOrange, effectiveOrange);
      tmpColor.lerp(i % 4 === 0 ? portalGold : powerOrange, portal);

      liveColors[i3] = tmpColor.r;
      liveColors[i3 + 1] = tmpColor.g;
      liveColors[i3 + 2] = tmpColor.b;
    }

    (posAttr.array as Float32Array).set(livePositions);
    posAttr.needsUpdate = true;
    (colAttr.array as Float32Array).set(liveColors);
    colAttr.needsUpdate = true;

    /* Portal glow: grow + brighten particles as line forms */
    if (matRef.current) {
      matRef.current.size = THREE.MathUtils.lerp(0.028, 0.055, portal);
      matRef.current.opacity = THREE.MathUtils.lerp(0.9, 1.0, portal);
    }
  });

  return (
    <Points ref={pointsRef} positions={livePositions} colors={liveColors} stride={3}>
      <PointMaterial
        ref={matRef}
        vertexColors
        transparent
        size={0.028}
        sizeAttenuation
        depthWrite={false}
        opacity={0.9}
        toneMapped={false}
      />
    </Points>
  );
}
