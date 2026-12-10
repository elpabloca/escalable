"use client";

import IsoScene, { type IsoEdge, type IsoNode } from "@/components/iso/IsoScene";

const nodes: IsoNode[] = [
  { id: "u1", kind: "user", x: 0, y: -1.4 },
  { id: "u2", kind: "user", x: 0, y: 0 },
  { id: "u3", kind: "user", x: 0, y: 1.4 },
  { id: "lb", kind: "lb", x: 2.8, y: 0, label: "load balancer" },
  { id: "s1", kind: "server", x: 5.4, y: -2.4 },
  { id: "s2", kind: "server", x: 5.4, y: 0 },
  { id: "s3", kind: "server", x: 5.4, y: 2.4 },
  { id: "cache", kind: "cache", x: 7.8, y: -2.3, label: "caché" },
  { id: "q", kind: "queue", x: 7.8, y: 2.3, label: "cola" },
  { id: "db", kind: "db", x: 10.2, y: 0, label: "base de datos" },
];

const edges: IsoEdge[] = [
  { from: "u1", to: "lb", packets: 2 },
  { from: "u2", to: "lb", packets: 2 },
  { from: "u3", to: "lb", packets: 2 },
  { from: "lb", to: "s1", packets: 2, reply: true },
  { from: "lb", to: "s2", packets: 2, reply: true },
  { from: "lb", to: "s3", packets: 2, reply: true },
  { from: "s1", to: "cache", packets: 1 },
  { from: "s2", to: "cache", packets: 1 },
  { from: "s3", to: "q", packets: 1, heavy: true },
  { from: "cache", to: "db", packets: 1 },
  { from: "q", to: "db", packets: 1 },
];

export default function HeroScene() {
  return <IsoScene nodes={nodes} edges={edges} ariaLabel="Arquitectura de ejemplo: usuarios, load balancer, servidores, caché, cola y base de datos con peticiones en movimiento" />;
}
