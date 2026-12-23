// Portada (la imagen del grid) del video explicado de escalado: bus vs. flota.
import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Grid } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { Type } from "./Latencia";
import { Bus, Car } from "./Explicado";
import { Person, Counter, Clock } from "./Tres";
import { Rack, Db } from "./Escalado";

const W = 1080, H = 1920;
const VSY = 1230;
const BG = "#070a12", INK = "#e8ecf4", MUTED = "#8a93a8", BLUE = "#4f7bff", ORANGE = "#ff8a00", GREEN = "#12b886";

function Mirar() {
  const { camera } = useThree();
  camera.position.set(0, 3.4, 15.5);
  camera.lookAt(0, 1.6, 0);
  return null;
}

function Escena({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Mirar />
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 16, 40]} />
      <ambientLight intensity={0.4} />
      <hemisphereLight args={["#9fb4ff", "#0a0c12", 0.6]} />
      <directionalLight position={[6, 12, 8]} intensity={1.6} />
      <pointLight position={[-5, 5, 5]} color={BLUE} intensity={90} distance={25} />
      <pointLight position={[5, 5, 5]} color={GREEN} intensity={90} distance={25} />
      <spotLight position={[0, 10, 10]} angle={0.8} penumbra={0.6} intensity={180} distance={35} color="#ffffff" />
      <pointLight position={[0, 3, 8]} color="#dfe6ff" intensity={140} distance={25} />
      <Grid position={[0, 0, 0]} args={[40, 40]} cellSize={1} cellThickness={0.6} cellColor="#1a2440" sectionSize={5} sectionThickness={1.1} sectionColor="#2a3c7a" fadeDistance={30} fadeStrength={1.5} infiniteGrid />
      {children}
    </>
  );
}

function Logo({ x, y, k }: { x: number; y: number; k: number }) {
  const P = (a: number, b: number) => [x + a * k, y + b * k];
  const br: [number, number, string][] = [[7, 21.5, BLUE], [16, 17.5, ORANGE], [25, 21.5, GREEN]];
  const [t1x, t1y] = P(7.5, 7), [, t2y] = P(7.5, 25);
  return (
    <g strokeLinecap="round">
      <line x1={t1x} y1={t1y} x2={t1x} y2={t2y} stroke={INK} strokeWidth={3 * k} />
      {br.map(([yy, e, c], i) => {
        const [a1, b1] = P(7.5, yy), [a2] = P(e, yy);
        return (
          <g key={i}>
            <line x1={a1} y1={b1} x2={a2} y2={b1} stroke={c} strokeWidth={3 * k} />
            <circle cx={a2} cy={b1} r={3.3 * k} fill={BG} stroke={c} strokeWidth={2 * k} />
          </g>
        );
      })}
    </g>
  );
}

type Props = { top: string; a: string; b: string; s1: string; s2: string; children: React.ReactNode };
export const PortadaSerie: React.FC<Props> = ({ top, a, b, s1, s2, children }) => (
  <AbsoluteFill style={{ background: BG }}>
    <ThreeCanvas width={W} height={H} camera={{ fov: 50, near: 0.1, far: 100, position: [0, 4.2, 13.5] }} gl={{ antialias: true }}>
      <Escena>{children}</Escena>
    </ThreeCanvas>
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="pt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={BG} stopOpacity="0.95" />
          <stop offset="1" stopColor={BG} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="pb" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={BG} stopOpacity="0.97" />
          <stop offset="1" stopColor={BG} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={W} height={820} fill="url(#pt)" />
      <rect y={H - 760} width={W} height={760} fill="url(#pb)" />
      <Type text={top} x={540} y={400} size={60} color={MUTED} from={0} cps={200} weight={700} stretch={100} />
      <Type text={a} x={540} y={560} size={150} color={BLUE} from={0} cps={200} weight={900} stretch={115} />
      <Type text={b} x={540} y={720} size={130} color={GREEN} from={0} cps={200} weight={900} stretch={110} />
      <circle cx={540} cy={VSY} r={62} fill={ORANGE} />
      <text x={540} y={VSY + 22} textAnchor="middle" fontFamily="Archivo" fontWeight={900} fontSize={62} fill={BG}>VS</text>
      <Type text={s1} x={540} y={1420} size={58} color={INK} from={0} cps={200} weight={900} stretch={100} />
      <Type text={s2} x={540} y={1500} size={46} color={ORANGE} from={0} cps={200} weight={800} stretch={100} />
      <Logo x={330} y={1660} k={4} />
      <Type text="Escalaibol" x={480} y={1760} size={70} color={INK} anchor="start" from={0} cps={200} weight={900} stretch={115} />
    </svg>
  </AbsoluteFill>
);

export const PortadaEscalado: React.FC = () => (
  <PortadaSerie top="tu app no da más:" a="¿UN BUS" b="o UNA FLOTA?" s1="escalado vertical vs. horizontal" s2="explicado fácil (y el teorema CAP)">
      <group position={[-2.1, 0, 0.4]} rotation={[0, 0.4, 0]} scale={0.68}>
        <Bus f={0} broken={false} />
      </group>
      {[[1.5, 0.9], [2.95, 0.9], [1.5, -1.3], [2.95, -1.3]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, -0.35, 0]} scale={0.62}>
          <Car f={0} broken={false} />
        </group>
      ))}
  </PortadaSerie>
);

// Lección 1: la misma app a otra escala
export const PortadaLeccion1: React.FC = () => (
  <PortadaSerie top="la misma app, otra escala:" a="¿100 USUARIOS" b="o 100 MILLONES?" s1="qué es el diseño de sistemas" s2="explicado fácil, desde cero">
    <group position={[-2.3, 0, 0.6]} rotation={[0, 0.35, 0]}>
      <group position={[-1.0, 0, 1.2]} scale={0.7}>
        <Person k={1} />
      </group>
      <group position={[0.5, 0, 0]} scale={0.85}>
        <Rack f={0} />
      </group>
    </group>
    <group position={[2.3, 0, 0]} rotation={[0, -0.35, 0]}>
      {Array.from({ length: 15 }, (_, i) => (
        <group key={i} position={[-1.3 + (i % 5) * 0.65, 0, 2.0 - Math.floor(i / 5) * 0.55]} scale={0.38}>
          <Person k={1} />
        </group>
      ))}
      {[-1.1, 0, 1.1].map((x, i) => (
        <group key={i} position={[x, 0, -0.4]} scale={0.5}>
          <Rack f={0} />
        </group>
      ))}
      <group position={[0, 0, -2]} scale={0.55}>
        <Db k={1} />
      </group>
    </group>
  </PortadaSerie>
);

// Lección 2: latencia vs. throughput (una caja vs. seis cajas)
export const PortadaLeccion2: React.FC = () => (
  <PortadaSerie top="10 servidores más y no va más rápido:" a="¿MÁS RÁPIDO" b="o MÁS CAJAS?" s1="latencia vs. throughput" s2="explicado fácil, con un supermercado">
    <group position={[-2.3, 0, 0.6]} rotation={[0, 0.35, 0]} scale={0.8}>
      <group position={[-1.75, 0, 0.9]}>
        <Person k={1} />
      </group>
      <Counter k={1} />
      <group position={[0, 2.9, 0]}>
        <Clock f={40} k={1} />
      </group>
    </group>
    <group position={[2.3, 0, 0]} rotation={[0, -0.35, 0]}>
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i} position={[-0.55 + (i % 2) * 1.75, 0, 1.0 - Math.floor(i / 2) * 1.6]} scale={0.5}>
          <group position={[-1.55, 0, 0.6]}>
            <Person k={1} />
          </group>
          <Counter k={1} />
        </group>
      ))}
    </group>
  </PortadaSerie>
);
