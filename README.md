# Aprende Sistemas

Sitio para aprender diseño de sistemas, AWS y algoritmos de forma visual e interactiva.

## Arrancar

```bash
npm install
npm run dev
# abre http://localhost:3000/diseno-sistemas/load-balancers
```

## Estructura

```
src/
  app/                      rutas (Next.js App Router)
    page.tsx                portada con las tres rutas
    [track]/page.tsx        índice de lecciones de una ruta
    [track]/[slug]/page.tsx página de lección (carga el .mdx)
  content/<track>/<slug>.mdx  el texto de cada lección (Markdown + componentes)
  components/interactive/   simulaciones (LoadBalancerSim, …)
  components/lesson/        piezas reutilizables: Callout, Quiz
  lib/lessons.ts            registro de rutas y lecciones
  mdx-components.tsx        componentes disponibles en todos los .mdx
```

## Agregar una lección

1. Crea `src/content/<track>/<slug>.mdx`.
2. Añade su entrada en `src/lib/lessons.ts`.
3. Si necesita una simulación nueva, créala en `src/components/interactive/` y regístrala en `src/mdx-components.tsx`.

Cada lección sigue el mismo patrón: el problema, una analogía, la simulación, retos guiados, conceptos, quiz y cómo decirlo en una entrevista.
