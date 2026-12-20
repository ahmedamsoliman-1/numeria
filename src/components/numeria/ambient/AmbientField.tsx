"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* Shared uniforms                                                     */
/* ------------------------------------------------------------------ */

interface FieldProps {
  /** Primary glow color, from the energy palette. */
  glow: string;
  /** Secondary accent color. */
  accent: string;
  /** 0 (calm) – 100+ (cosmic). Drives density and speed. */
  intensity: number;
  quality: number;
}

function useCount(quality: number, base: number) {
  return Math.max(24, Math.round(base * quality));
}

/* ------------------------------------------------------------------ */
/* Dust: instanced drifting particles                                  */
/* ------------------------------------------------------------------ */

function Dust({ glow, accent, intensity, quality }: FieldProps) {
  const count = useCount(quality, 420);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const speed = 0.12 + intensity * 0.004;

  const seeds = useMemo(() => {
    const array = new Float32Array(count * 4);
    for (let i = 0; i < count; i += 1) {
      array[i * 4 + 0] = (Math.random() - 0.5) * 18; // x
      array[i * 4 + 1] = (Math.random() - 0.5) * 10; // y
      array[i * 4 + 2] = (Math.random() - 0.5) * 9; // z
      array[i * 4 + 3] = 0.3 + Math.random() * 0.9; // scale
    }
    return array;
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const node = mesh.current;
    if (!node) return;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < count; i += 1) {
      const x = seeds[i * 4 + 0];
      const y = seeds[i * 4 + 1];
      const z = seeds[i * 4 + 2];
      const scale = seeds[i * 4 + 3];
      dummy.position.set(
        x + Math.sin(t * speed * 0.8 + z) * 0.6,
        y + Math.cos(t * speed * 0.6 + x * 0.4) * 0.5 + ((t * speed) % 12) - 6,
        z,
      );
      const s = scale * 0.045;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      node.setMatrixAt(i, dummy.matrix);
    }
    node.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color={glow} transparent opacity={0.5} />
    </instancedMesh>
  );
}

/* ------------------------------------------------------------------ */
/* Polyhedra: slowly rotating wireframe solids with parallax           */
/* ------------------------------------------------------------------ */

function Polyhedra({ glow, accent, intensity, quality }: FieldProps) {
  const group = useRef<THREE.Group>(null);
  const { pointer } = useThree();
  const count = Math.max(2, Math.round(3 * quality));

  useFrame((state) => {
    const node = group.current;
    if (!node) return;
    const t = state.clock.elapsedTime;
    node.rotation.y = t * (0.02 + intensity * 0.0006);
    node.rotation.x = Math.sin(t * 0.1) * 0.12;
    node.position.x += (pointer.x * 1.2 - node.position.x) * 0.03;
    node.position.y += (pointer.y * 0.8 - node.position.y) * 0.03;
  });

  const shapes = useMemo(() => {
    const list: Array<{ position: [number, number, number]; kind: "ico" | "oct" | "tetra"; scale: number }> = [
      { position: [-5.5, 1.8, -3], kind: "ico", scale: 1.9 },
      { position: [5.8, -1.6, -4], kind: "oct", scale: 1.6 },
      { position: [0.5, 3.2, -6], kind: "tetra", scale: 1.3 },
      { position: [-3, -3.4, -5], kind: "oct", scale: 1.1 },
      { position: [4.2, 3.6, -7], kind: "ico", scale: 1.2 },
    ];
    return list.slice(0, count);
  }, [count]);

  return (
    <group ref={group}>
      {shapes.map((shape, index) => (
        <mesh key={index} position={shape.position} scale={shape.scale}>
          {shape.kind === "ico" ? (
            <icosahedronGeometry args={[1, 0]} />
          ) : shape.kind === "oct" ? (
            <octahedronGeometry args={[1, 0]} />
          ) : (
            <tetrahedronGeometry args={[1, 0]} />
          )}
          <meshBasicMaterial
            color={index % 2 === 0 ? glow : accent}
            wireframe
            transparent
            opacity={0.28}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* AmbientField: canvas wrapper with WebGL detection                   */
/* ------------------------------------------------------------------ */

export interface AmbientFieldProps {
  glow: string;
  accent: string;
  intensity: number;
}

let webglSupported: boolean | null = null;

function hasWebGL(): boolean {
  if (webglSupported !== null) return webglSupported;
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    webglSupported = Boolean(
      canvas.getContext("webgl2") ?? canvas.getContext("webgl"),
    );
  } catch {
    webglSupported = false;
  }
  return webglSupported;
}

/**
 * The living backdrop: instanced dust and wireframe polyhedra whose
 * palette follows the number's energy band. Renders nothing when
 * WebGL is unavailable — the CSS aurora underneath stays visible.
 */
export default function AmbientField({ glow, accent, intensity }: AmbientFieldProps) {
  if (!hasWebGL()) return null;

  const quality =
    typeof window !== "undefined" && window.innerWidth < 768 ? 0.45 : 1;

  return (
    <Canvas
      className="pointer-events-none"
      camera={{ position: [0, 0, 9], fov: 55 }}
      dpr={[1, 1.75]}
      gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
      style={{ position: "absolute", inset: 0 }}
    >
      <Dust glow={glow} accent={accent} intensity={intensity} quality={quality} />
      <Polyhedra glow={glow} accent={accent} intensity={intensity} quality={quality} />
    </Canvas>
  );
}
