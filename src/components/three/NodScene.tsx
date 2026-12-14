"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { NOD, cutGeometry } from "@/lib/nod";
import { rig } from "@/lib/rig";

const UNIT = 0.01; // 240-unit tile -> 2.4 world units

/** Shared, smoothed pointer (-1..1), written once per pointer move */
const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
if (typeof window !== "undefined") {
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true },
  );
}

/** SVG (y down, 0..240) -> centred 3D (y up) */
function p3(x: number, y: number) {
  return new THREE.Vector2(x - 120, 120 - y);
}

/** A stroke segment with optional round ends, as a flat shape */
function segmentShape(
  p: THREE.Vector2,
  q: THREE.Vector2,
  r: number,
  roundP: boolean,
  roundQ: boolean,
) {
  const u = q.clone().sub(p).normalize();
  const n = new THREE.Vector2(-u.y, u.x);
  const a = Math.atan2(u.y, u.x);
  const s = new THREE.Shape();
  const pn = p.clone().addScaledVector(n, r);
  s.moveTo(pn.x, pn.y);
  const qn = q.clone().addScaledVector(n, r);
  s.lineTo(qn.x, qn.y);
  if (roundQ) {
    s.absarc(q.x, q.y, r, a + Math.PI / 2, a - Math.PI / 2, true);
  } else {
    const qm = q.clone().addScaledVector(n, -r);
    s.lineTo(qm.x, qm.y);
  }
  const pm = p.clone().addScaledVector(n, -r);
  s.lineTo(pm.x, pm.y);
  if (roundP) {
    s.absarc(p.x, p.y, r, a - Math.PI / 2, a - (3 * Math.PI) / 2, true);
  } else {
    s.lineTo(pn.x, pn.y);
  }
  return s;
}

/** Rounded square drawn with true arcs (corner radius 22.5%) */
function tileShape(size: number, radius: number) {
  const h = size / 2;
  const s = new THREE.Shape();
  s.moveTo(-h + radius, -h);
  s.lineTo(h - radius, -h);
  s.absarc(h - radius, -h + radius, radius, -Math.PI / 2, 0, false);
  s.lineTo(h, h - radius);
  s.absarc(h - radius, h - radius, radius, 0, Math.PI / 2, false);
  s.lineTo(-h + radius, h);
  s.absarc(-h + radius, h - radius, radius, Math.PI / 2, Math.PI, false);
  s.lineTo(-h, -h + radius);
  s.absarc(-h + radius, -h + radius, radius, Math.PI, (3 * Math.PI) / 2, false);
  return s;
}

const TILE_DEPTH = 36; // ~15% of width
const BEVEL = 9.6; // ~4%
const N_DEPTH = 5;
const N_RAISE = 3.6; // ~1.5%

function useNodGeometry() {
  return useMemo(() => {
    const tileGeo = new THREE.ExtrudeGeometry(tileShape(240 - BEVEL * 2, NOD.radius - BEVEL), {
      depth: TILE_DEPTH - BEVEL * 2,
      bevelEnabled: true,
      bevelThickness: BEVEL,
      bevelSize: BEVEL,
      bevelSegments: 10,
      curveSegments: 48,
    });
    tileGeo.translate(0, 0, -(TILE_DEPTH - BEVEL * 2) / 2);

    const r = NOD.stroke / 2;
    const A = p3(...NOD.A);
    const B = p3(...NOD.B);
    const C = p3(...NOD.C);
    const E = p3(...NOD.E);
    const cut = cutGeometry();
    const centre = p3(cut.x, cut.y);
    const dir = C.clone().sub(B).normalize();
    const P1 = centre.clone().addScaledVector(dir, -cut.width / 2);
    const P2 = centre.clone().addScaledVector(dir, cut.width / 2);

    const shapes = [
      segmentShape(A, B, r, true, true),
      segmentShape(B, P1, r, true, false),
      segmentShape(P2, C, r, false, true),
      segmentShape(C, E, r, true, true),
    ];
    const opts: THREE.ExtrudeGeometryOptions = {
      depth: N_DEPTH,
      bevelEnabled: true,
      bevelThickness: 1.2,
      bevelSize: 1.2,
      bevelSegments: 3,
      curveSegments: 32,
    };
    const nGeo = mergeGeometries(shapes.map((s) => new THREE.ExtrudeGeometry(s, opts)));
    nGeo.translate(0, 0, TILE_DEPTH / 2 - N_DEPTH + N_RAISE);

    return { tileGeo, nGeo, cutCentre: centre, cutAngle: Math.atan2(dir.y, dir.x) };
  }, []);
}

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, "rgba(171,126,229,0.38)");
  grd.addColorStop(0.45, "rgba(171,126,229,0.12)");
  grd.addColorStop(1, "rgba(171,126,229,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function scanTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, "rgba(213,190,242,0)");
  grd.addColorStop(0.9, "rgba(213,190,242,0.12)");
  grd.addColorStop(0.975, "rgba(228,214,247,1)");
  grd.addColorStop(1, "rgba(213,190,242,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  // fade the left and right edges so the light has no hard sides
  g.globalCompositeOperation = "destination-in";
  const side = g.createLinearGradient(0, 0, 256, 0);
  side.addColorStop(0, "rgba(0,0,0,0)");
  side.addColorStop(0.2, "rgba(0,0,0,1)");
  side.addColorStop(0.8, "rgba(0,0,0,1)");
  side.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = side;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function NodTile() {
  const { tileGeo, nGeo, cutCentre, cutAngle } = useNodGeometry();
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const seam = useRef<THREE.MeshBasicMaterial>(null);
  const scanMesh = useRef<THREE.Mesh>(null);
  const scanMat = useRef<THREE.MeshBasicMaterial>(null);
  const glowMat = useRef<THREE.MeshBasicMaterial>(null);
  const tileMat = useRef<THREE.MeshPhysicalMaterial>(null);
  const nMat = useRef<THREE.MeshStandardMaterial>(null);
  const lean = useRef(0);
  const { viewport, camera } = useThree();
  const glowTex = useMemo(() => glowTexture(), []);
  const scanTex = useMemo(() => scanTexture(), []);

  useFrame((_, dt) => {
    const g = group.current;
    const i = inner.current;
    if (!g || !i) return;
    const vp = viewport.getCurrentViewport(camera, [0, 0, 0]);
    const k = 1 - Math.pow(0.0015, dt); // frame-rate independent smoothing
    const p = pointer;
    p.x += (p.tx - p.x) * k;
    p.y += (p.ty - p.y) * k;
    // a small lean into fast scrolling, which settles when the page stops
    rig.vel *= 0.92;
    const targetLean = gsap.utils.clamp(-0.22, 0.22, rig.vel * 0.006);
    lean.current += (targetLean - lean.current) * k;

    const tx = rig.x * vp.width;
    const ty = rig.y * vp.height;
    g.position.x += (tx - g.position.x) * k;
    g.position.y += (ty - g.position.y) * k;
    const s = Math.max(rig.scale * rig.enter, 0.0001) * UNIT * Math.min(1, vp.width / 7.5 + 0.25);
    g.scale.setScalar(g.scale.x + (s - g.scale.x) * k);

    const tilt = 0.14 * rig.tilt; // up to 8 degrees
    i.rotation.x += (rig.rx + p.y * tilt + rig.nod + lean.current - i.rotation.x) * k * 1.6;
    i.rotation.y += (rig.ry - (1 - rig.enter) * 1.1 + p.x * tilt - i.rotation.y) * k;
    i.rotation.z += (rig.rz - lean.current * 0.35 - i.rotation.z) * k;

    const o = rig.opacity;
    g.visible = o > 0.01 && rig.scale * rig.enter > 0.01;
    // only use the transparent pass while fading; solid otherwise (cheaper, no sorting artefacts)
    const fading = o < 0.999;
    if (tileMat.current) {
      tileMat.current.opacity = o;
      tileMat.current.transparent = fading;
    }
    if (nMat.current) {
      nMat.current.opacity = o;
      nMat.current.transparent = fading;
    }
    if (glowMat.current) glowMat.current.opacity = o * (0.7 + rig.glow * 0.6);
    if (seam.current) seam.current.opacity = Math.min(1, rig.glow * 1.6) * o;

    const sm = scanMesh.current;
    if (sm && scanMat.current) {
      const on = rig.scan > 0.001 && rig.scan < 0.999;
      sm.visible = on;
      sm.position.y = 150 - rig.scan * 300;
      scanMat.current.opacity = on ? Math.sin(rig.scan * Math.PI) * o : 0;
    }
  });

  return (
    <group ref={group} scale={0.0001}>
      {/* one Lilac glow behind the object */}
      <mesh position={[0, 0, -120]} scale={[760, 760, 1]}>
        <planeGeometry />
        <meshBasicMaterial
          ref={glowMat}
          map={glowTex}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <group ref={inner}>
        <mesh geometry={tileGeo}>
          <meshPhysicalMaterial
            ref={tileMat}
            color="#AB7EE5"
            roughness={0.45}
            metalness={0}
            clearcoat={0.35}
            clearcoatRoughness={0.35}
            sheen={0.4}
            sheenColor="#D5BEF2"
          />
        </mesh>
        <mesh geometry={nGeo}>
          <meshStandardMaterial ref={nMat} color="#0B0B0F" roughness={0.6} metalness={0} />
        </mesh>
        {/* the seam of light in the cut */}
        <mesh
          position={[cutCentre.x, cutCentre.y, TILE_DEPTH / 2 + 0.6]}
          rotation={[0, 0, cutAngle]}
          scale={[7.5, 34, 1]}
        >
          <planeGeometry />
          <meshBasicMaterial
            ref={seam}
            color="#E4D6F7"
            transparent
            opacity={0.3}
            toneMapped={false}
            depthWrite={false}
          />
        </mesh>
        {/* the scan line: the robot is looking */}
        <mesh ref={scanMesh} position={[0, 150, TILE_DEPTH / 2 + 14]} scale={[290, 70, 1]} visible={false}>
          <planeGeometry />
          <meshBasicMaterial
            ref={scanMat}
            map={scanTex}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

function dotTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.35, "rgba(255,255,255,0.5)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/**
 * Fine dust in depth. It moves with scroll and the pointer only, never on a timer,
 * so nothing loops. Fades with the tile.
 */
function Dust({ count = 420 }: { count?: number }) {
  const points = useRef<THREE.Points>(null);
  const mat = useRef<THREE.PointsMaterial>(null);
  const tex = useMemo(() => dotTexture(), []);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() - 0.5) * 16;
      pos[i * 3 + 1] = (rnd() - 0.5) * 34 - 12;
      pos[i * 3 + 2] = -rnd() * 9 - 0.5;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [count]);

  useFrame((_, dt) => {
    const p = points.current;
    if (!p || !mat.current) return;
    const k = 1 - Math.pow(0.002, dt);
    const doc = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ty = (rig.scrollY / doc) * 26;
    p.position.y += (ty - p.position.y) * k;
    p.position.x += (-pointer.x * 0.35 - p.position.x) * k;
    p.rotation.x += (pointer.y * 0.04 - p.rotation.x) * k;
    mat.current.opacity = 0.55 * rig.opacity * rig.enter;
    p.visible = mat.current.opacity > 0.01;
  });

  return (
    <points ref={points} geometry={geo}>
      <pointsMaterial
        ref={mat}
        map={tex}
        color="#D5BEF2"
        size={0.045}
        sizeAttenuation
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

/**
 * Renders on demand: frames are requested from the GSAP ticker only while the tile is on screen,
 * so the GPU idles through the report, pricing and FAQ.
 */
function Driver() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let tail = 0;
    const tick = () => {
      const visible = rig.opacity * rig.enter * rig.scale > 0.005;
      if (visible) tail = 30; // keep rendering briefly after it hides so fades finish
      if (visible || tail-- > 0) invalidate();
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [invalidate]);
  return null;
}

/**
 * Compile every program up front, hidden objects included, so the tile's first frame
 * on screen does not stall. compileAsync uses parallel shader compilation where the
 * browser has it, keeping the main thread free.
 */
function Warm({ onReady }: { onReady?: () => void }) {
  const { gl, scene, camera, invalidate } = useThree();
  useEffect(() => {
    let alive = true;
    const hidden: THREE.Object3D[] = [];
    scene.traverse((o) => {
      if (!o.visible) {
        hidden.push(o);
        o.visible = true;
      }
    });
    const done = gl.compileAsync(scene, camera);
    hidden.forEach((o) => (o.visible = false));
    done
      .catch(() => {})
      .then(() => {
        if (!alive) return;
        // one off-screen draw with everything shown uploads textures and buffers now,
        // while the canvas is still transparent, instead of on the entrance's first frame
        hidden.forEach((o) => (o.visible = true));
        gl.render(scene, camera);
        hidden.forEach((o) => (o.visible = false));
        invalidate();
        requestAnimationFrame(() => requestAnimationFrame(() => alive && onReady?.()));
      });
    return () => {
      alive = false;
    };
  }, [gl, scene, camera, invalidate, onReady]);
  return null;
}

export default function NodScene({ onReady }: { onReady?: () => void }) {
  const [dpr, setDpr] = useState(() => Math.min(1.5, window.devicePixelRatio || 1));
  return (
    <Canvas
      className="nod-canvas"
      frameloop="demand"
      dpr={dpr}
      camera={{ position: [0, -1.1, 8], fov: 34, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", stencil: false }}
      onCreated={({ gl, camera }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1.05;
        camera.lookAt(0, 0, 0);
      }}
      aria-hidden
    >
      {/* drop resolution on slow devices, raise it back when there is headroom */}
      <PerformanceMonitor
        bounds={() => [45, 58]}
        onIncline={() => setDpr(Math.min(1.75, window.devicePixelRatio || 1))}
        onDecline={() => setDpr(1)}
        flipflops={3}
        onFallback={() => setDpr(1)}
      />
      <Driver />
      <Warm onReady={onReady} />
      <ambientLight intensity={0.25} />
      {/* key light, upper left */}
      <directionalLight position={[-5, 6, 7]} intensity={2.4} color="#ffffff" />
      {/* cool Lilac 300 rim from behind right */}
      <directionalLight position={[6, 3, -6]} intensity={4} color="#D5BEF2" />
      <pointLight position={[0, -4, 3]} intensity={6} color="#AB7EE5" distance={12} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={1.2} position={[-4, 4, 4]} scale={[6, 3, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={0.8} position={[5, 1, -3]} scale={[3, 6, 1]} color="#D5BEF2" />
        <Lightformer form="circle" intensity={0.35} position={[0, -5, 2]} scale={4} color="#AB7EE5" />
      </Environment>
      <Dust />
      <NodTile />
    </Canvas>
  );
}
