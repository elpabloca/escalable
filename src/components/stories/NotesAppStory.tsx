"use client";

import IsoStepper, { type IsoStep } from "@/components/iso/IsoStepper";
import type { IsoNode } from "@/components/iso/IsoScene";

const few: IsoNode[] = [{ id: "u2", kind: "user", x: 0, y: 0, label: "100 usuarios" }];
const many: IsoNode[] = [
  { id: "u1", kind: "user", x: 0, y: -1.6 },
  { id: "u2", kind: "user", x: 0, y: 0, label: "100 M usuarios" },
  { id: "u3", kind: "user", x: 0, y: 1.6 },
];

const steps: IsoStep[] = [
  {
    title: "Una app de notas para 100 personas",
    text: "Requisitos: crear, editar y leer notas. Con 100 usuarios basta un servidor y una base de datos. Es barato, fácil de operar y totalmente correcto para esta escala.",
    nodes: [...few, { id: "s1", kind: "server", x: 4, y: 0, label: "Servidor" }, { id: "db", kind: "db", x: 7.5, y: 0, label: "Base de datos" }],
    edges: [
      { from: "u2", to: "s1", reply: true, packets: 2 },
      { from: "s1", to: "db", packets: 1 },
    ],
  },
  {
    title: "Los mismos requisitos, 100 millones de usuarios",
    text: "La app hace exactamente lo mismo, pero ahora el servidor no da abasto y la base de datos recibe más consultas de las que puede responder. El diseño que era correcto ya no lo es.",
    nodes: [
      ...many,
      { id: "s1", kind: "server", x: 4, y: 0, label: "Servidor", status: "hot", note: "CPU 100 %" },
      { id: "db", kind: "db", x: 7.5, y: 0, label: "Base de datos", note: "saturada" },
    ],
    edges: [
      ...many.map((u) => ({ from: u.id, to: "s1", packets: 3, heavy: true })),
      { from: "s1", to: "db", packets: 3, heavy: true },
    ],
  },
  {
    title: "Otro diseño para otra escala",
    text: "Varios servidores detrás de un load balancer, una caché para las notas que más se leen y una réplica de la base de datos para repartir lecturas y no perder datos si una falla. Cada pieza resuelve un problema concreto, y cada una tiene un costo.",
    nodes: [
      ...many,
      { id: "lb", kind: "lb", x: 2.8, y: 0, label: "Load balancer" },
      { id: "a", kind: "server", x: 5.4, y: -2.2 },
      { id: "s1", kind: "server", x: 5.4, y: 0 },
      { id: "c", kind: "server", x: 5.4, y: 2.2 },
      { id: "cache", kind: "cache", x: 8, y: -1.8, label: "Caché" },
      { id: "db", kind: "db", x: 8.6, y: 1, label: "BD principal" },
      { id: "rep", kind: "db", x: 10.6, y: -0.4, label: "Réplica" },
    ],
    edges: [
      ...many.map((u) => ({ from: u.id, to: "lb", packets: 2 })),
      { from: "lb", to: "a", reply: true, packets: 2 },
      { from: "lb", to: "s1", reply: true, packets: 2 },
      { from: "lb", to: "c", reply: true, packets: 2 },
      { from: "a", to: "cache", packets: 1 },
      { from: "s1", to: "cache", packets: 1 },
      { from: "c", to: "db", packets: 1 },
      { from: "db", to: "rep", packets: 1 },
    ],
  },
];

export default function NotesAppStory() {
  return <IsoStepper steps={steps} kicker="Misma app, otra escala" />;
}
