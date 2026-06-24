import { create } from 'zustand'

const DEFAULT_POSITION = { x: 0, y: 0.5, z: 0 }
const DEFAULT_ROTATION = { x: 0, y: 0, z: 0 }
const DEFAULT_SCALE = 3
const DEFAULT_COLOR = '#3b82f6'

const createId = () => `mueble-${Date.now()}-${Math.floor(Math.random() * 1000)}`

const normalizeMueble = (item) => {
  const id = item.id ?? createId()

  return {
    id,
    type: item.type,
    glbPath: item.glbPath,
    position: item.position ? { ...item.position } : { ...DEFAULT_POSITION },
    rotation: item.rotation ? { ...item.rotation } : { ...DEFAULT_ROTATION },
    scale:
      item.scale && typeof item.scale === 'object'
        ? { ...item.scale }
        : item.scale ?? DEFAULT_SCALE,
    color: item.color ?? DEFAULT_COLOR,
  }
}

export const useStore = create((set) => ({
  furniture: [
    normalizeMueble({
      id: 'mueble-1',
      type: 'silla',
    }),
  ],
  roomColors: {
    walls: '#f3f4f6',
    floor: '#9a9a9a',
    ceiling: '#e5e7eb',
  },
  selectedId: null,
  addMueble: (item) =>
    set((state) => {
      const normalized = normalizeMueble(item)

      return {
        furniture: [...state.furniture, normalized],
        selectedId: normalized.id,
      }
    }),
  removeMueble: (id) =>
    set((state) => ({
      furniture: state.furniture.filter((item) => item.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
    })),
  updateMueble: (id, updates) =>
    set((state) => ({
      furniture: state.furniture.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    })),
  setRoomColor: (part, color) =>
    set((state) => ({
      roomColors: {
        ...state.roomColors,
        [part]: color,
      },
    })),
  loadRoom: ({ muebles, roomColors }) =>
    set({
      furniture: muebles.map((item) => normalizeMueble(item)),
      roomColors,
      selectedId: null,
    }),
  setSelectedId: (id) => set({ selectedId: id }),
}))
