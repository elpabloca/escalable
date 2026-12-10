"use client";

import IsoStepper, { type IsoStep } from "@/components/iso/IsoStepper";
import type { IsoNode } from "@/components/iso/IsoScene";

const users: IsoNode[] = [
  { id: "u1", kind: "user", x: 0, y: -1.6 },
  { id: "u2", kind: "user", x: 0, y: 0 },
  { id: "u3", kind: "user", x: 0, y: 1.6 },
];
const S1: IsoNode = { id: "s1", kind: "server", x: 6, y: 0, label: "Servidor 1" };
const S2: IsoNode = { id: "s2", kind: "server", x: 6, y: -2.6, label: "Servidor 2" };
const S3: IsoNode = { id: "s3", kind: "server", x: 6, y: 2.6, label: "Servidor 3" };
const LB: IsoNode = { id: "lb", kind: "lb", x: 3, y: 0, label: "Load balancer" };
const DB: IsoNode = { id: "db", kind: "db", x: 9, y: -1.4, label: "Base de datos" };
const REDIS: IsoNode = { id: "redis", kind: "cache", x: 9, y: 1.8, label: "Redis" };

const toLB = users.map((u) => ({ from: u.id, to: "lb", packets: 2 }));

const steps: IsoStep[] = [
  {
    title: "Todo empieza con un servidor",
    text: "Un usuario, una máquina. La app, la sesión y los datos viven en el mismo lugar. Es simple y barato, y para empezar es la decisión correcta.",
    nodes: [users[1], { ...S1, label: "Servidor" }],
    edges: [{ from: "u2", to: "s1", reply: true, packets: 2 }],
  },
  {
    title: "Llega el tráfico",
    text: "Los usuarios se multiplican por 10. La CPU llega al 100 %, las peticiones hacen fila y las respuestas tardan segundos.",
    nodes: [...users, { ...S1, label: "Servidor", status: "hot", note: "CPU 100 %" }],
    edges: users.map((u) => ({ from: u.id, to: "s1", packets: 3, heavy: true })),
  },
  {
    title: "Opción 1: una máquina más grande",
    text: "Escalado vertical: más CPU y más RAM. Funciona rápido y sin cambiar código, pero tiene techo, cada salto cuesta más, y si esa máquina cae, cae todo.",
    nodes: [...users, { ...S1, label: "Servidor XL", scale: 1.45, note: "un solo punto de falla" }],
    edges: users.map((u) => ({ from: u.id, to: "s1", packets: 2, reply: true })),
  },
  {
    title: "Opción 2: más máquinas",
    text: "Escalado horizontal: tres servidores iguales. Ahora sí hay capacidad y redundancia… pero los usuarios solo conocen una dirección. ¿A cuál le hablan?",
    nodes: [...users.map((u) => (u.id === "u2" ? { ...u, label: "¿A cuál?" } : u)), S1, S2, S3],
    edges: [],
  },
  {
    title: "Entra el load balancer",
    text: "Una sola puerta de entrada recibe todas las peticiones y las reparte entre los servidores. Los usuarios no saben cuántos servidores hay detrás.",
    nodes: [...users, LB, S1, S2, S3],
    edges: [
      ...toLB,
      { from: "lb", to: "s1", reply: true, packets: 2 },
      { from: "lb", to: "s2", reply: true, packets: 2 },
      { from: "lb", to: "s3", reply: true, packets: 2 },
    ],
  },
  {
    title: "Un servidor se cae",
    text: "El load balancer hace health checks cada pocos segundos. Cuando el servidor 2 deja de responder, lo saca de la rotación y el tráfico sigue por los otros dos.",
    nodes: [...users, LB, S1, { ...S2, status: "down", note: "health check falló" }, S3],
    edges: [
      ...toLB,
      { from: "lb", to: "s1", reply: true, packets: 3 },
      { from: "lb", to: "s2", state: "broken" },
      { from: "lb", to: "s3", reply: true, packets: 3 },
    ],
  },
  {
    title: "Servidores sin estado",
    text: "Para que cualquier servidor pueda atender a cualquier usuario, el estado sale de ellos: los datos van a la base de datos y las sesiones a Redis. Así puedes agregar o quitar servidores sin miedo.",
    nodes: [...users, LB, S1, S2, S3, DB, REDIS],
    edges: [
      ...toLB,
      { from: "lb", to: "s1", packets: 2 },
      { from: "lb", to: "s2", packets: 2 },
      { from: "lb", to: "s3", packets: 2 },
      { from: "s1", to: "db", packets: 1 },
      { from: "s2", to: "db", packets: 1 },
      { from: "s3", to: "redis", packets: 1 },
      { from: "s1", to: "redis", packets: 1 },
    ],
  },
];

export default function ScalingStory() {
  return <IsoStepper steps={steps} kicker="De 1 a N servidores" />;
}
