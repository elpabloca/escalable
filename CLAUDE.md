# Eskeilebol: contexto para Claude

@AGENTS.md
@docs/temario.md

## Qué es este proyecto

Sitio de Juan para aprender diseño de sistemas, AWS y estructuras de datos y algoritmos de forma **muy visual e interactiva**, y a la vez publicar ese contenido como parte de su **portafolio**. Cada lección debe demostrar dominio del tema: explicación precisa, simulación que funcione de verdad y trade-offs bien nombrados.

- Idioma del contenido y de las respuestas: **español**. Términos técnicos en inglés cuando así se usan en la industria (load balancer, sharding, cache-aside…).
- Juan aprende de forma visual: prioriza diagramas animados y simulaciones que se puedan manipular sobre párrafos largos.
- El temario sale de sus tres planes de estudio de 12 semanas (resumen en `docs/temario.md`).

## Stack

- Next.js 16 (App Router, `cacheComponents`), React 19, TypeScript, Tailwind CSS 4.
- Lecciones en MDX con `@next/mdx` (+ `remark-gfm` para tablas). Los plugins de remark/rehype se pasan como strings porque se compila con Turbopack.
- Animación: `motion` (antes Framer Motion), import desde `motion/react`.
- Para diagramas de arquitectura arrastrables usar React Flow (`@xyflow/react`) cuando haga falta.

## Estructura

```
src/lib/lessons.ts               registro de rutas (tracks) y temario completo de cada una
src/lib/progress.ts              progreso del usuario en localStorage (lecciones completadas, quizzes)
src/content/<track>/<slug>.mdx   texto de cada lección
src/components/interactive/      simulaciones ("use client")
src/components/lesson/           Callout, Quiz y otras piezas reutilizables
src/mdx-components.tsx           componentes disponibles en todos los .mdx
src/app/[track]/[slug]/page.tsx  carga dinámica del .mdx
```

Tracks: `diseno-sistemas`, `aws`, `algoritmos`.

## Cómo es una lección

Mismo patrón siempre (ver `src/content/diseno-sistemas/load-balancers.mdx` como referencia):

1. **El problema**: qué duele sin este concepto.
2. **Analogía** cotidiana en un `<Callout type="idea">`.
3. **Simulación** interactiva grande, con leyenda de colores y controles (velocidad, pausa, reiniciar).
4. **Retos guiados** en `<Callout type="reto">`: experimentos concretos en la simulación que llevan a una conclusión.
5. **Conceptos y trade-offs**, con tablas comparativas.
6. **Quiz** (`<Quiz>`) con explicación de cada opción.
7. **Para la entrevista** en `<Callout type="entrevista">`: cómo decirlo en un diseño.
8. **Conexión con AWS** cuando aplique (qué servicio implementa el concepto).

Cada ruta en `src/lib/lessons.ts` lista todas sus lecciones en orden; el número de lección sale de la posición (en el sitio se habla de "lección N", no de semanas). Las que no tienen `slug` salen como "próximamente". Para publicar una: crear el `.mdx` y agregar `slug`, `summary` y `minutes` a su entrada; si tiene simulación nueva, registrar el componente en `src/mdx-components.tsx`. Los `##` de la lección arman su índice lateral, así que cada sección importante debe ser un `##`.

## Reglas para las simulaciones

- Componentes cliente autocontenidos, sin dependencias de red.
- Estado de la simulación en un `ref` mutado en un loop de `requestAnimationFrame`, y una copia (`snapshot`) en estado para renderizar: la regla de lint `react-hooks/refs` prohíbe leer refs durante el render.
- SVG con `viewBox` para que escale; colores consistentes: azul = petición, naranja = pesada, verde = respuesta, rojo = error.
- Deben funcionar en móvil (controles táctiles, nada más ancho que la pantalla).

## Antes de terminar un cambio

```bash
npx eslint src
npm run build
```
