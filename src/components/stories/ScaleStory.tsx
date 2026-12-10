"use client";

import IsoStepper, { type IsoStep } from "@/components/iso/IsoStepper";
import type { IsoNode } from "@/components/iso/IsoScene";

const users: IsoNode[] = [
  { id: "u1", kind: "user", x: 0, y: -1.4 },
  { id: "u2", kind: "user", x: 0, y: 0 },
  { id: "u3", kind: "user", x: 0, y: 1.4 },
];
const edgesTo = (id: string, extra = {}) => users.map((u) => ({ from: u.id, to: id, packets: 2, ...extra }));

const steps: IsoStep[] = [
  {
    title: "El punto de partida",
    text: "Un servidor con 4 CPU y 16 GB de RAM atiende bien a tus usuarios. Pero el tráfico crece y ya va al 90 % de su capacidad.",
    nodes: [...users, { id: "big", kind: "server", x: 4, y: 0, label: "4 CPU · 16 GB", status: "hot", note: "CPU 90 %" }],
    edges: edgesTo("big"),
  },
  {
    title: "Escalado vertical: una máquina más grande",
    text: "Cambias a 32 CPU y 256 GB. Cero cambios en el código y listo en minutos. Pero el precio crece más rápido que la potencia, existe un tamaño máximo, y sigue siendo una sola máquina.",
    nodes: [...users, { id: "big", kind: "server", x: 4, y: 0, label: "32 CPU · 256 GB", scale: 1.6, note: "$$$$" }],
    edges: edgesTo("big", { reply: true }),
  },
  {
    title: "Si esa máquina falla…",
    text: "Una actualización, un disco dañado o un corte de energía y el 100 % de tus usuarios se queda sin servicio. Es un punto único de falla (SPOF).",
    nodes: [...users, { id: "big", kind: "server", x: 4, y: 0, label: "32 CPU · 256 GB", scale: 1.6, status: "down", note: "100 % caído" }],
    edges: users.map((u) => ({ from: u.id, to: "big", state: "broken" as const })),
  },
  {
    title: "Escalado horizontal: varias máquinas normales",
    text: "Tres servidores de 4 CPU detrás de un load balancer. Para crecer, agregas otro. Exige que tu app no guarde estado en el servidor, pero no tiene techo práctico.",
    nodes: [
      ...users,
      { id: "lb", kind: "lb", x: 3, y: 0, label: "Load balancer" },
      { id: "a", kind: "server", x: 6, y: -2.2, label: "4 CPU" },
      { id: "b", kind: "server", x: 6, y: 0, label: "4 CPU" },
      { id: "c", kind: "server", x: 6, y: 2.2, label: "4 CPU" },
    ],
    edges: [...edgesTo("lb"), { from: "lb", to: "a", reply: true, packets: 2 }, { from: "lb", to: "b", reply: true, packets: 2 }, { from: "lb", to: "c", reply: true, packets: 2 }],
  },
  {
    title: "…y si una falla, el resto sigue",
    text: "Se cae un servidor y pierdes un tercio de la capacidad, no el servicio completo. Por eso los sistemas grandes casi siempre escalan horizontalmente.",
    nodes: [
      ...users,
      { id: "lb", kind: "lb", x: 3, y: 0, label: "Load balancer" },
      { id: "a", kind: "server", x: 6, y: -2.2, label: "4 CPU" },
      { id: "b", kind: "server", x: 6, y: 0, label: "4 CPU", status: "down", note: "caído" },
      { id: "c", kind: "server", x: 6, y: 2.2, label: "4 CPU" },
    ],
    edges: [...edgesTo("lb"), { from: "lb", to: "a", reply: true, packets: 3 }, { from: "lb", to: "b", state: "broken" }, { from: "lb", to: "c", reply: true, packets: 3 }],
  },
];

export default function ScaleStory() {
  return <IsoStepper steps={steps} kicker="Vertical vs horizontal" />;
}
