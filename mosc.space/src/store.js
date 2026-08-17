import { create } from 'zustand'
import { getDef } from './catalog'
import { rectPoints, polygonCentroid, polygonBounds } from './polygon'

const uid = (p = 'm') => `${p}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`

const makeRoom = (over = {}) => ({
  id: uid('r'),
  name: 'Mi cuarto',
  points: rectPoints(),
  height: 2.7,
  wallColor: '#ffffff',
  floorColor: '#cdb89a',
  floorMaterial: 'madera', // 'madera' (textura) | 'color' (plano, usa floorColor)
  ...over,
})

// Compatibilidad con guardados viejos (rectángulo width/length/x/z, o varios `rooms`).
const migrateRoom = (r) => {
  if (Array.isArray(r?.points) && r.points.length >= 3) return makeRoom(r)
  if (typeof r?.width === 'number' && typeof r?.length === 'number') {
    return makeRoom({ ...r, points: rectPoints(r.x ?? 0, r.z ?? 0, r.width, r.length) })
  }
  return makeRoom(r)
}

export const roomCenter = (room) => polygonCentroid(room.points)

// Caja envolvente del cuarto (para encuadrar cámara, la grilla y limitar muebles).
export const roomBounds = (room) => {
  if (!room) return { minX: -4, maxX: 4, minZ: -3, maxZ: 3, cx: 0, cz: 0 }
  const b = polygonBounds(room.points)
  return { ...b, cx: (b.minX + b.maxX) / 2, cz: (b.minZ + b.maxZ) / 2 }
}

const CLOSE_THRESHOLD = 0.3 // metros: qué tan cerca del primer punto hay que soltar para cerrar el perímetro

export const useStore = create((set, get) => ({
  room: null,
  furniture: [],
  selectedId: null,
  orbitEnabled: true,

  // Botones de +/- zoom (RoomView.jsx): Scene.jsx registra acá las funciones
  // reales apenas monta, porque el zoom lo maneja la cámara/OrbitControls
  // adentro del Canvas y los botones viven afuera, como DOM normal.
  zoomIn: null,
  zoomOut: null,
  setZoomHandlers: (zoomIn, zoomOut) => set({ zoomIn, zoomOut }),

  // ----- Modo dibujo (marcar el perímetro del cuarto sobre la grilla, en 2D) -----
  drawing: false,
  drawPoints: [],

  setOrbit: (orbitEnabled) => set({ orbitEnabled }),

  // Al abrir la app (o "Nuevo proyecto") ya aparece un cuarto cuadrado listo
  // para ajustar — no hace falta dibujarlo a mano. "Rehacer cuarto" sigue
  // ofreciendo el dibujo libre por si quieren una forma distinta.
  createDefaultRoom: () =>
    set({ room: makeRoom(), furniture: [], selectedId: null, drawing: false, drawPoints: [] }),

  startDrawing: () => set({ drawing: true, drawPoints: [], selectedId: null }),

  cancelDrawing: () => set({ drawing: false, drawPoints: [] }),

  // Borra el cuarto actual (y sus muebles) y vuelve a empezar el dibujo desde cero.
  redrawRoom: () =>
    set({ room: null, furniture: [], selectedId: null, drawing: true, drawPoints: [] }),

  // pt: {x,z} ya snapeado a la grilla. Si cae cerca del primer punto, cierra el cuarto.
  addDrawPoint: (pt) => {
    const st = get()
    if (!st.drawing) return
    const pts = st.drawPoints
    if (pts.length >= 3) {
      const first = pts[0]
      if (Math.hypot(pt.x - first.x, pt.z - first.z) < CLOSE_THRESHOLD) {
        get().finishDrawing()
        return
      }
    }
    const last = pts[pts.length - 1]
    if (last && Math.hypot(pt.x - last.x, pt.z - last.z) < 0.01) return // evita puntos duplicados
    set({ drawPoints: [...pts, pt] })
  },

  finishDrawing: () =>
    set((s) => {
      if (s.drawPoints.length < 3) return { drawing: false, drawPoints: [] }
      return { room: makeRoom({ points: s.drawPoints }), drawing: false, drawPoints: [] }
    }),

  // ----- Cuarto -----
  updateRoom: (patch) => set((s) => (s.room ? { room: { ...s.room, ...patch } } : s)),

  // Arrastrar una esquina puntual del perímetro ya cerrado.
  updateRoomPoint: (index, pt) =>
    set((s) =>
      s.room
        ? { room: { ...s.room, points: s.room.points.map((p, i) => (i === index ? pt : p)) } }
        : s,
    ),

  // Mover el cuarto entero (reemplaza todos sus vértices, usado al arrastrarlo).
  setRoomPoints: (points) => set((s) => (s.room ? { room: { ...s.room, points } } : s)),

  // ----- Muebles -----
  addFurniture: (type) => {
    const st = get()
    const def = getDef(type)
    const center = st.room ? roomCenter(st.room) : { x: 0, z: 0 }
    const spread = (st.furniture.length % 5) * 0.3
    const id = uid('m')
    set((s) => ({
      furniture: [
        ...s.furniture,
        {
          id,
          type,
          color: def.color,
          position: { x: center.x + spread, y: 0, z: center.z + spread },
          rotationY: 0,
          scale: 1,
          elevation: def.elevation ?? 0,
        },
      ],
      selectedId: id,
    }))
    return id
  },

  updateFurniture: (id, patch) =>
    set((s) => ({
      furniture: s.furniture.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    })),

  removeFurniture: (id) =>
    set((s) => ({
      furniture: s.furniture.filter((f) => f.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
    })),

  duplicate: (id) => {
    const f = get().furniture.find((x) => x.id === id)
    if (!f) return
    const nid = uid('m')
    set((s) => ({
      furniture: [
        ...s.furniture,
        { ...f, id: nid, position: { ...f.position, x: f.position.x + 0.5, z: f.position.z + 0.5 } },
      ],
      selectedId: nid,
    }))
  },

  select: (selectedId) => set({ selectedId }),
  clearAll: () => set({ furniture: [], selectedId: null }),

  load: (data) =>
    set(() => {
      // compatibilidad con guardados viejos (varios `rooms`)
      let room = data?.room ?? (Array.isArray(data?.rooms) ? data.rooms[0] : null)
      room = room ? migrateRoom(room) : null
      return {
        room,
        furniture: Array.isArray(data?.furniture) ? data.furniture : [],
        selectedId: null,
        drawing: false,
        drawPoints: [],
      }
    }),
}))
