// Lección 2 (latencia y throughput) en 3D: la misma historia que Latencia.tsx,
// pero las piezas son objetos 3D que salen del piso (de abajo hacia arriba) y la
// cámara vuela de una escena a la siguiente. El texto va encima en SVG y algunas
// etiquetas siguen a los objetos proyectando su posición 3D a la pantalla.
import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Edges, Grid, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { Type, Latencia } from "./Latencia";

export const DURATION_T = 900;
const W = 1080, H = 1920, FOV = 50;

const BG = "#070a12";
const INK = "#e8ecf4";
const MUTED = "#8a93a8";
const BLUE = "#4f7bff";
const ORANGE = "#ff8a00";
const GREEN = "#12b886";
const STEEL = "#1b2335";

const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.inOut(Easing.cubic);
const S = { hook: 0, app: 96, crash: 246, redesign: 426, ask: 606, end: 786 };

/** 0→1 con un pequeño rebote: así "sale del piso" cada pieza. */
function rise(f: number, from: number, dur = 16) {
  return interpolate(f, [from, from + dur], [0, 1], { ...C, easing: Easing.out(Easing.back(1.6)) });
}
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], C);

// ---------- estaciones (cada escena vive en su propio lugar del mundo) ----------
const ST = { hook: 0, app: -70, redesign: -140, ask: -210, end: -280 };

type Pose = { p: [number, number, number]; t: [number, number, number] };
const V = (a: number[], b: number[], k: number) => a.map((x, i) => x + (b[i] - x) * k) as [number, number, number];
const add = (a: number[], z: number) => [a[0], a[1], a[2] + z] as [number, number, number];

function poseHook(f: number): Pose {
  const a = interpolate(f, [0, 96], [-0.55, 0.25], C);
  const r = 21;
  return { p: add([Math.sin(a) * r, 5.2 - lin(f, 0, 96) * 1.2, Math.cos(a) * r - 1], ST.hook), t: add([0, 2.2, -1.2], ST.hook) };
}
function poseApp(f: number): Pose {
  const k = io(lin(f, S.app, S.crash - 10));
  const one: Pose = { p: V([3.6, 6.4, 15.5], [1.8, 5.6, 13.5], k), t: [0, 2.1, 0] };
  const many: Pose = { p: V([0, 11, 22], [-1.5, 10, 20.5], lin(f, S.crash + 20, S.redesign)), t: [0, 1.6, -3.2] };
  const w = io(lin(f, S.crash - 4, S.crash + 22));
  return { p: add(V(one.p, many.p, w), ST.app), t: add(V(one.t, many.t, w), ST.app) };
}
function poseRedesign(f: number): Pose {
  const k = io(lin(f, S.redesign, S.ask));
  return { p: add(V([-8, 6, 23], [4, 6.5, 22.5], k), ST.redesign), t: add([0.4, 3.4, 0], ST.redesign) };
}
function poseAsk(f: number): Pose {
  const k = lin(f, S.ask, S.end);
  return { p: add([Math.sin(k * 0.5 - 0.25) * 14, 3.4, Math.cos(k * 0.5 - 0.25) * 15], ST.ask), t: add([0, 0.9, 0], ST.ask) };
}
function poseEnd(f: number): Pose {
  const k = io(lin(f, S.end, S.end + 60));
  // el cierre ahora es plano: la cámara solo sube y se aleja de la última escena
  return { p: add(V([0, 12, 22], [0, 14, 24], k), ST.ask), t: add([0, 7, 0], ST.ask) };
}
const POSES: [number, (f: number) => Pose][] = [
  [S.hook, poseHook],
  [S.app, poseApp],
  [S.redesign, poseRedesign],
  [S.ask, poseAsk],
  [S.end, poseEnd],
];
function camPose(f: number): Pose {
  let i = 0;
  for (let j = 0; j < POSES.length; j++) if (f >= POSES[j][0] - 14) i = j;
  const cur = POSES[i][1](f);
  if (i === 0) return cur;
  // vuelo entre estaciones: 24 frames, con un arco hacia arriba
  const prev = POSES[i - 1][1](f);
  const w = io(lin(f, POSES[i][0] - 14, POSES[i][0] + 10));
  const p = V(prev.p, cur.p, w);
  p[1] += Math.sin(Math.PI * w) * 3;
  return { p, t: V(prev.t, cur.t, w) };
}

// cámara "de mentira" para proyectar puntos 3D a la pantalla (etiquetas que siguen objetos)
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

// ---------- materiales ----------
function Glow({ color, i = 0.6 }: { color: string; i?: number }) {
  return <meshStandardMaterial color={color} emissive={color} emissiveIntensity={i} roughness={0.35} metalness={0.15} toneMapped={false} />;
}
function Steel() {
  return <meshStandardMaterial color={STEEL} roughness={0.45} metalness={0.55} />;
}

/** Grupo que sube desde debajo del piso. */
function Rise({ k, h = 2, children, position = [0, 0, 0] }: { k: number; h?: number; children: React.ReactNode; position?: [number, number, number] }) {
  if (k <= 0) return null;
  return (
    <group position={[position[0], position[1] + Math.min(0, k - 1) * h * 0.15, position[2]]} scale={[1, Math.max(0.001, Math.min(1.15, k)), 1]}>
      {children}
    </group>
  );
}

// ---------- piezas ----------
function Server({ f, from, alarm }: { f: number; from: number; alarm: number }) {
  const k = rise(f, from);
  const hot = f >= alarm;
  const pulse = hot ? 0.6 + 0.5 * Math.abs(Math.sin((f - alarm) / 4)) : 0.9;
  return (
    <Rise k={k} h={3}>
      <RoundedBox args={[1.4, 2.8, 1.4]} radius={0.08} position={[0, 1.4, 0]}>
        <Steel />
        <Edges color={hot ? ORANGE : BLUE} />
      </RoundedBox>
      {[0.6, 1.2, 1.8, 2.4].map((y, i) => (
        <mesh key={i} position={[0, y, 0.71]}>
          <boxGeometry args={[0.95, 0.1, 0.02]} />
          <Glow color={hot ? ORANGE : BLUE} i={pulse * (i % 2 ? 1 : 0.7)} />
        </mesh>
      ))}
    </Rise>
  );
}

function Person({ k, color = INK }: { k: number; color?: string }) {
  return (
    <Rise k={k} h={2.4}>
      <mesh position={[0, 0.85, 0]}>
        <capsuleGeometry args={[0.42, 0.7, 8, 20]} />
        <meshStandardMaterial color={color} roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh position={[0, 1.85, 0]}>
        <sphereGeometry args={[0.36, 24, 24]} />
        <meshStandardMaterial color={color} roughness={0.5} metalness={0.1} />
      </mesh>
    </Rise>
  );
}

function Counter({ k }: { k: number }) {
  return (
    <Rise k={k} h={2}>
      <RoundedBox args={[2.4, 1.2, 1.3]} radius={0.08} position={[0, 0.6, 0]}>
        <Steel />
        <Edges color={BLUE} />
      </RoundedBox>
      <mesh position={[0.35, 1.45, 0.1]} rotation={[-0.35, 0, 0]}>
        <boxGeometry args={[0.9, 0.55, 0.08]} />
        <Glow color={GREEN} i={0.8} />
      </mesh>
    </Rise>
  );
}

function Clock({ f, k, r = 0.62 }: { f: number; k: number; r?: number }) {
  if (k <= 0) return null;
  const s = Math.min(1.1, k);
  return (
    <group scale={s}>
      <mesh>
        <torusGeometry args={[r, r * 0.13, 16, 48]} />
        <Glow color={ORANGE} i={0.9} />
      </mesh>
      <mesh>
        <circleGeometry args={[r * 0.9, 40]} />
        <meshStandardMaterial color="#120d06" transparent opacity={0.85} />
      </mesh>
      <group rotation={[0, 0, -f / 6]}>
        <mesh position={[0, r * 0.35, 0.03]}>
          <boxGeometry args={[r * 0.1, r * 0.7, 0.03]} />
          <Glow color={ORANGE} i={1} />
        </mesh>
      </group>
      <mesh position={[0, r * 1.25, 0]}>
        <cylinderGeometry args={[r * 0.12, r * 0.12, r * 0.25, 12]} />
        <Glow color={ORANGE} i={0.6} />
      </mesh>
    </group>
  );
}

/** Paquetes (esferas azules) que suben de la persona a la caja. */
function Packets({ f, from, a, b, n = 2, dur = 40, color = BLUE }: { f: number; from: number; a: number[]; b: number[]; n?: number; dur?: number; color?: string }) {
  if (f < from) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const t = (((f - from) / dur + i / n) % 1 + 1) % 1;
        const p = V(a, b, t);
        p[1] += Math.sin(Math.PI * t) * 1.1;
        const fade = Math.min(1, t * 6, (1 - t) * 6);
        return (
          <mesh key={i} position={p} scale={0.18 * (0.4 + 0.6 * fade)}>
            <sphereGeometry args={[1, 16, 16]} />
            <Glow color={color} i={1.4} />
          </mesh>
        );
      })}
    </>
  );
}

function Lane({ f, from, x = 0, z = 0 }: { f: number; from: number; x?: number; z?: number }) {
  return (
    <group position={[x, 0, z]}>
      <group position={[0, 0, 3]}>
        <Person k={rise(f, from)} />
      </group>
      <group position={[0, 0, -1]}>
        <Counter k={rise(f, from + 10)} />
      </group>
      <group position={[0, 3.3, -1]}>
        <Clock f={f} k={rise(f, from + 22, 12)} />
      </group>
      <Packets f={f} from={from + 26} a={[0, 1.3, 2.6]} b={[0, 1.5, -0.6]} />
    </group>
  );
}

// ---------- escenas 3D ----------
const LANES: [number, number][] = [[0, 0], [-3.4, 0], [3.4, 0], [-3.4, -6.5], [0, -6.5], [3.4, -6.5]];
const BARS = [0.6, 0.62, 0.66, 0.7, 0.76, 0.86, 1.0, 1.3, 1.9, 3.0, 4.6, 7.2];
const barX = (i: number) => -5 + i * 0.9;
const LIMIT_X = (barX(8) + barX(9)) / 2;
const LOGO = 0.24;
const L = (x: number, y: number) => [(x - 14.5) * LOGO, (25 - y) * LOGO + 1.2] as const;

function World() {
  const f = useCurrentFrame();
  const near = (z: number) => Math.abs(camPose(f).t[2] - z) < 90;
  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 18, 55]} />
      <CameraRig />
      <ambientLight intensity={0.35} />
      <hemisphereLight args={["#9fb4ff", "#0a0c12", 0.55]} />
      <directionalLight position={[6, 12, 8]} intensity={1.6} />
      <Grid
        position={[0, 0, -140]}
        args={[40, 400]}
        cellSize={1}
        cellThickness={0.6}
        cellColor="#1a2440"
        sectionSize={5}
        sectionThickness={1.1}
        sectionColor="#2a3c7a"
        fadeDistance={60}
        fadeStrength={1.5}
        followCamera={false}
        infiniteGrid
      />

      {/* HOOK: 10 servidores salen del piso… y la luz pasa a naranja */}
      {near(ST.hook) && (
        <group position={[0, 0, ST.hook]}>
          <pointLight position={[-6, 5, 4]} color={BLUE} intensity={60} distance={30} />
          <pointLight position={[6, 4, 2]} color={ORANGE} intensity={f >= 30 ? 70 : 0} distance={30} />
          {Array.from({ length: 10 }, (_, i) => {
            const col = i % 5, row = Math.floor(i / 5);
            return (
              <group key={i} position={[-4.4 + col * 2.2, 0, -row * 3]}>
                <Server f={f} from={2 + (row ? 10 : 0) + col * 2} alarm={30 + col * 2} />
              </group>
            );
          })}
        </group>
      )}

      {/* APP + CRASH: una caja y luego 6 */}
      {near(ST.app) && (
        <group position={[0, 0, ST.app]}>
          <pointLight position={[-5, 6, 6]} color={BLUE} intensity={70} distance={35} />
          <pointLight position={[5, 5, -4]} color={ORANGE} intensity={50} distance={30} />
          {LANES.map(([x, z], i) => (i === 0 || f >= S.crash ? <Lane key={i} f={f} from={i === 0 ? S.app + 18 : S.crash + 16 + i * 5} x={x} z={z} /> : null))}
        </group>
      )}

      {/* REDESIGN: barras 3D de espera vs carga */}
      {near(ST.redesign) && (
        <group position={[0, 0, ST.redesign]}>
          <pointLight position={[-6, 6, 6]} color={GREEN} intensity={50} distance={30} />
          <pointLight position={[5, 8, 4]} color={ORANGE} intensity={80} distance={30} />
          {/* ejes */}
          <Rise k={rise(f, S.redesign + 30)} h={0.5}>
            <mesh position={[0, 0.05, 0.8]}>
              <boxGeometry args={[11.6, 0.08, 0.08]} />
              <Glow color={MUTED} i={0.3} />
            </mesh>
          </Rise>
          <Rise k={rise(f, S.redesign + 34, 18)} h={8}>
            <mesh position={[-5.8, 4, 0.8]}>
              <boxGeometry args={[0.08, 8, 0.08]} />
              <Glow color={MUTED} i={0.3} />
            </mesh>
          </Rise>
          {BARS.map((hh, i) => {
            const from = S.redesign + 60 + i * 7;
            const k = rise(f, from, 14);
            const hot = hh > 1.5;
            return (
              <group key={i} position={[barX(i), 0, 0]}>
                <Rise k={k} h={hh}>
                  <mesh position={[0, hh / 2, 0]}>
                    <boxGeometry args={[0.62, hh, 0.62]} />
                    <Glow color={hot ? ORANGE : GREEN} i={hot ? 0.75 : 0.45} />
                  </mesh>
                </Rise>
              </group>
            );
          })}
          {/* bolita que recorre la cima de las barras */}
          {f >= S.redesign + 64 &&
            (() => {
              const t = lin(f, S.redesign + 64, S.redesign + 64 + 7 * 11 + 14) * 11;
              const i = Math.min(10, Math.floor(t)), u = t - i;
              const x = barX(i) + (barX(i + 1) - barX(i)) * u;
              const y = BARS[i] + (BARS[i + 1] - BARS[i]) * u + 0.35;
              return (
                <mesh position={[x, y, 0]} scale={0.28}>
                  <sphereGeometry args={[1, 20, 20]} />
                  <Glow color={t > 8 ? ORANGE : GREEN} i={1.6} />
                </mesh>
              );
            })()}
          {/* plano del límite */}
          {f >= S.redesign + 48 && (
            <Rise k={rise(f, S.redesign + 48, 18)} h={8}>
              <mesh position={[LIMIT_X, 4, 0]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[2.4, 8]} />
                <meshBasicMaterial color={ORANGE} transparent opacity={0.14} side={THREE.DoubleSide} toneMapped={false} />
                <Edges color={ORANGE} />
              </mesh>
            </Rise>
          )}
        </group>
      )}

      {/* ASK: cronómetro (latencia) y pila de cajas (throughput) */}
      {near(ST.ask) && (
        <group position={[0, 0, ST.ask]}>
          <pointLight position={[-5, 5, 5]} color={ORANGE} intensity={60} distance={25} />
          <pointLight position={[5, 5, 5]} color={BLUE} intensity={60} distance={25} />
          <group position={[-1.7, 2.6 + Math.sin(f / 14) * 0.12, 0]} rotation={[0, Math.sin(f / 30) * 0.4, 0]}>
            <Clock f={f * 2} k={rise(f, S.ask + 20, 16)} r={1.2} />
          </group>
          {Array.from({ length: 9 }, (_, i) => {
            const cx = (i % 3) - 1, cy = Math.floor(i / 3);
            return (
              <Rise key={i} k={rise(f, S.ask + 40 + i * 3, 12)} h={1.4} position={[1.9 + cx * 0.85, 0.42 + cy * 0.85, 0]}>
                <RoundedBox args={[0.75, 0.75, 0.75]} radius={0.06}>
                  <Glow color={BLUE} i={0.35 + 0.1 * cy} />
                </RoundedBox>
              </Rise>
            );
          })}
        </group>
      )}

      {/* END: la E de metro en 3D, armada de abajo hacia arriba */}
      {near(ST.end) && (
        <group position={[0, 0, ST.end]}>
          <pointLight position={[-4, 6, 6]} color={BLUE} intensity={50} distance={25} />
          <pointLight position={[4, 3, 6]} color={GREEN} intensity={40} distance={25} />
          <group rotation={[0, interpolate(f, [S.end, S.end + 50], [-0.7, 0], { ...C, easing: Easing.out(Easing.cubic) }) + Math.sin(f / 25) * 0.06, 0]} position={[0, 0.3, 0]}>
            <LogoE f={f} />
          </group>
        </group>
      )}
    </>
  );
}

function LogoE({ f }: { f: number }) {
  const t = S.end;
  const tube = 1.5 * LOGO;
  // tronco: crece desde abajo (y=25) hacia arriba (y=7)
  const kt = interpolate(f, [t + 4, t + 18], [0, 1], { ...C, easing: Easing.out(Easing.cubic) });
  const [bx, by] = L(7.5, 25), [, ty] = L(7.5, 7);
  const len = (ty - by) * kt;
  const br: [number, number, string][] = [[25, 21.5, GREEN], [16, 17.5, ORANGE], [7, 21.5, BLUE]];
  return (
    <group>
      {kt > 0 && (
        <mesh position={[bx, by + len / 2, 0]}>
          <cylinderGeometry args={[tube, tube, Math.max(0.001, len), 24]} />
          <meshStandardMaterial color={INK} roughness={0.3} metalness={0.2} />
        </mesh>
      )}
      {[L(7.5, 25), L(7.5, 7)].map(([x, y], i) =>
        kt > (i ? 0.95 : 0) ? (
          <mesh key={i} position={[x, y, 0]}>
            <sphereGeometry args={[tube, 24, 24]} />
            <meshStandardMaterial color={INK} roughness={0.3} metalness={0.2} />
          </mesh>
        ) : null,
      )}
      {br.map(([y, e, c], i) => {
        const from = t + 14 + i * 7;
        const k = interpolate(f, [from, from + 10], [0, 1], { ...C, easing: Easing.out(Easing.cubic) });
        if (k <= 0) return null;
        const [x1, yy] = L(7.5, y), [x2] = L(e, y);
        const l = (x2 - x1) * k;
        const kr = rise(f, from + 8, 12);
        return (
          <group key={i}>
            <mesh position={[x1 + l / 2, yy, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[tube, tube, Math.max(0.001, l), 24]} />
              <Glow color={c} i={0.55} />
            </mesh>
            {kr > 0 && (
              <group position={[x2, yy, 0]} scale={Math.min(1.12, kr)}>
                <mesh>
                  <torusGeometry args={[3.3 * LOGO, 1.05 * LOGO, 20, 48]} />
                  <Glow color={c} i={0.7} />
                </mesh>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[3.3 * LOGO, 3.3 * LOGO, 0.2, 40]} />
                  <meshStandardMaterial color={BG} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
}

// ---------- texto encima ----------
/** Muestra un bloque de texto solo durante su escena, con un fundido al salir. */
function During({ a, b, children }: { a: number; b: number; children: React.ReactNode }) {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const o = interpolate(f, [b - 10, b - 2], [1, 0], C);
  return <g opacity={o}>{children}</g>;
}

function Tag({ p, text, color, from, size = 40 }: { p: { x: number; y: number }; text: string; color: string; from: number; size?: number }) {
  return <Type text={text} x={Math.max(120, Math.min(960, p.x))} y={p.y} size={size} color={color} from={from} cps={60} weight={900} />;
}

function Overlay() {
  const f = useCurrentFrame();
  const a = S.app, c = S.crash, t = S.redesign, q = S.ask, e = S.end;
  const clockP = project(f, 0, 4.35, ST.app - 1);
  const limP = project(f, LIMIT_X, 8.4, ST.redesign);
  const xAx = project(f, 2.5, -0.9, ST.redesign + 0.8);
  const yAx = project(f, -5.8, 8.6, ST.redesign + 0.8);
  const clk = { x: 290, y: 1250 };
  const box = { x: 790, y: 1250 };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="shadeTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={BG} stopOpacity="0.92" />
          <stop offset="1" stopColor={BG} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="shadeBot" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={BG} stopOpacity="0.95" />
          <stop offset="1" stopColor={BG} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="vig3" cx="0.5" cy="0.5" r="0.75">
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#vig3)" />
      <rect width={W} height={720} fill="url(#shadeTop)" />
      <rect y={H - 620} width={W} height={620} fill="url(#shadeBot)" />

      <During a={0} b={a - 4}>
        <Type text="Le pusiste 10 servidores" x={540} y={330} size={70} color={BLUE} from={2} cps={50} weight={900} />
        <Type text="más a tu app…" x={540} y={425} size={70} from={14} cps={50} />
        <Type text="y NO va más rápido" x={540} y={1540} size={84} color={ORANGE} from={30} cps={40} weight={900} stretch={115} />
        <Type text="¿por qué?" x={540} y={1670} size={80} color={GREEN} from={56} cps={40} />
      </During>

      <During a={a} b={c}>
        <Type text="imagina un supermercado" x={540} y={300} size={64} color={MUTED} from={a + 4} cps={44} />
        <Type text="con una sola caja" x={540} y={400} size={88} color={GREEN} from={a + 16} cps={34} weight={900} />
        <Tag p={{ x: clockP.x, y: clockP.y - 20 }} text="2 min" color={ORANGE} from={a + 44} size={52} />
        <Type text="LATENCIA =" x={540} y={1560} size={72} color={ORANGE} from={a + 84} cps={40} weight={900} />
        <Type text="cuánto tardan en atenderte" x={540} y={1645} size={54} from={a + 94} cps={50} weight={700} stretch={100} />
      </During>

      <During a={c} b={t}>
        <Type text="abres 6 cajas:" x={540} y={300} size={64} color={MUTED} from={c + 2} cps={44} />
        <Type text="30 → 180 clientes/hora" x={540} y={400} size={78} color={BLUE} from={c + 12} cps={40} weight={900} />
        <Type text="THROUGHPUT ↑" x={540} y={1490} size={68} color={BLUE} from={c + 96} cps={40} weight={900} />
        <Type text="= cuántos atiendes por hora" x={540} y={1565} size={48} from={c + 104} cps={50} weight={700} stretch={100} />
        <Type text="pero a cada cliente lo siguen" x={540} y={1670} size={46} color={MUTED} from={c + 126} cps={50} weight={700} stretch={100} />
        <Type text="atendiendo en 2 min" x={540} y={1745} size={56} color={ORANGE} from={c + 136} cps={50} weight={900} />
      </During>

      <During a={t} b={q}>
        <Type text="¿y si llega demasiada gente?" x={540} y={300} size={60} color={MUTED} from={t + 4} cps={50} weight={700} stretch={100} />
        <Type text="la fila se dispara" x={540} y={410} size={92} color={ORANGE} from={t + 18} cps={34} weight={900} />
        <Type text="carga →" x={xAx.x} y={xAx.y} size={36} color={MUTED} mono from={t + 40} cps={60} />
        <Type text="espera ↑" x={Math.max(170, yAx.x)} y={yAx.y} size={36} color={MUTED} mono from={t + 44} cps={60} />
        <Type text="límite" x={limP.x} y={limP.y} size={38} color={ORANGE} mono from={t + 56} />
        <Type text="cuando el sistema llega a su límite," x={540} y={1600} size={44} from={t + 140} cps={60} weight={700} stretch={100} />
        <Type text="la latencia explota" x={540} y={1680} size={60} color={ORANGE} from={t + 154} cps={50} weight={900} />
      </During>

      <During a={q} b={e}>
        <Type text="dos palabras," x={540} y={300} size={64} color={MUTED} from={q + 4} cps={50} weight={700} stretch={100} />
        <Type text="dos cosas distintas" x={540} y={390} size={72} from={q + 14} cps={50} weight={900} />
        <Type text="LATENCIA" x={clk.x} y={clk.y + 30} size={50} color={ORANGE} from={q + 30} cps={40} weight={900} />
        <Type text="qué tan rápido" x={clk.x} y={clk.y + 90} size={38} from={q + 38} cps={50} weight={700} stretch={100} />
        <Type text="te responden" x={clk.x} y={clk.y + 136} size={38} from={q + 44} cps={50} weight={700} stretch={100} />
        <Type text="THROUGHPUT" x={box.x} y={box.y + 30} size={50} color={BLUE} from={q + 54} cps={40} weight={900} />
        <Type text="cuánto aguanta" x={box.x} y={box.y + 90} size={38} from={q + 62} cps={50} weight={700} stretch={100} />
        <Type text="a la vez" x={box.x} y={box.y + 136} size={38} from={q + 68} cps={50} weight={700} stretch={100} />
        <Type text="más rápido →" x={520} y={1660} size={46} color={MUTED} anchor="end" from={q + 96} cps={50} weight={700} stretch={100} />
        <Type text="caché, CDN" x={540} y={1660} size={46} color={GREEN} anchor="start" from={q + 104} cps={50} weight={900} stretch={105} />
        <Type text="más capacidad →" x={520} y={1750} size={46} color={MUTED} anchor="end" from={q + 116} cps={50} weight={700} stretch={100} />
        <Type text="más servidores" x={540} y={1750} size={46} color={GREEN} anchor="start" from={q + 124} cps={50} weight={900} stretch={105} />
      </During>

      <During a={e} b={DURATION_T + 20}>
      </During>
    </svg>
  );
}

/** Cierre igual al del primer video de la lección: la E dibujada en plano, "Escalaibol" y el lema. */
function FinalPlano() {
  const f = useCurrentFrame();
  if (f < S.end + 3) return null;
  const o = interpolate(f, [S.end + 3, S.end + 9], [0, 1], C);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {/* mismo cuadro del video plano: sus frames coinciden con los de este (el cierre empieza en 786 en ambos) */}
      <Sequence from={0} layout="none">
        <Latencia />
      </Sequence>
    </AbsoluteFill>
  );
}

export const Tres: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <ThreeCanvas width={W} height={H} camera={{ fov: FOV, near: 0.1, far: 400, position: [0, 4, 15] }} gl={{ antialias: true }}>
      <World />
    </ThreeCanvas>
    <Overlay />
    <FinalPlano />
  </AbsoluteFill>
);
export { Glow, Steel, Rise, rise, lin, Person, Packets, Clock, V, During, Tag, Counter };
