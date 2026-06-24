import { create } from 'zustand'
import { getDef } from './catalog'

const uid = (p = 'm') => `${p}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`

const makeRoom = (over = {}) => ({
  id: uid('r'),
  name: 'Cuarto',
  x: 0,
  z: 0,
  width: 6,
  length: 5,
  height: 2.7,
  wallColor: '#eef2f7',
  floorColor: '#cdb89a',
  ...over,
})

// Caja envolvente de todos los cuartos (para encuadrar cámara y limitar muebles).
export const roomsBounds = (rooms) => {
  if (!rooms || !rooms.length) {
    return { minX: -3, maxX: 3, minZ: -2.5, maxZ: 2.5, cx: 0, cz: 0 }
  }
  let minX = Infinity
  let maxX = -Infinity
  let minZ = Infinity
  let maxZ = -Infinity
  for (const r of rooms) {
    minX = Math.min(minX, r.x - r.width / 2)
    maxX = Math.max(maxX, r.x + r.width / 2)
    minZ = Math.min(minZ, r.z - r.length / 2)
    maxZ = Math.max(maxZ, r.z + r.length / 2)
  }
  return { minX, maxX, minZ, maxZ, cx: (minX + maxX) / 2, cz: (minZ + maxZ) / 2 }
}

export const useStore = create((set, get) => ({
  rooms: [makeRoom({ id: 'room-1', name: 'Sala' })],
  selectedRoomId: 'room-1',
  furniture: [],
  selectedId: null,
  orbitEnabled: true,

  setOrbit: (orbitEnabled) => set({ orbitEnabled }),

  // ----- Cuartos -----
  addRoom: () =>
    set((s) => {
      const b = roomsBounds(s.rooms)
      const width = 4
      const length = 4
      const room = makeRoom({
        name: `Cuarto ${s.rooms.length + 1}`,
        width,
        length,
        x: b.maxX + width / 2, // se coloca pegado a la derecha
        z: b.cz,
      })
      return { rooms: [...s.rooms, room], selectedRoomId: room.id }
    }),

  updateRoom: (id, patch) =>
    set((s) => ({
      rooms: s.rooms.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    })),

  removeRoom: (id) =>
    set((s) => {
      if (s.rooms.length <= 1) return s
      const rooms = s.rooms.filter((r) => r.id !== id)
      return {
        rooms,
        selectedRoomId: s.selectedRoomId === id ? rooms[0].id : s.selectedRoomId,
      }
    }),

  selectRoom: (selectedRoomId) => set({ selectedRoomId }),

  // ----- Muebles -----
  addFurniture: (type) => {
    const st = get()
    const def = getDef(type)
    const room = st.rooms.find((r) => r.id === st.selectedRoomId) ?? st.rooms[0]
    const spread = (st.furniture.length % 5) * 0.3
    const id = uid('m')
    set((s) => ({
      furniture: [
        ...s.furniture,
        {
          id,
          type,
          color: def.color,
          position: { x: (room?.x ?? 0) + spread, y: 0, z: (room?.z ?? 0) + spread },
          rotationY: 0,
          scale: 1,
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
      // compatibilidad con guardados viejos (un solo `room`)
      let rooms = Array.isArray(data?.rooms) ? data.rooms : null
      if (!rooms && data?.room) rooms = [makeRoom({ ...data.room, x: 0, z: 0 })]
      if (!rooms || !rooms.length) rooms = [makeRoom({ id: 'room-1', name: 'Sala' })]
      rooms = rooms.map((r) => makeRoom(r)) // normaliza campos faltantes
      return {
        rooms,
        selectedRoomId: rooms[0].id,
        furniture: Array.isArray(data?.furniture) ? data.furniture : [],
        selectedId: null,
      }
    }),
}))
