// Lección 3, versión "mejor explicada": una idea por escena, primero la analogía
// cotidiana (un bus más grande vs. una flota de carros con despachador) y después
// el término técnico. Más lento (52 s), con pasos numerados y un resumen al final.
import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Edges, Grid, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { Type, Latencia } from "./Latencia";
import { Glow, Steel, Rise, rise, lin, Person, Packets, V, During, Tag } from "./Tres";
import { Rack, Phone, Tube, Db, CartCube } from "./Escalado";

export const DURATION_X = 1560;
const W = 1080, H = 1920, FOV = 50;
const BG = "#070a12";
const INK = "#e8ecf4";
const MUTED = "#8a93a8";
const BLUE = "#4f7bff";
const ORANGE = "#ff8a00";
const GREEN = "#12b886";
const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.inOut(Easing.cubic);

const S = { hook: 0, vert: 120, vertB: 270, hori: 390, horiB: 540, estado: 690, estadoB: 830, cap: 960, cap2: 1080, recap: 1290, end: 1440 };
const ST = { hook: 0, vert: -70, hori: -140, estado: -210, cap: -280, recap: -350 };
type P3 = [number, number, number];
type Pose = { p: P3; t: P3 };
const add = (a: number[], z: number) => [a[0], a[1], a[2] + z] as P3;

// ---------- cámara ----------
function poseHook(f: number): Pose {
  const a = interpolate(f, [0, S.vert], [-0.5, 0.3], C);
  return { p: add([Math.sin(a) * 17, 7 - lin(f, 0, S.vert) * 1.5, Math.cos(a) * 17], ST.hook), t: add([0, 1.6, 0], ST.hook) };
}
function poseVert(f: number): Pose {
  const k = io(lin(f, S.vert, S.hori));
  return { p: add(V([9, 4.8, 24], [4, 5.8, 23], k), ST.vert), t: add([0, 1.4, 0.5], ST.vert) };
}
function poseHori(f: number): Pose {
  const k = io(lin(f, S.hori, S.estado));
  return { p: add(V([2.5, 10.5, 18], [-2, 10, 17], k), ST.hori), t: add([0, 0.0, -0.8], ST.hori) };
}
function poseEstado(f: number): Pose {
  const k = io(lin(f, S.estado, S.cap));
  return { p: add(V([-1.5, 9, 18], [1.5, 9.5, 17], k), ST.estado), t: add([0, 0.6, -1], ST.estado) };
}
function poseCap(f: number): Pose {
  const k = io(lin(f, S.cap, S.recap));
  return { p: add(V([-2, 7, 21], [2, 7.5, 20], k), ST.cap), t: add([0, 0.4, 0.5], ST.cap) };
}
function poseRecap(f: number): Pose {
  const k = io(lin(f, S.recap, S.end + 60));
  return { p: add(V([0, 16, 20], [0, 18, 16], k), ST.recap), t: add([0, 0, -8], ST.recap) };
}
const POSES: [number, (f: number) => Pose][] = [
  [S.hook, poseHook],
  [S.vert, poseVert],
  [S.hori, poseHori],
  [S.estado, poseEstado],
  [S.cap, poseCap],
  [S.recap, poseRecap],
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

// ---------- vehículos ----------
function Wheels({ xs, z, r }: { xs: number[]; z: number; r: number }) {
  return (
    <>
      {xs.flatMap((x) =>
        [z, -z].map((zz, j) => (
          <mesh key={`${x}${j}`} position={[x, r, zz]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[r, r, 0.22, 20]} />
            <meshStandardMaterial color="#0d0f14" roughness={0.8} />
          </mesh>
        )),
      )}
    </>
  );
}
function Hazard({ f, pos }: { f: number; pos: P3 }) {
  const on = Math.floor(f / 6) % 2 === 0;
  return (
    <mesh position={pos} scale={0.16}>
      <sphereGeometry args={[1, 12, 12]} />
      <Glow color={ORANGE} i={on ? 2 : 0.1} />
    </mesh>
  );
}
/** Bus: largo en x. Base en y=0. */
function Bus({ f, broken }: { f: number; broken: boolean }) {
  const win = broken ? 0.08 : 0.9;
  return (
    <group>
      <RoundedBox args={[4.2, 1.5, 1.5]} radius={0.15} position={[0, 1.1, 0]}>
        <meshStandardMaterial color={BLUE} emissive={BLUE} emissiveIntensity={broken ? 0.12 : 0.38} roughness={0.35} metalness={0.1} toneMapped={false} />
        <Edges color={broken ? ORANGE : "#c9d6ff"} />
      </RoundedBox>
      {/* franja blanca y techo claro para que se lea como bus */}
      <mesh position={[0, 0.72, 0.76]}>
        <planeGeometry args={[4.0, 0.14]} />
        <Glow color={INK} i={broken ? 0.1 : 0.6} />
      </mesh>
      <RoundedBox args={[4.0, 0.12, 1.3]} radius={0.05} position={[0, 1.9, 0]}>
        <meshStandardMaterial color={INK} roughness={0.5} />
      </RoundedBox>
      <mesh position={[2.11, 0.62, 0.5]} rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[0.13, 16]} />
        <Glow color="#fff6c8" i={broken ? 0 : 1.6} />
      </mesh>
      <mesh position={[2.11, 0.62, -0.5]} rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[0.13, 16]} />
        <Glow color="#fff6c8" i={broken ? 0 : 1.6} />
      </mesh>
      {[-1.5, -0.75, 0, 0.75].map((x, i) => (
        <mesh key={i} position={[x, 1.35, 0.76]}>
          <planeGeometry args={[0.6, 0.55]} />
          <Glow color="#eaf0ff" i={win} />
        </mesh>
      ))}
      <mesh position={[2.11, 1.3, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.2, 0.7]} />
        <Glow color="#eaf0ff" i={win} />
      </mesh>
      <Wheels xs={[-1.3, 1.3]} z={0.7} r={0.38} />
      {broken && (
        <>
          <Hazard f={f} pos={[2.12, 0.7, 0.55]} />
          <Hazard f={f} pos={[2.12, 0.7, -0.55]} />
          {[0, 1, 2].map((i) => {
            const t = ((f / 40 + i / 3) % 1);
            return (
              <mesh key={i} position={[2.3 + t * 0.6, 1.8 + t * 2, 0]} scale={0.3 + t * 0.5}>
                <sphereGeometry args={[1, 12, 12]} />
                <meshBasicMaterial color="#59606f" transparent opacity={0.45 * (1 - t)} />
              </mesh>
            );
          })}
        </>
      )}
    </group>
  );
}
/** Carro pequeño visto de lado (largo en x), como el bus. Base en y=0. */
function Car({ f, broken }: { f: number; broken: boolean }) {
  const win = broken ? 0.06 : 0.9;
  return (
    <group>
      <RoundedBox args={[2.0, 0.55, 1.0]} radius={0.14} position={[0, 0.55, 0]}>
        <meshStandardMaterial color={GREEN} emissive={GREEN} emissiveIntensity={broken ? 0.1 : 0.4} roughness={0.35} metalness={0.1} toneMapped={false} />
        <Edges color={broken ? ORANGE : "#c8f5e6"} />
      </RoundedBox>
      <RoundedBox args={[1.1, 0.5, 0.9]} radius={0.12} position={[-0.1, 1.05, 0]}>
        <meshStandardMaterial color={INK} roughness={0.5} />
      </RoundedBox>
      {[-0.36, 0.18].map((x, k) => (
        <mesh key={k} position={[x, 1.06, 0.46]}>
          <planeGeometry args={[0.44, 0.32]} />
          <Glow color="#0f2a40" i={win * 0.2} />
        </mesh>
      ))}
      <mesh position={[1.01, 0.6, 0.3]} rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[0.09, 12]} />
        <Glow color="#fff6c8" i={broken ? 0 : 1.6} />
      </mesh>
      {[-0.62, 0.62].flatMap((x) =>
        [0.5, -0.5].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.27, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.27, 0.27, 0.16, 20]} />
            <meshStandardMaterial color="#0d0f14" roughness={0.8} />
          </mesh>
        )),
      )}
      {broken && (
        <>
          <Hazard f={f} pos={[1.02, 0.7, -0.3]} />
          <Hazard f={f} pos={[-0.1, 1.42, 0]} />
        </>
      )}
    </group>
  );
}

// ---------- mundo ----------
// flota en dos filas: así cada carro se ve de lado y se reconoce
const CARS: [number, number][] = [[-1.6, -0.9], [1.6, -0.9], [-1.6, -3.7], [1.6, -3.7]];
const LB: P3 = [0, 0.7, 2.4];
const BROKEN_CAR = S.horiB + 10;
const BUS_BREAK = S.vertB + 40;

function World() {
  const f = useCurrentFrame();
  const near = (z: number) => Math.abs(camPose(f).t[2] - z) < 90;
  const cpu = interpolate(f, [8, 70], [0.25, 1], { ...C, easing: Easing.in(Easing.quad) });
  const g = io(lin(f, S.vert + 40, S.vert + 100));
  const busS = 0.7 + 0.75 * g;
  const busBroken = f >= BUS_BREAK;
  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 20, 60]} />
      <CameraRig />
      <ambientLight intensity={0.35} />
      <hemisphereLight args={["#9fb4ff", "#0a0c12", 0.55]} />
      <directionalLight position={[6, 12, 8]} intensity={1.6} />
      <Grid position={[0, 0, -170]} args={[40, 460]} cellSize={1} cellThickness={0.6} cellColor="#1a2440" sectionSize={5} sectionThickness={1.1} sectionColor="#2a3c7a" fadeDistance={60} fadeStrength={1.5} followCamera={false} infiniteGrid />

      {/* GANCHO */}
      {near(ST.hook) && (
        <group position={[0, 0, ST.hook]}>
          <pointLight position={[-6, 5, 5]} color={BLUE} intensity={60} distance={30} />
          <pointLight position={[4, 5, 3]} color={ORANGE} intensity={f >= 50 ? 80 : 0} distance={25} />
          <Rise k={rise(f, 2)} h={3}>
            <Rack f={f} state={f >= 50 ? "hot" : "ok"} />
          </Rise>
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
                <group position={[x, 0, z]} rotation={[0, a, 0]}>
                  <Phone k={rise(f, 4 + i * 2, 12)} />
                </group>
                <Packets f={f} from={16 + i * 2} a={[x, 1, z]} b={[0, 1.6, 0.4]} n={2} dur={26 + (i % 3) * 4} />
              </React.Fragment>
            );
          })}
        </group>
      )}

      {/* VERTICAL = un bus más grande */}
      {near(ST.vert) && (
        <group position={[0, 0, ST.vert]}>
          <pointLight position={[-5, 6, 6]} color={BLUE} intensity={70} distance={30} />
          <pointLight position={[5, 6, 3]} color={ORANGE} intensity={busBroken ? 90 : 20} distance={30} />
          <spotLight position={[4, 9, 9]} angle={0.6} penumbra={0.6} intensity={busBroken ? 60 : 160} distance={30} color="#ffffff" />
          <Rise k={rise(f, S.vert + 6)} h={2}>
            <group scale={busS}>
              <Bus f={f} broken={busBroken} />
            </group>
          </Rise>
          {/* techo: no existe un bus infinito */}
          {f >= S.vertB + 4 && (
            <mesh position={[0, 3.0, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={Math.min(1, rise(f, S.vertB + 4, 14))}>
              <planeGeometry args={[8, 4]} />
              <meshBasicMaterial color={ORANGE} transparent opacity={0.16} side={THREE.DoubleSide} toneMapped={false} />
              <Edges color={ORANGE} />
            </mesh>
          )}
          {/* pasajeros esperando */}
          {[-2.2, -1.1, 0, 1.1].map((x, i) => (
            <group key={i} position={[x - 0.6, 0, 5.2]} scale={0.7}>
              <Person k={rise(f, S.vert + 14 + i * 3)} />
            </group>
          ))}
          {!busBroken && <Packets f={f} from={S.vert + 30} a={[-1, 1, 4.9]} b={[0, 1.4, 1.1]} n={3} dur={34} />}
        </group>
      )}

      {/* HORIZONTAL = flota de carros + despachador */}
      {near(ST.hori) && (
        <group position={[0, 0, ST.hori]}>
          <pointLight position={[-6, 6, 6]} color={BLUE} intensity={70} distance={30} />
          <pointLight position={[5, 6, 2]} color={GREEN} intensity={50} distance={30} />
          <spotLight position={[3, 9, 8]} angle={0.7} penumbra={0.6} intensity={140} distance={30} color="#ffffff" />
          {[-1.6, 0, 1.6].map((x, i) => (
            <group key={i} position={[x, 0, 5.6]} scale={0.75}>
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
          {CARS.map(([x, z], i) => (
            <group key={i} position={[x, 0, z]}>
              <Rise k={rise(f, S.hori + 24 + i * 6)} h={1.5}>
                <Car f={f} broken={i === 1 && f >= BROKEN_CAR} />
              </Rise>
            </group>
          ))}
          {[-1.6, 0, 1.6].map((x, i) => (
            <Packets key={i} f={f} from={S.hori + 34 + i * 4} a={[x, 1.0, 5.2]} b={[0, 1, 2.9]} n={1} dur={30} />
          ))}
          {CARS.map(([x, z], i) =>
            i === 1 && f >= BROKEN_CAR ? null : (
              <Packets key={i} f={f} from={S.hori + 50 + i * 6} a={[0, 1, 2.2]} b={[x, 1.4, z + 0.2]} n={1} dur={f >= BROKEN_CAR ? 24 : 32} />
            ),
          )}
        </group>
      )}

      {/* ESTADO: el carrito de compras */}
      {near(ST.estado) && (
        <group position={[0, 0, ST.estado]}>
          <pointLight position={[-5, 6, 6]} color={BLUE} intensity={60} distance={30} />
          <pointLight position={[3, 5, -3]} color={GREEN} intensity={f >= S.estadoB ? 70 : 0} distance={25} />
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
          {f >= S.estado + 24 && f < S.estado + 52 && <Packets f={f} from={S.estado + 24} a={[0, 1.4, 3.8]} b={[-2.4, 1.8, 0.2]} n={1} dur={28} />}
          {f >= S.estado + 80 && f < S.estado + 108 && <Packets f={f} from={S.estado + 80} a={[0, 1.4, 3.8]} b={[2.4, 1.8, 0.2]} n={1} dur={28} />}
          {(() => {
            const m = io(lin(f, S.estadoB + 14, S.estadoB + 38));
            const p = V([-2.4, 3.6, -0.6], [0, 3.1, -4.6], m);
            p[1] += Math.sin(Math.PI * m) * 1.2;
            return (
              <group position={p}>
                <CartCube k={rise(f, S.estado + 50, 12)} />
              </group>
            );
          })()}
          <group position={[2.4, 3.6, -0.6]}>
            {f < S.estadoB + 62 ? <CartCube k={rise(f, S.estado + 106, 10)} empty /> : <CartCube k={rise(f, S.estadoB + 62, 10)} />}
          </group>
          <group position={[0, 0, -4.6]}>
            <Db k={rise(f, S.estadoB + 2)} />
          </group>
          <Tube a={[-2.4, 1.6, -1.2]} b={[-0.8, 1.2, -4.0]} color={GREEN} k={lin(f, S.estadoB + 20, S.estadoB + 32)} r={0.06} />
          <Tube a={[2.4, 1.6, -1.2]} b={[0.8, 1.2, -4.0]} color={GREEN} k={lin(f, S.estadoB + 26, S.estadoB + 38)} r={0.06} />
          {f >= S.estadoB + 44 && <Packets f={f} from={S.estadoB + 44} a={[0.8, 1.2, -4.0]} b={[2.4, 1.6, -1.2]} n={1} dur={18} color={GREEN} />}
        </group>
      )}

      {/* CAP: dos copias del mismo saldo */}
      {near(ST.cap) && (
        <group position={[0, 0, ST.cap]}>
          <pointLight position={[-5, 7, 6]} color={BLUE} intensity={60} distance={30} />
          <pointLight position={[5, 4, 6]} color={ORANGE} intensity={f >= S.cap2 ? 70 : 20} distance={30} />
          {[-2.8, 2.8].map((x, i) => (
            <group key={i} position={[x, 0, 0]}>
              <Db k={rise(f, S.cap + 6 + i * 6)} color={BLUE} />
            </group>
          ))}
          {/* persona que retira en la copia 1, y otra que pregunta en la copia 2 */}
          <group position={[-1.5, 0, 3.4]} scale={0.8}>
            <Person k={rise(f, S.cap2 + 22)} />
          </group>
          <group position={[1.5, 0, 3.4]} scale={0.8}>
            <Person k={rise(f, S.cap2 + 56)} />
          </group>
          {(() => {
            const k = lin(f, S.cap + 16, S.cap + 32);
            const cut = io(lin(f, S.cap2 + 4, S.cap2 + 16));
            const gap = 0.9 * cut;
            return (
              <>
                <Tube a={[-1.8, 1.0, 0]} b={[-gap, 1.0 - cut * 0.35, 0]} color={cut > 0 ? ORANGE : GREEN} k={k} r={0.07} />
                <Tube a={[1.8, 1.0, 0]} b={[gap, 1.0 - cut * 0.35, 0]} color={cut > 0 ? ORANGE : GREEN} k={k} r={0.07} />
                {!cut && k >= 1 && <Packets f={f} from={S.cap + 32} a={[-1.8, 1.0, 0]} b={[1.8, 1.0, 0]} n={2} dur={20} color={GREEN} />}
                {cut > 0 && cut < 1 && (
                  <mesh position={[0, 1.0, 0]} scale={0.5 * Math.sin(Math.PI * cut)}>
                    <sphereGeometry args={[1, 16, 16]} />
                    <Glow color={ORANGE} i={2} />
                  </mesh>
                )}
              </>
            );
          })()}
          {f >= S.cap2 + 30 && f < S.cap2 + 56 && <Packets f={f} from={S.cap2 + 30} a={[-1.5, 1.2, 3.1]} b={[-2.6, 1.8, 0.9]} n={1} dur={26} color={ORANGE} />}
          {f >= S.cap2 + 66 && f < S.cap2 + 92 && <Packets f={f} from={S.cap2 + 66} a={[1.5, 1.2, 3.1]} b={[2.6, 1.8, 0.9]} n={1} dur={26} />}
        </group>
      )}
    </>
  );
}

// ---------- texto ----------
function Overlay() {
  const f = useCurrentFrame();
  const cpuP = project(f, 1.45, 3.6, ST.hook);
  const roof = project(f, 3.2, 3.6, ST.vert);
  const lb = project(f, LB[0], -0.2, ST.hori + LB[2]);
  const s1 = project(f, -2.4, 4.6, ST.estado - 0.6);
  const s2 = project(f, 2.4, 4.6, ST.estado - 0.6);
  const redis = project(f, 0, -0.5, ST.estado - 4.6);
  const d1 = project(f, -2.8, 2.5, ST.cap), d2 = project(f, 2.8, 2.5, ST.cap);
  const d1b = project(f, -2.8, -0.2, ST.cap), d2b = project(f, 2.8, -0.2, ST.cap);
  const cutP = project(f, 0, 1.6, ST.cap);
  const v = S.vert, vb = S.vertB, z = S.hori, zb = S.horiB, e = S.estado, eb = S.estadoB, c = S.cap, c2 = S.cap2, r = S.recap;
  const saldo1 = f >= c2 + 54 ? "$50" : "$100";
  // tarjetas del resumen
  const recap: [string, string, string][] = [
    ["VERTICAL", "una máquina más grande", BLUE],
    ["HORIZONTAL", "más máquinas + load balancer", GREEN],
    ["STATELESS", "los datos del usuario van afuera", ORANGE],
    ["CAP", "si la red falla: dato exacto o respuesta", INK],
  ];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="xTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={BG} stopOpacity="0.92" />
          <stop offset="1" stopColor={BG} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="xBot" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={BG} stopOpacity="0.95" />
          <stop offset="1" stopColor={BG} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="xVig" cx="0.5" cy="0.5" r="0.75">
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#xVig)" />
      <rect width={W} height={720} fill="url(#xTop)" />
      <rect y={H - 640} width={W} height={640} fill="url(#xBot)" />

      {/* GANCHO */}
      <During a={0} b={v - 4}>
        <Type text="Tu app se llenó de usuarios" x={540} y={320} size={64} color={BLUE} from={2} cps={50} weight={900} />
        <Type text="y el servidor ya no da más" x={540} y={410} size={64} from={16} cps={50} />
        <Tag p={{ x: cpuP.x + 40, y: cpuP.y - 10 }} text={f >= 66 ? "CPU 100 %" : "CPU"} color={f >= 56 ? ORANGE : GREEN} from={12} size={42} />
        <Type text="tienes 2 salidas" x={540} y={1600} size={74} color={GREEN} from={70} cps={40} weight={900} />
      </During>

      {/* VERTICAL */}
      <During a={v} b={z}>
        <Type text="salida 1" x={540} y={300} size={50} color={MUTED} from={v + 4} cps={50} weight={700} stretch={100} />
        <Type text="cambiar el carro por un BUS" x={540} y={390} size={66} color={BLUE} from={v + 12} cps={40} weight={900} />
        {f >= vb && <Tag p={{ x: roof.x, y: roof.y - 16 }} text="tope" color={ORANGE} from={vb + 12} size={40} />}
      </During>
      <During a={v} b={vb}>
        <Type text="en tecnología se llama" x={540} y={1530} size={44} color={MUTED} from={v + 104} cps={60} weight={700} stretch={100} />
        <Type text="ESCALADO VERTICAL" x={540} y={1620} size={74} color={BLUE} from={v + 112} cps={40} weight={900} />
        <Type text="más CPU y RAM a la MISMA máquina" x={540} y={1700} size={44} from={v + 124} cps={60} weight={700} stretch={100} />
      </During>
      <During a={vb} b={z}>
        <Type text="✓ es lo más fácil" x={540} y={1500} size={52} color={GREEN} from={vb + 2} cps={50} weight={900} />
        <Type text="✗ hay un tope: no existe un bus infinito" x={540} y={1590} size={44} color={ORANGE} from={vb + 16} cps={60} weight={800} stretch={100} />
        <Type text="✗ si el bus se vara, nadie llega" x={540} y={1670} size={48} color={ORANGE} from={vb + 44} cps={60} weight={900} />
        <Type text="(“único punto de falla”)" x={540} y={1740} size={40} color={MUTED} from={vb + 60} cps={60} weight={700} stretch={100} />
      </During>

      {/* HORIZONTAL */}
      <During a={z} b={e}>
        <Type text="salida 2" x={540} y={300} size={50} color={MUTED} from={z + 4} cps={50} weight={700} stretch={100} />
        <Type text="una FLOTA de carros" x={540} y={390} size={70} color={GREEN} from={z + 12} cps={40} weight={900} />
        <Tag p={{ x: lb.x + 240, y: lb.y - 40 }} text="despachador" color={GREEN} from={z + 30} size={38} />
      </During>
      <During a={z} b={zb}>
        <Type text="y un despachador que reparte los viajes" x={540} y={1470} size={42} from={z + 30} cps={60} weight={700} stretch={100} />
        <Type text="en tecnología:" x={540} y={1560} size={44} color={MUTED} from={z + 84} cps={60} weight={700} stretch={100} />
        <Type text="ESCALADO HORIZONTAL" x={540} y={1645} size={72} color={GREEN} from={z + 92} cps={40} weight={900} />
        <Type text="el despachador = load balancer" x={540} y={1725} size={46} from={z + 108} cps={60} weight={800} stretch={100} />
      </During>
      <During a={zb} b={e}>
        <Type text="✓ si un carro se vara, los otros siguen" x={540} y={1520} size={46} color={GREEN} from={zb + 14} cps={60} weight={900} />
        <Type text="✓ ¿más gente? sumas más carros" x={540} y={1605} size={46} color={GREEN} from={zb + 44} cps={60} weight={900} />
        <Type text="✗ más piezas que coordinar" x={540} y={1690} size={46} color={ORANGE} from={zb + 76} cps={60} weight={900} />
      </During>

      {/* ESTADO */}
      <During a={e} b={c}>
        <Type text="pero hay una trampa:" x={540} y={300} size={54} color={MUTED} from={e + 4} cps={50} weight={700} stretch={100} />
        <Type text="¿dónde queda tu carrito?" x={540} y={395} size={70} color={ORANGE} from={e + 14} cps={40} weight={900} />
        <Tag p={s1} text="servidor 1" color={INK} from={e + 18} size={34} />
        <Tag p={s2} text="servidor 2" color={INK} from={e + 22} size={34} />
        {f < eb + 14 && <Tag p={{ x: s1.x, y: s1.y - 95 }} text="carrito" color={ORANGE} from={e + 52} size={36} />}
        {f < eb + 62 && <Tag p={{ x: s2.x, y: s2.y - 95 }} text="¡vacío!" color={MUTED} from={e + 108} size={36} />}
        {f >= eb && <Tag p={{ x: redis.x, y: redis.y + 60 }} text="Redis (compartido)" color={GREEN} from={eb + 8} size={38} />}
      </During>
      <During a={e} b={eb}>
        <Type text="1. agregas un producto:" x={540} y={1530} size={44} color={MUTED} from={e + 24} cps={60} weight={700} stretch={100} />
        <Type text="se guarda en el servidor 1" x={540} y={1595} size={48} from={e + 34} cps={60} weight={900} />
        <Type text="2. tu siguiente clic cae en el 2:" x={540} y={1680} size={44} color={MUTED} from={e + 80} cps={60} weight={700} stretch={100} />
        <Type text="el carrito sale vacío" x={540} y={1745} size={52} color={ORANGE} from={e + 96} cps={50} weight={900} />
      </During>
      <During a={eb} b={c}>
        <Type text="solución: guardar el carrito afuera," x={540} y={1540} size={46} color={GREEN} from={eb + 10} cps={60} weight={900} />
        <Type text="en un lugar que todos leen" x={540} y={1610} size={46} color={GREEN} from={eb + 24} cps={60} weight={900} />
        <Type text="servidores sin memoria propia" x={540} y={1700} size={42} from={eb + 54} cps={60} weight={700} stretch={100} />
        <Type text="= stateless" x={540} y={1760} size={46} color={MUTED} mono from={eb + 70} cps={40} />
      </During>

      {/* CAP */}
      <During a={c} b={r}>
        <Tag p={{ x: d1.x, y: d1.y - 10 }} text={saldo1} color={f >= c2 + 54 ? ORANGE : INK} from={c + 24} size={52} />
        <Tag p={{ x: d2.x, y: d2.y - 10 }} text="$100" color={INK} from={c + 30} size={52} />
        <Tag p={{ x: d1b.x, y: d1b.y + 50 }} text="copia 1" color={MUTED} from={c + 20} size={34} />
        <Tag p={{ x: d2b.x, y: d2b.y + 50 }} text="copia 2" color={MUTED} from={c + 26} size={34} />
      </During>
      <During a={c} b={c2}>
        <Type text="con varias máquinas," x={540} y={300} size={54} color={MUTED} from={c + 4} cps={50} weight={700} stretch={100} />
        <Type text="tu saldo tiene COPIAS" x={540} y={395} size={70} color={BLUE} from={c + 14} cps={40} weight={900} />
        <Type text="y se avisan los cambios por la red" x={540} y={1560} size={46} from={c + 40} cps={60} weight={700} stretch={100} />
        <Type text="¿qué pasa si la red se corta?" x={540} y={1650} size={52} color={ORANGE} from={c + 76} cps={50} weight={900} />
      </During>
      <During a={c2} b={r}>
        <Type text="se corta la red" x={540} y={300} size={60} color={ORANGE} from={c2 + 4} cps={50} weight={900} />
        <Type text="retiras $50 en la copia 1…" x={540} y={385} size={50} from={c2 + 30} cps={60} weight={700} stretch={100} />
        <Type text="¿qué responde la copia 2?" x={540} y={1440} size={54} from={c2 + 66} cps={50} weight={900} />
        <Type text="C) “espera” → nunca un dato falso" x={540} y={1540} size={44} color={BLUE} from={c2 + 96} cps={60} weight={900} stretch={100} />
        <Type text="bancos, reservar el último asiento" x={540} y={1595} size={36} color={MUTED} from={c2 + 106} cps={60} weight={700} stretch={100} />
        <Type text="A) “$100” → responde, aunque viejo" x={540} y={1675} size={44} color={GREEN} from={c2 + 126} cps={60} weight={900} stretch={100} />
        <Type text="likes, el “visto”" x={540} y={1730} size={36} color={MUTED} from={c2 + 136} cps={60} weight={700} stretch={100} />
        <Type text="esa elección es el teorema CAP" x={540} y={1820} size={40} from={c2 + 166} cps={60} weight={800} stretch={100} />
        {f >= c2 + 4 && <Tag p={cutP} text="✂" color={ORANGE} from={c2 + 6} size={60} />}
      </During>

      {/* RESUMEN */}
      <During a={r} b={S.end}>
        <Type text="en resumen" x={540} y={420} size={60} color={MUTED} from={r + 4} cps={50} weight={700} stretch={100} />
        {recap.map(([a, b, col], i) => {
          const y = 640 + i * 230;
          const k = interpolate(f, [r + 14 + i * 18, r + 26 + i * 18], [0, 1], { ...C, easing: Easing.out(Easing.cubic) });
          return (
            <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 40})`}>
              <rect x={90} y={y - 70} width={900} height={190} rx={28} fill={col} fillOpacity={0.12} stroke={col} strokeWidth={4} />
              <Type text={a} x={540} y={y + 10} size={64} color={col} from={r + 16 + i * 18} cps={40} weight={900} />
              <Type text={b} x={540} y={y + 80} size={42} color={INK} from={r + 22 + i * 18} cps={60} weight={700} stretch={100} />
            </g>
          );
        })}
      </During>
    </svg>
  );
}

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

export const Explicado: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <ThreeCanvas width={W} height={H} camera={{ fov: FOV, near: 0.1, far: 400, position: [0, 4, 15] }} gl={{ antialias: true }}>
      <World />
    </ThreeCanvas>
    <Overlay />
    <FinalPlano />
  </AbsoluteFill>
);
