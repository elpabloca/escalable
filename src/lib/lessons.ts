// Registro central de rutas (tracks) y lecciones.
// Para agregar una lección: crea el .mdx en src/content/<track>/<slug>.mdx
// y añade su entrada aquí.

export type Lesson = {
  slug: string;
  title: string;
  summary: string;
  week: number;
  minutes: number;
};

export type Track = {
  slug: string;
  title: string;
  description: string;
  accent: string; // color CSS del acento de la ruta
  lessons: Lesson[];
};

export const tracks: Track[] = [
  {
    slug: "diseno-sistemas",
    title: "Diseño de sistemas",
    description:
      "Cómo se construyen sistemas que escalan: redes, bases de datos, caché, colas y sistemas distribuidos.",
    accent: "var(--track-diseno)",
    lessons: [
      {
        slug: "fundamentos",
        title: "Fundamentos: pensar en escala",
        summary:
          "Requisitos, latencia y throughput, escalado vertical y horizontal, CAP y estimaciones con una calculadora interactiva.",
        week: 1,
        minutes: 25,
      },
      {
        slug: "load-balancers",
        title: "Load balancers",
        summary:
          "Reparte el tráfico entre servidores, compara algoritmos y mira qué pasa cuando un servidor se cae.",
        week: 2,
        minutes: 20,
      },
    ],
  },
  {
    slug: "aws",
    title: "AWS y la nube",
    description:
      "Los servicios de AWS explicados con diagramas, y cómo practicarlos en local antes de pagar.",
    accent: "var(--track-aws)",
    lessons: [],
  },
  {
    slug: "algoritmos",
    title: "Estructuras de datos y algoritmos",
    description:
      "Arrays, árboles, grafos y algoritmos clásicos, paso a paso y animados.",
    accent: "var(--track-algoritmos)",
    lessons: [],
  },
];

export function getTrack(slug: string) {
  return tracks.find((t) => t.slug === slug);
}

export function getLesson(trackSlug: string, lessonSlug: string) {
  const track = getTrack(trackSlug);
  const lesson = track?.lessons.find((l) => l.slug === lessonSlug);
  return track && lesson ? { track, lesson } : undefined;
}
