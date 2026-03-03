"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence, useSpring } from "framer-motion";
import { Camera, CameraOff, Eye, EyeOff } from "lucide-react";
import { C } from "@/lib/constants";
import { useEngagementStore } from "@/store/useEngagementStore";
import { SIDEBAR_EXPANDED, SIDEBAR_COLLAPSED } from "@/components/layout/Sidebar";

// ─── Types ──────────────────────────────────────────────
interface MetricBar {
  label: string;
  value: number;        // 0–100
  color: string;
}

// ─── Helpers ────────────────────────────────────────────
const clamp = (v: number, min = 0, max = 100) => Math.max(min, Math.min(max, v));

/**
 * Map head-pose yaw/pitch deviation to a Focus score.
 * Lower deviation ⇒ higher focus.
 */
function headPoseToFocus(yaw: number, pitch: number): number {
  const deviation = Math.sqrt(yaw * yaw + pitch * pitch);
  // deviation of 0 → 100; deviation ≥ 30° → 0
  return clamp(100 - (deviation / 30) * 100);
}

/**
 * Map browDown blendshapes (0–1 each) to Frustration 0–100.
 */
function browToFrustration(left: number, right: number): number {
  const avg = (left + right) / 2;
  return clamp(avg * 200); // 0.5 → 100
}

/**
 * Map mouth smile blendshapes (0–1 each) to Joy 0–100.
 */
function smileToJoy(left: number, right: number): number {
  const avg = (left + right) / 2;
  return clamp(avg * 160); // ~0.63 → 100
}

// ─── Component ──────────────────────────────────────────
export default function EmotionTracker() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const faceLandmarkerRef = useRef<any>(null); // FaceLandmarker instance

  const [active, setActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [minimised, setMinimised] = useState(false);
  const [metrics, setMetrics] = useState<MetricBar[]>([
    { label: "Focus", value: 0, color: C.black },
    { label: "Joy", value: 0, color: C.orange },
    { label: "Frustration", value: 0, color: C.pitch },
  ]);

  const { setFocus, setJoy, setFrustration } = useEngagementStore();
  const sidebarCollapsed = useEngagementStore((s) => s.sidebarCollapsed);
  const tunnelVision = useEngagementStore((s) => s.tunnelVision);
  const sidebarLeft = tunnelVision ? 24 : (sidebarCollapsed ? SIDEBAR_COLLAPSED : SIDEBAR_EXPANDED) + 16;

  // Smoothed values pushed to global store (throttled)
  const smoothRef = useRef({ focus: 50, joy: 50, frustration: 30 });
  const lastPushRef = useRef(0);

  /* ── Initialise MediaPipe + webcam ────────────────────── */
  const start = useCallback(async () => {
    if (active || loading) return;
    setLoading(true);

    try {
      // Dynamic import so the WASM stays out of SSR bundle
      const vision = await import("@mediapipe/tasks-vision");
      const { FaceLandmarker, FilesetResolver } = vision;

      const filesetResolver = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
      );

      const landmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        numFaces: 1,
        outputFaceBlendshapes: true,
        outputFacialTransformationMatrixes: true,
      });

      faceLandmarkerRef.current = landmarker;

      // Request webcam
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: "user" },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setActive(true);
      setLoading(false);
      requestDetection();
    } catch (err) {
      console.error("[EmotionTracker] init failed:", err);
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, loading]);

  /* ── Detection loop ───────────────────────────────────── */
  const requestDetection = useCallback(() => {
    const detect = () => {
      const video = videoRef.current;
      const landmarker = faceLandmarkerRef.current;
      if (!video || !landmarker || video.readyState < 2) {
        animFrameRef.current = requestAnimationFrame(detect);
        return;
      }

      const now = performance.now();
      const result = landmarker.detectForVideo(video, now);

      // ── Extract blendshapes ──
      if (result.faceBlendshapes && result.faceBlendshapes.length > 0) {
        const shapes = result.faceBlendshapes[0].categories as Array<{
          categoryName: string;
          score: number;
        }>;
        const get = (name: string) =>
          shapes.find((s) => s.categoryName === name)?.score ?? 0;

        const browL = get("browDownLeft");
        const browR = get("browDownRight");
        const smileL = get("mouthSmileLeft");
        const smileR = get("mouthSmileRight");

        // Head pose from transformation matrix (simplified: use browInner + eyeSquint as proxy for attention)
        const eyeSquintL = get("eyeSquintLeft");
        const eyeSquintR = get("eyeSquintRight");
        const headForward = get("browInnerUp");

        // Compute raw metrics
        let rawFocus: number;
        if (result.facialTransformationMatrixes && result.facialTransformationMatrixes.length > 0) {
          const mat = result.facialTransformationMatrixes[0].data as Float32Array;
          // Extract approximate yaw / pitch from 4×4 rotation matrix
          const yawRad = Math.asin(-mat[8]);
          const pitchRad = Math.atan2(mat[9], mat[10]);
          rawFocus = headPoseToFocus(
            (yawRad * 180) / Math.PI,
            (pitchRad * 180) / Math.PI
          );
        } else {
          // Fallback: use eye-related blendshapes
          const openness = 1 - (eyeSquintL + eyeSquintR) / 2;
          rawFocus = clamp(openness * 100 + headForward * 40);
        }

        const rawFrustration = browToFrustration(browL, browR);
        const rawJoy = smileToJoy(smileL, smileR);

        // Exponential smoothing (α = 0.15)
        const a = 0.15;
        const s = smoothRef.current;
        s.focus = s.focus + a * (rawFocus - s.focus);
        s.joy = s.joy + a * (rawJoy - s.joy);
        s.frustration = s.frustration + a * (rawFrustration - s.frustration);

        setMetrics([
          { label: "Focus", value: Math.round(s.focus), color: C.black },
          { label: "Joy", value: Math.round(s.joy), color: C.orange },
          { label: "Frustration", value: Math.round(s.frustration), color: C.pitch },
        ]);

        // Push to global store at ~4 Hz
        if (now - lastPushRef.current > 250) {
          lastPushRef.current = now;
          setFocus(Math.round(s.focus));
          setJoy(Math.round(s.joy));
          setFrustration(Math.round(s.frustration));
        }
      }

      animFrameRef.current = requestAnimationFrame(detect);
    };

    animFrameRef.current = requestAnimationFrame(detect);
  }, [setFocus, setJoy, setFrustration]);

  /* ── Stop & cleanup ──────────────────────────────────── */
  const stop = useCallback(() => {
    cancelAnimationFrame(animFrameRef.current);
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    if (faceLandmarkerRef.current) {
      faceLandmarkerRef.current.close();
      faceLandmarkerRef.current = null;
    }
    setActive(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => () => stop(), [stop]);

  /* ── Render ──────────────────────────────────────────── */
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1, left: sidebarLeft }}
      exit={{ opacity: 0, y: 30, scale: 0.92 }}
      transition={{ type: "spring" as const, stiffness: 260, damping: 22 }}
      style={{
        position: "fixed",
        bottom: 24,
        left: sidebarLeft,
        zIndex: 900,
        width: minimised ? 52 : 240,
        borderRadius: 18,
        background: "rgba(244, 240, 230, 0.25)",
        backdropFilter: "blur(32px)",
        WebkitBackdropFilter: "blur(32px)",
        border: `1px solid ${C.glassBorder}`,
        boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
        overflow: "hidden",
        transition: "width 0.35s cubic-bezier(.4,0,.2,1)",
      }}
    >
      {/* ── Header bar ───────────────────────────────────── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: minimised ? "center" : "space-between",
          padding: minimised ? "10px 0" : "10px 14px",
          borderBottom: minimised ? "none" : `1px solid ${C.glassBorder}`,
        }}
      >
        {!minimised && (
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: C.black,
            }}
          >
            Emotion AI
          </span>
        )}

        <div style={{ display: "flex", gap: 6 }}>
          <IconBtn
            onClick={() => setMinimised(!minimised)}
            title={minimised ? "Expand" : "Minimise"}
          >
            {minimised ? <Eye size={14} /> : <EyeOff size={14} />}
          </IconBtn>
          {!minimised && (
            <IconBtn
              onClick={active ? stop : start}
              title={active ? "Stop tracking" : "Start tracking"}
            >
              {loading ? (
                <Spinner />
              ) : active ? (
                <CameraOff size={14} />
              ) : (
                <Camera size={14} />
              )}
            </IconBtn>
          )}
        </div>
      </div>

      {/* ── Body (hidden when minimised) ─────────────────── */}
      <AnimatePresence>
        {!minimised && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{ overflow: "hidden" }}
          >
            {/* Webcam preview – heavily blurred for privacy */}
            <div
              style={{
                position: "relative",
                width: "100%",
                height: 90,
                overflow: "hidden",
                background: C.black,
              }}
            >
              <video
                ref={videoRef}
                playsInline
                muted
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  filter: "blur(18px) brightness(0.7)",
                  transform: "scaleX(-1)",
                }}
              />
              <canvas ref={canvasRef} style={{ display: "none" }} />

              {!active && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: C.offWhite,
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: "0.05em",
                  }}
                >
                  {loading ? "Initialising model…" : "Camera off"}
                </div>
              )}

              {/* Live indicator dot */}
              {active && (
                <motion.div
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ repeat: Infinity, duration: 1.4 }}
                  style={{
                    position: "absolute",
                    top: 8,
                    right: 8,
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: "#FF3B30",
                    boxShadow: "0 0 6px #FF3B30",
                  }}
                />
              )}
            </div>

            {/* Metric bars */}
            <div style={{ padding: "10px 14px 14px" }}>
              {metrics.map((m) => (
                <MetricRow key={m.label} {...m} active={active} />
              ))}
              {!active && (
                <p
                  style={{
                    fontSize: 10,
                    opacity: 0.5,
                    textAlign: "center",
                    margin: "8px 0 0",
                    color: C.black,
                  }}
                >
                  Click 📷 to start tracking
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Sub-components ─────────────────────────────────────
function MetricRow({
  label,
  value,
  color,
  active,
}: MetricBar & { active: boolean }) {
  const width = useSpring(0, { stiffness: 120, damping: 18 });

  useEffect(() => {
    width.set(active ? value : 0);
  }, [active, value, width]);

  return (
    <div style={{ marginBottom: 8 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 10,
          fontWeight: 700,
          color: C.black,
          marginBottom: 3,
        }}
      >
        <span>{label}</span>
        <span style={{ fontVariantNumeric: "tabular-nums" }}>{value}%</span>
      </div>
      <div
        style={{
          height: 6,
          borderRadius: 3,
          background: "rgba(10,10,10,0.08)",
          overflow: "hidden",
        }}
      >
        <motion.div
          style={{
            height: "100%",
            borderRadius: 3,
            background: color,
            width: width as unknown as string, // motion value
          }}
          // Map the spring value (0-100) to percentage width
          animate={{ width: `${active ? value : 0}%` }}
          transition={{ type: "spring" as const, stiffness: 120, damping: 18 }}
        />
      </div>
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  title,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.15 }}
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      title={title}
      style={{
        background: "rgba(10,10,10,0.06)",
        border: "none",
        borderRadius: 8,
        width: 28,
        height: 28,
        display: "grid",
        placeItems: "center",
        cursor: "pointer",
        color: C.black,
      }}
    />
  );
}

function Spinner() {
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 0.8, ease: "linear" as const }}
      style={{
        width: 14,
        height: 14,
        border: `2px solid ${C.glassBorder}`,
        borderTopColor: C.orange,
        borderRadius: "50%",
      }}
    />
  );
}
