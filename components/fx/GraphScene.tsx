"use client";
// Breadth first search over a real graph in 3D, moved by `progress` (0 to 1). Draws only when something changed.
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { GraphWalk } from "@/lib/graphWalk";
import { readTokens, type Tier } from "./live";

export type Progress = { value: number; poke?: () => void };

function Env() {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl), room = new RoomEnvironment(), env = pmrem.fromScene(room, 0.04);
    scene.environment = env.texture; invalidate();
    return () => { scene.environment = null; env.dispose(); room.dispose(); pmrem.dispose(); };
  }, [gl, scene, invalidate]);
  return null;
}

function Walk({ g, progress }: { g: GraphWalk; progress: RefObject<Progress> }) {
  const group = useRef<THREE.Group>(null), balls = useRef<THREE.InstancedMesh>(null), rods = useRef<THREE.InstancedMesh>(null);
  const shown = useRef(-1);
  const { invalidate, viewport } = useThree();
  const rank = useMemo(() => { const r: number[] = []; g.order.forEach((v, i) => { r[v] = i; }); return r; }, [g]);
  const colors = useMemo(() => { const t = readTokens("accent", "muted"); return { on: new THREE.Color(t.accent), off: new THREE.Color(t.muted) }; }, []);

  useLayoutEffect(() => {
    const p = progress.current;
    p.poke = invalidate;
    // a rod is a unit cylinder turned to lie between its two nodes
    const m = new THREE.Matrix4(), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    g.edges.forEach(([i, j], k) => {
      a.set(...g.points[i]); b.set(...g.points[j]);
      const d = b.clone().sub(a), len = d.length();
      m.compose(a.add(b).multiplyScalar(0.5), q.setFromUnitVectors(up, d.normalize()), new THREE.Vector3(1, len, 1));
      rods.current!.setMatrixAt(k, m);
    });
    rods.current!.instanceMatrix.needsUpdate = true;
    shown.current = -1;
    return () => { p.poke = undefined; };
  }, [g, progress, invalidate]);

  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), c: new THREE.Color() }), []);
  useFrame(() => {
    const goal = progress.current.value;
    const p = shown.current < 0 ? goal : shown.current + (goal - shown.current) * 0.14;   // ease towards the scroll position
    shown.current = Math.abs(goal - p) < 0.0005 ? goal : p;
    const front = shown.current * g.points.length;
    const heat = (v: number) => THREE.MathUtils.clamp(front - rank[v], 0, 1);
    g.points.forEach((pt, v) => {
      const h = heat(v), s = 0.13 + 0.05 * h + 0.09 * Math.sin(Math.PI * h);
      balls.current!.setMatrixAt(v, tmp.m.makeScale(s, s, s).setPosition(...pt));
      balls.current!.setColorAt(v, tmp.c.lerpColors(colors.off, colors.on, h));
    });
    g.edges.forEach(([i, j], k) => {
      const h = g.parent[i] === j ? heat(i) : g.parent[j] === i ? heat(j) : 0;   // only the edges the search used light up
      rods.current!.setColorAt(k, tmp.c.lerpColors(colors.off, colors.on, h));
    });
    balls.current!.instanceMatrix.needsUpdate = balls.current!.instanceColor!.needsUpdate = rods.current!.instanceColor!.needsUpdate = true;
    group.current!.rotation.set(0.12, -0.45 + shown.current * 0.9, 0);
    if (shown.current !== goal) invalidate();
  });

  return (
    <group ref={group} scale={Math.min(1, viewport.width / 6.6, viewport.height / 5.8)}>
      <instancedMesh ref={balls} args={[undefined, undefined, g.points.length]} frustumCulled={false}>
        <sphereGeometry args={[1, 28, 20]} /><meshStandardMaterial metalness={0.9} roughness={0.2} />
      </instancedMesh>
      <instancedMesh ref={rods} args={[undefined, undefined, g.edges.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.016, 0.016, 1, 6]} /><meshStandardMaterial metalness={0.5} roughness={0.5} />
      </instancedMesh>
    </group>
  );
}

export default function GraphScene({ g, progress, tier }: { g: GraphWalk; progress: RefObject<Progress>; tier: Tier }) {
  return (
    <Canvas frameloop="demand" dpr={tier === "lite" ? 1 : [1, 2]} camera={{ position: [0, 0, 8.4], fov: 40 }} gl={{ antialias: true, alpha: true }} style={{ pointerEvents: "none" }}>
      <Env /><directionalLight position={[3, 5, 4]} intensity={1.6} /><Walk g={g} progress={progress} />
    </Canvas>
  );
}
