// Proyección isométrica: el eje X va hacia abajo a la derecha, el eje Y hacia
// abajo a la izquierda y Z hacia arriba. Las coordenadas de entrada están en
// "unidades de grilla"; z está en píxeles.

export const TILE = 46;
const C = Math.cos(Math.PI / 6); // 0.866
const S = 0.5;

export type Pt = { x: number; y: number };

export function iso(gx: number, gy: number, z = 0): Pt {
  const X = gx * TILE;
  const Y = gy * TILE;
  return { x: (X - Y) * C, y: (X + Y) * S - z };
}

export const pts = (list: Pt[]) => list.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

/** Caras visibles de una caja con esquina (gx, gy), tamaño (w, d) y altura h. */
export function boxFaces(gx: number, gy: number, w: number, d: number, h: number) {
  const top = [iso(gx, gy, h), iso(gx + w, gy, h), iso(gx + w, gy + d, h), iso(gx, gy + d, h)];
  const right = [iso(gx + w, gy, 0), iso(gx + w, gy + d, 0), iso(gx + w, gy + d, h), iso(gx + w, gy, h)];
  const left = [iso(gx, gy + d, 0), iso(gx + w, gy + d, 0), iso(gx + w, gy + d, h), iso(gx, gy + d, h)];
  return { top, right, left };
}

/** Radios en pantalla de un círculo de radio r (en grilla) apoyado en el suelo. */
export function ellipseRadii(r: number) {
  return { rx: r * TILE * Math.SQRT2 * C, ry: r * TILE * Math.SQRT2 * S };
}

export function viewBoxFor(points: { x: number; y: number }[], padX = 70, padTop = 120, padBottom = 50) {
  const xs = points.map((p) => iso(p.x, p.y).x);
  const ys = points.map((p) => iso(p.x, p.y).y);
  const minX = Math.min(...xs) - padX;
  const maxX = Math.max(...xs) + padX;
  const minY = Math.min(...ys) - padTop;
  const maxY = Math.max(...ys) + padBottom;
  return `${minX.toFixed(0)} ${minY.toFixed(0)} ${(maxX - minX).toFixed(0)} ${(maxY - minY).toFixed(0)}`;
}

export function floorBounds(nodes: { x: number; y: number }[], margin = 1) {
  return {
    x0: Math.min(...nodes.map((n) => n.x)) - margin,
    x1: Math.max(...nodes.map((n) => n.x)) + margin,
    y0: Math.min(...nodes.map((n) => n.y)) - margin,
    y1: Math.max(...nodes.map((n) => n.y)) + margin,
  };
}

/** viewBox que encuadra el piso completo (con espacio arriba para piezas altas y etiquetas). */
export function sceneViewBox(nodes: { x: number; y: number }[]) {
  const b = floorBounds(nodes);
  const corners = [
    { x: b.x0, y: b.y0 },
    { x: b.x1, y: b.y0 },
    { x: b.x1, y: b.y1 },
    { x: b.x0, y: b.y1 },
  ];
  return viewBoxFor(corners, 4, 70, 4);
}
