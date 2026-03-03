"use client";

import { useRef, useEffect, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import * as THREE from "three";
import {
  NODES,
  LINKS,
  type KNode,
} from "@/lib/knowledge-graph-data";
import { C } from "@/lib/constants";

// ── Dynamic-import ForceGraph3D (canvas-based, no SSR) ──
const ForceGraph3D = dynamic(() => import("react-force-graph-3d"), {
  ssr: false,
});

// ─── Colour helpers ─────────────────────────────────────
const STATUS_COLOR: Record<KNode["status"], string> = {
  mastered: C.offWhite,
  "in-progress": C.pitch,
  struggling: C.orange,
};

const LINK_COLOR = "rgba(244, 240, 230, 0.08)";
const LINK_PARTICLE_COLOR = C.orange;

// ─── Component ──────────────────────────────────────────
interface Props {
  width: number;
  height: number;
  onNodeClick: (node: KNode) => void;
}

export default function KnowledgeGraph({ width, height, onNodeClick }: Props) {
  const fgRef = useRef<any>(null);

  // Graph data (memoised so the sim doesn't re-init on re-render)
  const data = useMemo(
    () => ({
      nodes: NODES.map((n) => ({ ...n })),
      links: LINKS.map((l) => ({ ...l })),
    }),
    [],
  );

  // Zoom-to-fit on mount
  useEffect(() => {
    const fg = fgRef.current;
    if (!fg) return;
    const t = setTimeout(() => fg.zoomToFit(600, 80), 500);
    return () => clearTimeout(t);
  }, []);

  // Custom Three.js node objects
  const nodeThreeObject = useCallback((node: any) => {
    const n = node as KNode & { x?: number; y?: number; z?: number };
    const status = n.status;
    const color = STATUS_COLOR[status];
    const radius = status === "mastered" ? 6 : status === "in-progress" ? 4.5 : 3.5;

    const group = new THREE.Group();

    // Core sphere
    const geometry = new THREE.SphereGeometry(radius, 32, 32);
    const material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(color),
      emissive: new THREE.Color(color),
      emissiveIntensity: status === "struggling" ? 0.6 : 0.2,
      roughness: 0.35,
      metalness: 0.1,
      transparent: true,
      opacity: 0.92,
    });
    const sphere = new THREE.Mesh(geometry, material);
    group.add(sphere);

    // Outer glow ring for struggling nodes (pulsing handled in onEngineTick)
    if (status === "struggling") {
      const ringGeo = new THREE.RingGeometry(radius + 1.5, radius + 2.8, 48);
      const ringMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(C.orange),
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.name = "pulse-ring";
      group.add(ring);
    }

    // Text label (sprite)
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    const fontSize = 42;
    canvas.width = 512;
    canvas.height = 80;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = `${fontSize}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = status === "struggling" ? C.orange : C.offWhite;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(n.label, canvas.width / 2, canvas.height / 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    const spriteMat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.scale.set(28, 4.5, 1);
    sprite.position.y = -(radius + 4);
    group.add(sprite);

    return group;
  }, []);

  // Pulse animation for struggling nodes
  const onEngineTick = useCallback(() => {
    const fg = fgRef.current;
    if (!fg) return;
    const t = performance.now() * 0.003;
    const scene: THREE.Scene = fg.scene();
    scene.traverse((obj: THREE.Object3D) => {
      if (obj.name === "pulse-ring") {
        const scale = 1 + Math.sin(t) * 0.18;
        obj.scale.set(scale, scale, scale);
        (obj as THREE.Mesh).material &&
          ((obj as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity !== undefined &&
          (((obj as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity =
            0.2 + Math.abs(Math.sin(t)) * 0.3);
      }
    });
  }, []);

  const handleNodeClick = useCallback(
    (node: any) => {
      const n = node as KNode;
      onNodeClick(n);

      // Camera fly-to
      const fg = fgRef.current;
      if (fg && node.x !== undefined) {
        const distance = 120;
        const distRatio = 1 + distance / Math.hypot(node.x, node.y, node.z || 0);
        fg.cameraPosition(
          {
            x: node.x * distRatio,
            y: node.y * distRatio,
            z: (node.z || 0) * distRatio,
          },
          { x: node.x, y: node.y, z: node.z || 0 },
          800,
        );
      }
    },
    [onNodeClick],
  );

  return (
    <ForceGraph3D
      ref={fgRef}
      graphData={data}
      width={width}
      height={height}
      backgroundColor={C.black}
      showNavInfo={false}
      // Node config
      nodeId="id"
      nodeThreeObject={nodeThreeObject}
      nodeThreeObjectExtend={false}
      nodeVal={(n: any) => (n.status === "mastered" ? 4 : n.status === "in-progress" ? 2.5 : 1.8)}
      // Link config
      linkColor={() => LINK_COLOR}
      linkWidth={0.6}
      linkOpacity={0.25}
      linkDirectionalParticles={2}
      linkDirectionalParticleWidth={1.4}
      linkDirectionalParticleSpeed={0.004}
      linkDirectionalParticleColor={() => LINK_PARTICLE_COLOR}
      // Forces
      d3AlphaDecay={0.02}
      d3VelocityDecay={0.3}
      warmupTicks={80}
      cooldownTicks={100}
      // Interaction
      onNodeClick={handleNodeClick}
      enableNodeDrag
      enableNavigationControls
      onEngineTick={onEngineTick}
    />
  );
}
