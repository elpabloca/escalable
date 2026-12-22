// Lección 3 (escalado vertical vs horizontal, y CAP) en 3D, con el mismo lenguaje
// visual que Tres.tsx: piezas que salen del piso, cámara que vuela entre escenas,
// texto en SVG encima y el cierre plano del logo.
import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Edges, Grid, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { Type, Latencia } from "./Latencia";
import { Glow, Steel, Rise, rise, lin, Person, Packets, V, During, Tag } from "./Tres";

export const DURATION_E = 990;
const W = 1080, H = 1920, FOV = 50;
const BG = "#070a12";
const INK = "#e8ecf4";
const MUTED = "#8a93a8";
const BLUE = "#4f7bff";
const ORANGE = "#ff8a00";
const GREEN = "#12b886";
const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.inOut(Easing.cubic);

const S = { hook: 0, vert: 96, hori: 270, estado: 450, cap: 630, cap2: 720, end: 870 };
const ST = { hook: 0, vert: -70, hori: -140, estado: -210, cap: -280 };
type P3 = [number, number, number];
type Pose = { p: P3; t: P3 };
const add = (a: number[], z: number) => [a[0], a[1], a[2] + z] as P3;

// ---------- cámara ----------
function poseHook(f: number): Pose {
  const a = interpolate(f, [0, 96], [-0.5, 0.3], C);
  return { p: add([Math.sin(a) * 17, 7 - lin(f, 0, 96) * 1.5, Math.cos(a) * 17], ST.hook), t: add([0, 1.6, 0], ST.hook) };
}
function poseVert(f: number): Pose {
  const k = io(lin(f, S.vert, S.hori));
  return { p: add(V([8, 3.6, 23], [4, 4.4, 22], k), ST.vert), t: add([0, 3.6, 0], ST.vert) };
}
function poseHori(f: number): Pose {
  const k = io(lin(f, S.hori, S.estado));
  return { p: add(V([2.5, 12, 20], [-2, 11, 19], k), ST.hori), t: add([0, 0.4, 0.6], ST.hori) };
}
function poseEstado(f: number): Pose {
  const k = io(lin(f, S.estado, S.cap));
  return { p: add(V([-1.5, 8, 16], [1.5, 8.5, 15], k), ST.estado), t: add([0, 1.6, -1], ST.estado) };
}
function poseCap(f: number): Pose {
  const one: Pose = { p: V([0, 4.6, 17.5], [1.2, 5, 17], lin(f, S.cap, S.cap2)), t: [0, 4.0, 0] };
  const two: Pose = { p: V([0, 8, 23], [-1, 8.5, 22], lin(f, S.cap2, S.end)), t: [0, 2.6, 2] };
  const w = io(lin(f, S.cap2 - 6, S.cap2 + 16));
  return { p: add(V(one.p, two.p, w), ST.cap), t: add(V(one.t, two.t, w), ST.cap) };
}
function poseEnd(f: number): Pose {
  const k = io(lin(f, S.end, S.end + 60));
  return { p: add(V([0, 12, 24], [0, 14, 26], k), ST.cap), t: add([0, 8, 0], ST.cap) };
}
const POSES: [number, (f: number) => Pose][] = [
  [S.hook, poseHook],
  [S.vert, poseVert],
  [S.hori, poseHori],
  [S.estado, poseEstado],
  [S.cap, poseCap],
  [S.end, poseEnd],
];
function camPose(f: number): Pose {
  let i = 0;
  for (let j = 0; j < POSES.length; j++) if (f >= POSES[j][0] - 14) i = j;
  const cur = POSES[i][1](f);
  if (i === 0) return cur;
  const prev = POSES[i - 1][1](f);
  const w = io(lin(f, POSES[i][0] - 14, POSES[i][0] + 10));
  const p = V(prev.p, cur.p, w);
  p[1] += Math.sin(Math.PI * w) * 3;
  return { p, t: V(prev.t, cur.t, w) };
}
const projCam = new THREE.PerspectiveCamera(FOV, W / H, 0.1, 400);
function project(f: number, x: number, y: number, z: number) {
  const { p, t } = camPose(f);
  projCam.position.set(...p);
  projCam.lookAt(...t);
  projCam.updateMatrixWorld();
  const v = new THREE.Vector3(x, y, z).project(projCam);
  return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H };
}
function CameraRig() {
  const f = useCurrentFrame();
  const { camera } = useThree();
  const { p, t } = camPose(f);
  camera.position.set(...p);
  camera.lookAt(...t);
  return null;
}

// ---------- piezas ----------
type RackState = "ok" | "hot" | "down";
/** Servidor tipo rack. Su base queda en y=0. */
function Rack({ f, state = "ok" }: { f: number; state?: RackState }) {
  const col = state === "ok" ? BLUE : ORANGE;
  const pulse = state === "hot" ? 0.6 + 0.5 * Math.abs(Math.sin(f / 4)) : state === "down" ? (Math.floor(f / 5) % 3 === 0 ? 0.35 : 0.05) : 0.9;
  return (
    <group>
      <RoundedBox args={[1.4, 2.8, 1.4]} radius={0.08} position={[0, 1.4, 0]}>
        <Steel />
        <Edges color={state === "down" ? "#5a3a1a" : col} />
      </RoundedBox>
      {[0.6, 1.2, 1.8, 2.4].map((y, i) => (
        <mesh key={i} position={[0, y, 0.71]}>
          <boxGeometry args={[0.95, 0.1, 0.02]} />
          <Glow color={col} i={pulse * (i % 2 ? 1 : 0.7)} />
        </mesh>
      ))}
    </group>
  );
}

function Phone({ k }: { k: number }) {
  return (
    <Rise k={k} h={1.6}>
      <RoundedBox args={[0.62, 1.15, 0.1]} radius={0.06} position={[0, 0.9, 0]}>
        <meshStandardMaterial color="#10141f" roughness={0.4} metalness={0.5} />
      </RoundedBox>
      <mesh position={[0, 0.9, 0.06]}>
        <planeGeometry args={[0.5, 0.95]} />
        <Glow color={BLUE} i={0.9} />
      </mesh>
    </Rise>
  );
}

/** Tubo entre dos puntos que crece de a hacia b (k de 0 a 1). */
function Tube({ a, b, r = 0.08, color, k = 1, i = 0.6 }: { a: P3; b: P3; r?: number; color: string; k?: number; i?: number }) {
  if (k <= 0) return null;
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const end = A.clone().lerp(B, k);
  const dir = end.clone().sub(A);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const mid = A.clone().add(end).multiplyScalar(0.5);
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[r, r, Math.max(0.001, len), 16]} />
      <Glow color={color} i={i} />
    </mesh>
  );
}

function Db({ k, color = GREEN }: { k: number; color?: string }) {
  return (
    <Rise k={k} h={2}>
      {[0.35, 1.0, 1.65].map((y, i) => (
        <mesh key={i} position={[0, y, 0]}>
          <cylinderGeometry args={[1, 1, 0.55, 40]} />
          <Steel />
          <Edges color={color} threshold={30} />
        </mesh>
      ))}
      <mesh position={[0, 1.95, 0]}>
        <cylinderGeometry args={[0.9, 0.9, 0.04, 40]} />
        <Glow color={color} i={0.7} />
      </mesh>
    </Rise>
  );
}

function CartCube({ k, empty = false, color = ORANGE }: { k: number; empty?: boolean; color?: string }) {
  if (k <= 0) return null;
  const s = Math.min(1.1, k) * 0.7;
  return (
    <mesh scale={s}>
      <boxGeometry args={[1, 1, 1]} />
      {empty ? <meshBasicMaterial color={MUTED} wireframe transparent opacity={0.7} /> : <Glow color={color} i={0.9} />}
    </mesh>
  );
}

// ---------- el mundo ----------
const HORI_X = [-3.3, -1.1, 1.1, 3.3];
const LB: P3 = [0, 0.7, 3.2];
const DOWN = S.hori + 112; // el servidor 2 se cae
const CAPV: Record<"C" | "A" | "P", [P3, string]> = { C: [[0, 6.6, 0], BLUE], A: [[-2.6, 2.6, 0], GREEN], P: [[2.6, 2.6, 0], ORANGE] };

function World() {
  const f = useCurrentFrame();
  const near = (z: number) => Math.abs(camPose(f).t[2] - z) < 90;
  // gancho: la CPU se llena
  const cpu = interpolate(f, [8, 62], [0.25, 1], { ...C, easing: Easing.in(Easing.quad) });
  // vertical: el servidor crece y choca con el techo
  const g = io(lin(f, S.vert + 22, S.vert + 80));
  const vScale: P3 = [1 + 0.75 * g, 1 + 1.25 * g, 1 + 0.75 * g];
  const vDown = f >= S.vert + 128;
  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 20, 60]} />
      <CameraRig />
      <ambientLight intensity={0.35} />
      <hemisphereLight args={["#9fb4ff", "#0a0c12", 0.55]} />
      <directionalLight position={[6, 12, 8]} intensity={1.6} />
      <Grid position={[0, 0, -140]} args={[40, 400]} cellSize={1} cellThickness={0.6} cellColor="#1a2440" sectionSize={5} sectionThickness={1.1} sectionColor="#2a3c7a" fadeDistance={60} fadeStrength={1.5} followCamera={false} infiniteGrid />

      {/* GANCHO: muchos teléfonos contra un solo servidor */}
      {near(ST.hook) && (
        <group position={[0, 0, ST.hook]}>
          <pointLight position={[-6, 5, 5]} color={BLUE} intensity={60} distance={30} />
          <pointLight position={[4, 5, 3]} color={ORANGE} intensity={f >= 40 ? 80 : 0} distance={25} />
          <Rise k={rise(f, 2)} h={3}>
            <Rack f={f} state={f >= 40 ? "hot" : "ok"} />
          </Rise>
          {/* medidor de CPU */}
          <Rise k={rise(f, 6)} h={3}>
            <group position={[1.45, 0, 0]}>
              <mesh position={[0, 1.5, 0]}>
                <boxGeometry args={[0.42, 3, 0.42]} />
                <meshBasicMaterial color="#1a2236" transparent opacity={0.5} />
                <Edges color={MUTED} />
              </mesh>
              <mesh position={[0, (3 * cpu) / 2, 0]}>
                <boxGeometry args={[0.34, 3 * cpu, 0.34]} />
                <Glow color={cpu > 0.75 ? ORANGE : GREEN} i={0.9} />
              </mesh>
            </group>
          </Rise>
          {Array.from({ length: 9 }, (_, i) => {
            const a = -1.25 + (i / 8) * 2.5;
            const x = Math.sin(a) * 5.2, z = Math.cos(a) * 5.2;
            return (
              <React.Fragment key={i}>
                <group position={[x, 0, z]} rotation={[0, a + Math.PI, 0]}>
                  <group rotation={[0, Math.PI, 0]}>
                    <Phone k={rise(f, 4 + i * 2, 12)} />
                  </group>
                </group>
                <Packets f={f} from={16 + i * 2} a={[x, 1, z]} b={[0, 1.6, 0.4]} n={2} dur={26 + (i % 3) * 4} />
              </React.Fragment>
            );
          })}
        </group>
      )}

      {/* VERTICAL: el mismo servidor, más grande, hasta el techo */}
      {near(ST.vert) && (
        <group position={[0, 0, ST.vert]}>
          <pointLight position={[-5, 6, 6]} color={BLUE} intensity={70} distance={30} />
          <pointLight position={[5, 7, 3]} color={ORANGE} intensity={vDown ? 90 : 30} distance={30} />
          <Rise k={rise(f, S.vert + 6)} h={3}>
            <group scale={vScale}>
              <Rack f={f} state={vDown ? "down" : "ok"} />
            </group>
          </Rise>
          {/* chips de CPU y RAM que suben a meterse en el servidor */}
          {[0, 1, 2, 3].map((i) => {
            const t0 = S.vert + 18 + i * 9;
            const k = io(lin(f, t0, t0 + 18));
            if (k <= 0 || k >= 1) return null;
            const x0 = i % 2 ? 3.2 : -3.2;
            return (
              <mesh key={i} position={[x0 * (1 - k), 0.4 + k * 2.6, 1.6 * (1 - k)]} scale={0.45}>
                <boxGeometry args={[1, 0.25, 1]} />
                <Glow color={i % 2 ? GREEN : BLUE} i={1.2} />
              </mesh>
            );
          })}
          {/* techo */}
          {f >= S.vert + 58 && (
            <mesh position={[0, 7.2, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={Math.min(1, rise(f, S.vert + 58, 14))}>
              <planeGeometry args={[6, 4.5]} />
              <meshBasicMaterial color={ORANGE} transparent opacity={0.16} side={THREE.DoubleSide} toneMapped={false} />
              <Edges color={ORANGE} />
            </mesh>
          )}
          <group position={[0, 0, 4.4]}>
            <Person k={rise(f, S.vert + 10)} />
          </group>
          {!vDown && <Packets f={f} from={S.vert + 20} a={[0, 1.3, 4]} b={[0, 1.8, 1.2]} n={2} dur={30} />}
        </group>
      )}

      {/* HORIZONTAL: load balancer y 4 servidores iguales */}
      {near(ST.hori) && (
        <group position={[0, 0, ST.hori]}>
          <pointLight position={[-6, 6, 6]} color={BLUE} intensity={70} distance={30} />
          <pointLight position={[5, 6, 2]} color={GREEN} intensity={50} distance={30} />
          {[-1.6, 0, 1.6].map((x, i) => (
            <group key={i} position={[x, 0, 7]}>
              <Person k={rise(f, S.hori + 4 + i * 3)} />
            </group>
          ))}
          <Rise k={rise(f, S.hori + 14)} h={1.5} position={[LB[0], 0, LB[2]]}>
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[1.25, 1.35, 0.9, 6]} />
              <Steel />
              <Edges color={GREEN} />
            </mesh>
            <mesh position={[0, 0.93, 0]} rotation={[-Math.PI / 2, 0, f / 20]}>
              <ringGeometry args={[0.5, 0.75, 6]} />
              <Glow color={GREEN} i={1} />
            </mesh>
          </Rise>
          {HORI_X.map((x, i) => (
            <group key={i} position={[x, 0, -1.6]}>
              <Rise k={rise(f, S.hori + 24 + i * 5)} h={3}>
                <Rack f={f} state={i === 1 && f >= DOWN ? "down" : "ok"} />
              </Rise>
            </group>
          ))}
          {[-1.6, 0, 1.6].map((x, i) => (
            <Packets key={i} f={f} from={S.hori + 30 + i * 4} a={[x, 1.3, 6.6]} b={[0, 1, 3.6]} n={1} dur={28} />
          ))}
          {HORI_X.map((x, i) =>
            i === 1 && f >= DOWN ? null : (
              <Packets key={i} f={f} from={S.hori + 44 + i * 5} a={[0, 1, 2.4]} b={[x, 1.6, -0.8]} n={1} dur={i === 1 ? 30 : f >= DOWN ? 22 : 30} />
            ),
          )}
        </group>
      )}

      {/* ESTADO: el carrito que vive en la memoria de un servidor */}
      {near(ST.estado) && (
        <group position={[0, 0, ST.estado]}>
          <pointLight position={[-5, 6, 6]} color={BLUE} intensity={60} distance={30} />
          <pointLight position={[3, 5, -3]} color={GREEN} intensity={f >= S.estado + 96 ? 70 : 0} distance={25} />
          <group position={[0, 0, 4.2]}>
            <Person k={rise(f, S.estado + 4)} />
          </group>
          {[-2.4, 2.4].map((x, i) => (
            <group key={i} position={[x, 0, -0.6]}>
              <Rise k={rise(f, S.estado + 8 + i * 5)} h={3}>
                <Rack f={f} />
              </Rise>
            </group>
          ))}
          {/* 1.ª petición → servidor 1; 2.ª → servidor 2 */}
          {f >= S.estado + 18 && f < S.estado + 44 && <Packets f={f} from={S.estado + 18} a={[0, 1.4, 3.8]} b={[-2.4, 1.8, 0.2]} n={1} dur={26} />}
          {f >= S.estado + 56 && f < S.estado + 82 && <Packets f={f} from={S.estado + 56} a={[0, 1.4, 3.8]} b={[2.4, 1.8, 0.2]} n={1} dur={26} />}
          {/* carrito en memoria del servidor 1: después se muda a Redis */}
          {(() => {
            const m = io(lin(f, S.estado + 100, S.estado + 122));
            const p = V([-2.4, 3.6, -0.6], [0, 3.1, -4.6], m);
            p[1] += Math.sin(Math.PI * m) * 1.2;
            return (
              <group position={p}>
                <CartCube k={rise(f, S.estado + 40, 12)} />
              </group>
            );
          })()}
          <group position={[2.4, 3.6, -0.6]}>
            {f < S.estado + 140 ? <CartCube k={rise(f, S.estado + 80, 10)} empty /> : <CartCube k={rise(f, S.estado + 140, 10)} />}
          </group>
          {/* Redis compartido */}
          <group position={[0, 0, -4.6]}>
            <Db k={rise(f, S.estado + 92)} />
          </group>
          <Tube a={[-2.4, 1.6, -1.2]} b={[-0.8, 1.2, -4.0]} color={GREEN} k={lin(f, S.estado + 104, S.estado + 116)} r={0.06} />
          <Tube a={[2.4, 1.6, -1.2]} b={[0.8, 1.2, -4.0]} color={GREEN} k={lin(f, S.estado + 108, S.estado + 120)} r={0.06} />
          {f >= S.estado + 126 && <Packets f={f} from={S.estado + 126} a={[0.8, 1.2, -4.0]} b={[2.4, 1.6, -1.2]} n={1} dur={16} color={GREEN} />}
        </group>
      )}

      {/* CAP: triángulo y dos réplicas con el cable cortado */}
      {near(ST.cap) && (
        <group position={[0, 0, ST.cap]}>
          <pointLight position={[-5, 7, 6]} color={BLUE} intensity={60} distance={30} />
          <pointLight position={[5, 4, 6]} color={ORANGE} intensity={60} distance={30} />
          <pointLight position={[-4, 3, 6]} color={GREEN} intensity={40} distance={25} />
          {(["C", "A", "P"] as const).map((key, i) => {
            const [pos, col] = CAPV[key];
            const k = rise(f, S.cap + 8 + i * 8, 14);
            const hot = key === "P" && f >= S.cap + 60;
            const s = k * (hot ? 1 + 0.12 * Math.sin((f - S.cap) / 3) : 1);
            if (k <= 0) return null;
            return (
              <mesh key={key} position={[pos[0], pos[1] - (1 - Math.min(1, k)) * 2, pos[2]]} scale={0.62 * s}>
                <sphereGeometry args={[1, 32, 32]} />
                <Glow color={col} i={hot ? 1.4 : 0.8} />
              </mesh>
            );
          })}
          <Tube a={CAPV.A[0]} b={CAPV.C[0]} color={MUTED} k={lin(f, S.cap + 30, S.cap + 42)} r={0.06} i={0.3} />
          <Tube a={CAPV.C[0]} b={CAPV.P[0]} color={MUTED} k={lin(f, S.cap + 36, S.cap + 48)} r={0.06} i={0.3} />
          <Tube a={CAPV.P[0]} b={CAPV.A[0]} color={MUTED} k={lin(f, S.cap + 42, S.cap + 54)} r={0.06} i={0.3} />
          {/* réplicas */}
          {[-2.8, 2.8].map((x, i) => (
            <group key={i} position={[x, 0, 4.5]}>
              <Db k={rise(f, S.cap2 + 6 + i * 6)} color={BLUE} />
            </group>
          ))}
          {(() => {
            const k = lin(f, S.cap2 + 16, S.cap2 + 32);
            const cut = io(lin(f, S.cap2 + 50, S.cap2 + 62));
            const gap = 0.9 * cut;
            return (
              <>
                <Tube a={[-1.8, 1.0, 4.5]} b={[-gap, 1.0 - cut * 0.35, 4.5]} color={cut > 0 ? ORANGE : GREEN} k={k} r={0.07} />
                <Tube a={[1.8, 1.0, 4.5]} b={[gap, 1.0 - cut * 0.35, 4.5]} color={cut > 0 ? ORANGE : GREEN} k={k} r={0.07} />
                {!cut && k >= 1 && <Packets f={f} from={S.cap2 + 32} a={[-1.8, 1.0, 4.5]} b={[1.8, 1.0, 4.5]} n={2} dur={18} color={GREEN} />}
                {cut > 0 && cut < 1 && (
                  <mesh position={[0, 1.0, 4.5]} scale={0.5 * Math.sin(Math.PI * cut)}>
                    <sphereGeometry args={[1, 16, 16]} />
                    <Glow color={ORANGE} i={2} />
                  </mesh>
                )}
              </>
            );
          })()}
        </group>
      )}
    </>
  );
}

// ---------- texto ----------
function Overlay() {
  const f = useCurrentFrame();
  const h = S.hook, v = S.vert, z = S.hori, e = S.estado, c = S.cap, c2 = S.cap2;
  const cpuP = project(f, 1.45, 3.6, ST.hook);
  const roof = project(f, 2.6, 7.6, ST.vert);
  const lb = project(f, LB[0], -0.2, ST.hori + LB[2]);
  const s1 = project(f, -2.4, 4.6, ST.estado - 0.6);
  const s2 = project(f, 2.4, 4.6, ST.estado - 0.6);
  const redis = project(f, 0, -0.5, ST.estado - 4.6);
  const pC = project(f, 0, 7.5, ST.cap), pA = project(f, -2.6, 1.4, ST.cap), pP = project(f, 2.6, 1.4, ST.cap);
  const dbL = project(f, 0, 0.2, ST.cap + 4.5);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="eTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={BG} stopOpacity="0.92" />
          <stop offset="1" stopColor={BG} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="eBot" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={BG} stopOpacity="0.95" />
          <stop offset="1" stopColor={BG} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="eVig" cx="0.5" cy="0.5" r="0.75">
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#eVig)" />
      <rect width={W} height={720} fill="url(#eTop)" />
      <rect y={H - 620} width={W} height={620} fill="url(#eBot)" />

      <During a={h} b={v - 4}>
        <Type text="Tu app se llenó de usuarios" x={540} y={320} size={64} color={BLUE} from={2} cps={50} weight={900} />
        <Type text="y el servidor ya no da más" x={540} y={410} size={64} from={14} cps={50} />
        <Tag p={{ x: cpuP.x + 40, y: cpuP.y - 10 }} text={f >= 58 ? "CPU 100 %" : "CPU"} color={f >= 50 ? ORANGE : GREEN} from={12} size={42} />
        <Type text="¿lo haces más GRANDE" x={540} y={1560} size={70} color={ORANGE} from={40} cps={40} weight={900} stretch={110} />
        <Type text="o pones MÁS servidores?" x={540} y={1660} size={70} color={GREEN} from={56} cps={40} weight={900} stretch={110} />
      </During>

      <During a={v} b={z}>
        <Type text="opción 1: VERTICAL" x={540} y={300} size={70} color={BLUE} from={v + 4} cps={40} weight={900} />
        <Type text="la misma máquina, más grande" x={540} y={395} size={54} color={MUTED} from={v + 14} cps={50} weight={700} stretch={100} />
        <Type text="+CPU  +RAM" x={540} y={520} size={46} color={GREEN} mono from={v + 22} cps={40} />
        <Tag p={roof} text="límite" color={ORANGE} from={v + 64} size={40} />
        <Type text="fácil: no cambias el código" x={540} y={1550} size={50} color={GREEN} from={v + 70} cps={50} weight={800} stretch={100} />
        <Type text="pero tiene techo," x={540} y={1640} size={54} color={ORANGE} from={v + 100} cps={50} weight={900} />
        <Type text="y si se cae, se cae todo" x={540} y={1725} size={54} color={ORANGE} from={v + 126} cps={50} weight={900} />
      </During>

      <During a={z} b={e}>
        <Type text="opción 2: HORIZONTAL" x={540} y={300} size={70} color={GREEN} from={z + 4} cps={40} weight={900} />
        <Type text="más servidores iguales" x={540} y={395} size={54} color={MUTED} from={z + 14} cps={50} weight={700} stretch={100} />
        <Tag p={{ x: lb.x + 250, y: lb.y - 40 }} text="load balancer" color={GREEN} from={z + 26} size={40} />
        <Type text="casi sin techo y con máquinas baratas" x={540} y={1600} size={46} from={z + 70} cps={60} weight={700} stretch={100} />
        <Type text="si uno se cae, los demás siguen" x={540} y={1690} size={54} color={GREEN} from={z + 118} cps={50} weight={900} />
      </During>

      <During a={e} b={c}>
        <Type text="pero ojo:" x={540} y={300} size={60} color={MUTED} from={e + 4} cps={50} weight={700} stretch={100} />
        <Type text="¿dónde vive el carrito?" x={540} y={395} size={72} color={ORANGE} from={e + 12} cps={40} weight={900} />
        <Tag p={s1} text="servidor 1" color={INK} from={e + 20} size={34} />
        <Tag p={s2} text="servidor 2" color={INK} from={e + 24} size={34} />
        {f < e + 100 && <Tag p={{ x: s1.x, y: s1.y - 95 }} text="carrito" color={ORANGE} from={e + 44} size={36} />}
        {f < e + 138 && <Tag p={{ x: s2.x, y: s2.y - 95 }} text="vacío" color={MUTED} from={e + 84} size={36} />}
        <Tag p={{ x: redis.x, y: redis.y + 60 }} text="Redis compartido" color={GREEN} from={e + 100} size={38} />
        <Type text="servidores sin estado (stateless)" x={540} y={1610} size={50} color={GREEN} from={e + 110} cps={60} weight={900} />
        <Type text="y el estado en una caché compartida" x={540} y={1690} size={44} from={e + 126} cps={60} weight={700} stretch={100} />
      </During>

      <During a={c} b={c2}>
        <Type text="y con varias copias de los datos" x={540} y={300} size={54} color={MUTED} from={c + 4} cps={60} weight={700} stretch={100} />
        <Type text="aparece el teorema CAP" x={540} y={395} size={72} from={c + 14} cps={40} weight={900} />
        <Tag p={{ x: 540, y: Math.max(560, pC.y) }} text="C · consistencia" color={BLUE} from={c + 14} size={38} />
        <Tag p={{ x: Math.max(280, pA.x), y: pA.y + 20 }} text="A · disponibilidad" color={GREEN} from={c + 22} size={36} />
        <Tag p={{ x: Math.min(800, pP.x), y: pP.y + 20 }} text="P · red que falla" color={ORANGE} from={c + 30} size={36} />
        <Type text="la red SIEMPRE falla:" x={540} y={1600} size={56} color={ORANGE} from={c + 56} cps={50} weight={900} />
        <Type text="P no es opcional" x={540} y={1690} size={56} color={ORANGE} from={c + 66} cps={50} weight={900} />
      </During>

      <During a={c2} b={S.end}>
        <Type text="cuando la red se corta" x={540} y={300} size={60} color={MUTED} from={c2 + 6} cps={50} weight={700} stretch={100} />
        <Type text="eliges: C o A" x={540} y={395} size={80} from={c2 + 18} cps={40} weight={900} />
        <Tag p={{ x: 540, y: Math.min(1440, dbL.y + 10) }} text="✂ red cortada" color={ORANGE} from={c2 + 60} size={36} />
        <Type text="C: mejor error que dato viejo" x={540} y={1540} size={48} color={BLUE} from={c2 + 78} cps={60} weight={900} />
        <Type text="banco, último asiento" x={540} y={1605} size={40} color={MUTED} from={c2 + 90} cps={60} weight={700} stretch={100} />
        <Type text="A: siempre responde" x={540} y={1690} size={48} color={GREEN} from={c2 + 104} cps={60} weight={900} />
        <Type text="likes, el “visto”" x={540} y={1755} size={40} color={MUTED} from={c2 + 116} cps={60} weight={700} stretch={100} />
      </During>
    </svg>
  );
}

/** Cierre igual al de las lecciones anteriores: la E en plano, "Escalaibol" y el lema. */
function FinalPlano() {
  const f = useCurrentFrame();
  if (f < S.end + 3) return null;
  const o = interpolate(f, [S.end + 3, S.end + 9], [0, 1], C);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {/* el cierre de Latencia empieza en su frame 786 */}
      <Sequence from={S.end - 786} layout="none">
        <Latencia />
      </Sequence>
    </AbsoluteFill>
  );
}

export const Escalado: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <ThreeCanvas width={W} height={H} camera={{ fov: FOV, near: 0.1, far: 400, position: [0, 4, 15] }} gl={{ antialias: true }}>
      <World />
    </ThreeCanvas>
    <Overlay />
    <FinalPlano />
  </AbsoluteFill>
);
export { Rack, Phone, Tube, Db, CartCube };
