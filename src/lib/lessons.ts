// Registro central de rutas (tracks) y su temario.
//
// Cada ruta lista TODAS sus lecciones en orden; el número de lección sale de
// la posición en la lista. Una lección está publicada cuando tiene `slug`,
// `summary` y `minutes`; si no, aparece como "próximamente" en la ruta.
//
// Para publicar una lección: crea src/content/<track>/<slug>.mdx y agrega
// esos tres campos a su entrada.

type BaseLesson = {
  title: string;
  /** Conceptos, servicios o problemas que cubre (se muestran como etiquetas). */
  topics: string[];
  /** Sistemas que se diseñan como práctica en la lección (p. ej. "URL Shortener"). */
  designs?: string[];
  /** Línea extra opcional, p. ej. "Concepto de diseño: disponibilidad". */
  note?: string;
};

export type PublishedLesson = BaseLesson & {
  slug: string;
  summary: string;
  minutes: number;
};

export type Lesson = BaseLesson | PublishedLesson;

export type Track = {
  slug: string;
  title: string;
  description: string;
  accent: string; // color CSS del acento de la ruta
  /** Cómo se llaman las etiquetas de `topics` en esta ruta. */
  topicsLabel: string;
  lessons: Lesson[];
};

export const tracks: Track[] = [
  {
    slug: "diseno-sistemas",
    title: "Diseño de sistemas",
    description:
      "Cómo se construyen sistemas que escalan: redes, bases de datos, caché, colas y sistemas distribuidos.",
    accent: "var(--track-diseno)",
    topicsLabel: "Conceptos",
    lessons: [
      {
        slug: "que-es-diseno-de-sistemas",
        title: "Qué es el diseño de sistemas",
        summary:
          "Qué significa diseñar un sistema, cómo cambia el diseño con la escala, cómo es una entrevista fase por fase y la diferencia entre consistencia eventual y fuerte.",
        minutes: 35,
        topics: ["Trade-offs", "Escala", "Formato de la entrevista", "Qué evalúan", "Consistencia eventual y fuerte"],
        note: "Ejercicio: requisitos de Instagram.",
      },
      {
        slug: "latencia-y-throughput",
        title: "Latencia y throughput",
        summary:
          "Cuánto tarda una petición y cuántas atiendes por segundo: por qué no son lo mismo, qué pasa al llegar al límite, percentiles y los números de latencia que conviene saber.",
        minutes: 35,
        topics: ["Latencia", "Throughput", "Saturación", "Lotes", "Percentiles p50 y p99", "Unidades de tiempo"],
        note: "Ejercicio: ¿latencia o throughput? Pagos contra logs.",
      },
      {
        slug: "escalado-y-cap",
        title: "Escalado vertical y horizontal, y CAP",
        summary:
          "Qué hacer cuando un servidor ya no da abasto: una máquina más grande o más máquinas, por qué los servidores deben ser sin estado y qué elegir cuando la red entre copias falla.",
        minutes: 35,
        topics: ["Escalado vertical", "Escalado horizontal", "Servidores sin estado", "Teorema CAP", "Consistencia vs disponibilidad"],
        note: "Ejercicio: el carrito que desaparece y C o A para boletas, YouTube y Nequi.",
      },
      {
        slug: "estimaciones",
        title: "Estimaciones back-of-the-envelope",
        summary:
          "Cuentas rápidas con números redondos para saber el tamaño de un sistema antes de diseñarlo, el ejemplo completo de Instagram y una calculadora para practicar.",
        minutes: 35,
        topics: ["1 día ≈ 100 000 s", "Unidades de almacenamiento", "Pico vs promedio", "Relación lectura/escritura", "De números a decisiones"],
        note: "Ejercicio: la estimación de Twitter.",
      },
      {
        slug: "fundamentos",
        title: "Fundamentos: pensar en escala",
        summary:
          "Requisitos, latencia y throughput, escalado vertical y horizontal, CAP y estimaciones con una calculadora interactiva.",
        minutes: 25,
        topics: ["Requisitos funcionales y no funcionales", "Latencia vs throughput", "Escalado vertical y horizontal", "CAP", "Estimaciones"],
        note: "Práctica: la plantilla de entrevista que usarás en cada diseño.",
      },
      {
        slug: "load-balancers",
        title: "Load balancers",
        summary:
          "Reparte el tráfico entre servidores, compara algoritmos y mira qué pasa cuando un servidor se cae.",
        minutes: 20,
        topics: ["Algoritmos de reparto", "Health checks", "Capa 4 vs capa 7"],
      },
      {
        title: "Redes: HTTP, TCP y DNS",
        topics: ["HTTP y TLS", "TCP vs UDP", "DNS", "Reverse proxy", "REST"],
        designs: ["URL Shortener"],
      },
      {
        title: "APIs y tiempo real",
        topics: ["GraphQL", "gRPC", "Polling y long polling", "SSE y WebSockets", "API Gateway"],
        designs: ["Pastebin"],
      },
      {
        title: "Bases de datos I: modelos e índices",
        topics: ["SQL vs NoSQL", "Índices B-tree vs LSM-tree", "ACID y aislamiento", "Normalización"],
        designs: ["URL Shortener"],
        note: "Retomas el URL Shortener y justificas qué base de datos usar.",
      },
      {
        title: "Bases de datos II: replicación y sharding",
        topics: ["Replicación", "Sharding por rango vs por hash", "Consistent hashing"],
        designs: ["Almacenamiento de archivos (Dropbox)"],
      },
      {
        title: "Caché y CDN",
        topics: ["Cache-aside", "Write-through y write-behind", "LRU, LFU y TTL", "Redis", "CDN push vs pull"],
        designs: ["Rate limiter"],
      },
      {
        title: "Sistemas distribuidos",
        topics: ["Fallos parciales", "Relojes", "CAP y PACELC", "Consistencia fuerte vs eventual", "Raft", "Quórums"],
        designs: ["Chat (WhatsApp)"],
      },
      {
        title: "Colas y eventos",
        topics: ["Queues vs pub/sub", "Kafka", "Semánticas de entrega", "Idempotencia", "Dead letter queues"],
        designs: ["Sistema de notificaciones"],
      },
      {
        title: "Microservicios",
        topics: ["Service discovery", "Circuit breaker", "Bulkhead", "Sagas", "CQRS", "Event sourcing"],
        designs: ["E-commerce"],
      },
      {
        title: "Confiabilidad y seguridad",
        topics: ["Failover", "Retries con backoff y jitter", "JWT, OAuth y OIDC", "Logs, métricas y trazas", "SLI, SLO y SLA"],
        designs: ["Job scheduler distribuido"],
      },
      {
        title: "Integradora: news feed y video",
        topics: ["Fan-out on write vs on read", "Transcoding", "CDN"],
        designs: ["News feed", "YouTube"],
      },
      {
        title: "Integradora: geolocalización",
        topics: ["Geohash", "Quadtree", "Matching en tiempo real"],
        designs: ["Uber"],
        note: "Cierra con simulacros de entrevista completos.",
      },
    ],
  },
  {
    slug: "aws",
    title: "AWS y la nube",
    description:
      "Los servicios de AWS explicados con diagramas, y cómo practicarlos en local antes de pagar.",
    accent: "var(--track-aws)",
    topicsLabel: "Servicios",
    lessons: [
      {
        title: "Fundamentos de la nube",
        topics: ["Regiones y zonas de disponibilidad", "Responsabilidad compartida", "Precios", "AWS CLI", "S3 estático"],
        note: "Concepto de diseño: disponibilidad",
      },
      {
        title: "Identidad y seguridad",
        topics: ["IAM", "Identity Center", "KMS", "Secrets Manager"],
        note: "Concepto de diseño: autenticación y autorización",
      },
      {
        title: "Redes en AWS",
        topics: ["VPC", "Subredes y rutas", "Internet Gateway y NAT", "Security Groups y NACL", "Route 53"],
        note: "Concepto de diseño: DNS y aislamiento",
      },
      {
        title: "Cómputo y escalado",
        topics: ["EC2", "Auto Scaling Groups", "ALB"],
        note: "Concepto de diseño: escalado horizontal y load balancers",
      },
      {
        title: "Almacenamiento y CDN",
        topics: ["S3", "EFS", "CloudFront"],
        note: "Concepto de diseño: CDN",
      },
      {
        title: "Bases de datos y caché",
        topics: ["RDS", "Aurora", "DynamoDB", "ElastiCache"],
        note: "Concepto de diseño: replicación, particionado y caché",
      },
      {
        title: "Serverless y mensajería",
        topics: ["Lambda", "API Gateway", "SQS", "SNS", "EventBridge", "Step Functions"],
        note: "Concepto de diseño: colas y pub/sub",
      },
      {
        title: "Contenedores",
        topics: ["Docker", "ECR", "ECS Fargate"],
        note: "Concepto de diseño: servicios sin estado",
      },
      {
        title: "Kubernetes",
        topics: ["Pods y Deployments", "Services e Ingress", "EKS"],
        note: "Concepto de diseño: orquestación",
      },
      {
        title: "Infraestructura como código",
        topics: ["Terraform", "CloudFormation", "CDK"],
        note: "Concepto de diseño: entornos reproducibles",
      },
      {
        title: "CI/CD",
        topics: ["GitHub Actions con OIDC", "Rolling", "Blue/green", "Canary"],
        note: "Concepto de diseño: despliegues sin caída",
      },
      {
        title: "Observabilidad y costos",
        topics: ["CloudWatch", "X-Ray", "CloudTrail", "Cost Explorer", "Well-Architected"],
        note: "Concepto de diseño: SLO y costo",
      },
    ],
  },
  {
    slug: "algoritmos",
    title: "Estructuras de datos y algoritmos",
    description:
      "Arrays, árboles, grafos y algoritmos clásicos, paso a paso y animados.",
    accent: "var(--track-algoritmos)",
    topicsLabel: "Problemas",
    lessons: [
      { title: "Big-O, arreglos y hashing", topics: ["Two Sum", "Group Anagrams", "Top K Frequent"] },
      { title: "Two pointers y sliding window", topics: ["3Sum", "Container With Most Water", "Longest Substring Without Repeating"] },
      { title: "Stack y binary search", topics: ["Valid Parentheses", "Daily Temperatures", "Koko Eating Bananas"] },
      { title: "Linked lists", topics: ["Reverse Linked List", "Linked List Cycle", "LRU Cache"] },
      { title: "Árboles I: DFS", topics: ["Invert Binary Tree", "Max Depth", "Diameter of Binary Tree"] },
      { title: "Árboles II: BFS y BST", topics: ["Level Order Traversal", "Validate BST", "Kth Smallest in a BST"] },
      { title: "Heaps y tries", topics: ["Kth Largest", "Find Median from Data Stream", "Implement Trie"] },
      { title: "Backtracking", topics: ["Subsets", "Permutations", "Combination Sum", "N-Queens"] },
      { title: "Grafos", topics: ["Number of Islands", "Rotting Oranges", "Course Schedule", "Union-find"] },
      { title: "Programación dinámica 1-D", topics: ["Climbing Stairs", "House Robber", "Coin Change", "LIS"] },
      { title: "Programación dinámica 2-D y greedy", topics: ["Unique Paths", "LCS", "Edit Distance", "Kadane", "Jump Game"] },
      { title: "Intervalos y grafos avanzados", topics: ["Merge Intervals", "Dijkstra", "Prim y Kruskal"] },
    ],
  },
];

export function isPublished(lesson: Lesson): lesson is PublishedLesson {
  return "slug" in lesson;
}

/** Identificador estable de una lección, usado para guardar el progreso. */
export function lessonId(trackSlug: string, lessonSlug: string) {
  return `${trackSlug}/${lessonSlug}`;
}

export function getTrack(slug: string) {
  return tracks.find((t) => t.slug === slug);
}

/** Lecciones publicadas de una ruta, con su número dentro del temario. */
export function publishedLessons(track: Track) {
  return track.lessons.flatMap((lesson, i) => (isPublished(lesson) ? [{ lesson, number: i + 1 }] : []));
}

export function getLesson(trackSlug: string, lessonSlug: string) {
  const track = getTrack(trackSlug);
  if (!track) return undefined;
  const index = track.lessons.findIndex((l) => isPublished(l) && l.slug === lessonSlug);
  if (index === -1) return undefined;

  const published = publishedLessons(track);
  const pos = published.findIndex((p) => p.number === index + 1);
  // La siguiente en el temario, aunque todavía no esté publicada.
  const upcoming = track.lessons[index + 1];

  return {
    track,
    lesson: track.lessons[index] as PublishedLesson,
    number: index + 1,
    prev: published[pos - 1],
    next: published[pos + 1],
    upcoming: upcoming && !isPublished(upcoming) ? { lesson: upcoming, number: index + 2 } : undefined,
  };
}

/** Una lección vista como estación de la línea de su ruta. */
export type Station = {
  number: number;
  title: string;
  /** Id de progreso; solo las publicadas lo tienen. */
  id?: string;
  /** A dónde lleva la estación, si es un enlace. */
  href?: string;
};

/**
 * Estaciones de una ruta. `link` decide el enlace: "lesson" lleva a las
 * publicadas y a la ruta para las demás; "anchor" baja a la tarjeta de la
 * lección en la página de la ruta; "none" no enlaza (p. ej. dentro de otra tarjeta-enlace).
 */
export function stations(track: Track, link: "lesson" | "anchor" | "none" = "none"): Station[] {
  return track.lessons.map((lesson, i) => {
    const number = i + 1;
    const published = isPublished(lesson);
    const href =
      link === "none"
        ? undefined
        : link === "lesson" && published
          ? `/${track.slug}/${lesson.slug}`
          : `/${track.slug}#leccion-${number}`;
    return { number, title: lesson.title, id: published ? lessonId(track.slug, lesson.slug) : undefined, href };
  });
}
