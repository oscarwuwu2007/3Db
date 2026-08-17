// Encaje de puertas/ventanas contra la pared (arista de polígono) más cercana del cuarto.
import { getDef } from './catalog'
import { polygonEdges, closestOnSegment, edgeRotationY } from './polygon'

const SNAP_THRESHOLD = 0.55 // metros: qué tan cerca de la pared hace falta soltar
const ON_WALL_EPS = 0.08 // metros: tolerancia para considerar que un mueble ya está "sobre" una pared

// Dado un punto (px, pz), busca la arista (pared) más cercana del cuarto.
// Devuelve null si no hay cuarto o la pared más cercana está más lejos que SNAP_THRESHOLD.
export const nearestWallSnap = (room, px, pz) => {
  if (!room) return null
  let best = null
  for (const { a, b } of polygonEdges(room.points)) {
    const hit = closestOnSegment(px, pz, a, b)
    const dist = Math.hypot(px - hit.x, pz - hit.z)
    if (!best || dist < best.dist) {
      best = { dist, x: hit.x, z: hit.z, rotationY: edgeRotationY(a, b) }
    }
  }
  return best && best.dist <= SNAP_THRESHOLD ? best : null
}

// Puertas/ventanas ya encajadas en alguna pared del cuarto (para la calculadora de pintura).
export const openingsForRoom = (room, furniture) => {
  if (!room) return []
  const edges = polygonEdges(room.points)
  return furniture.filter((f) => {
    if (f.type !== 'puerta' && f.type !== 'ventana') return false
    return edges.some(({ a, b }) => {
      const hit = closestOnSegment(f.position.x, f.position.z, a, b)
      return Math.hypot(f.position.x - hit.x, f.position.z - hit.z) < ON_WALL_EPS
    })
  })
}

export const openingArea = (item) => {
  const [w, h] = getDef(item.type).footprint
  const s = item.scale ?? 1
  return w * s * (h * s)
}
