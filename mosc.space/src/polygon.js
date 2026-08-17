// Matemática de polígonos compartida — el perímetro de un cuarto es una lista
// de vértices {x,z} en vez de un rectángulo ancho/largo, así soporta formas
// libres (L, etc.) dibujadas a mano en la grilla.

export const GRID_STEP = 0.5

export const snapToGrid = (v) => Math.round(v / GRID_STEP) * GRID_STEP

export const rectPoints = (cx = 0, cz = 0, w = 6, l = 5) => [
  { x: cx - w / 2, z: cz - l / 2 },
  { x: cx + w / 2, z: cz - l / 2 },
  { x: cx + w / 2, z: cz + l / 2 },
  { x: cx - w / 2, z: cz + l / 2 },
]

export const polygonCentroid = (points) => {
  let sx = 0
  let sz = 0
  for (const p of points) {
    sx += p.x
    sz += p.z
  }
  return { x: sx / points.length, z: sz / points.length }
}

// Fórmula del área de Gauss (shoelace).
export const polygonArea = (points) => {
  let sum = 0
  const n = points.length
  for (let i = 0; i < n; i++) {
    const a = points[i]
    const b = points[(i + 1) % n]
    sum += a.x * b.z - b.x * a.z
  }
  return Math.abs(sum) / 2
}

export const polygonPerimeter = (points) => {
  let sum = 0
  const n = points.length
  for (let i = 0; i < n; i++) {
    const a = points[i]
    const b = points[(i + 1) % n]
    sum += Math.hypot(b.x - a.x, b.z - a.z)
  }
  return sum
}

export const polygonBounds = (points) => {
  let minX = Infinity
  let maxX = -Infinity
  let minZ = Infinity
  let maxZ = -Infinity
  for (const p of points) {
    minX = Math.min(minX, p.x)
    maxX = Math.max(maxX, p.x)
    minZ = Math.min(minZ, p.z)
    maxZ = Math.max(maxZ, p.z)
  }
  return { minX, maxX, minZ, maxZ }
}

// Lista de aristas [{a, b}] recorriendo el polígono en orden (última → primera incluida).
export const polygonEdges = (points) => {
  const n = points.length
  const edges = []
  for (let i = 0; i < n; i++) {
    edges.push({ a: points[i], b: points[(i + 1) % n] })
  }
  return edges
}

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

// Punto más cercano sobre el segmento a→b al punto (px,pz), con t en [0,1].
export const closestOnSegment = (px, pz, a, b) => {
  const abx = b.x - a.x
  const abz = b.z - a.z
  const lenSq = abx * abx + abz * abz || 1
  const t = clamp(((px - a.x) * abx + (pz - a.z) * abz) / lenSq, 0, 1)
  return { x: a.x + abx * t, z: a.z + abz * t, t }
}

// rotationY (Three.js, giro sobre Y) tal que el eje local X quede alineado
// con la arista a→b — usado para encajar puertas/ventanas contra la pared.
export const edgeRotationY = (a, b) => {
  const dx = b.x - a.x
  const dz = b.z - a.z
  return Math.atan2(-dz, dx)
}
