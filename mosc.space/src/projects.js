// Varios diseños guardados en localStorage (sin backend, cada navegador guarda los suyos).
const KEY = 'estancia-proyectos'

const uid = () => `p-${Date.now()}-${Math.floor(Math.random() * 1e6)}`

export const listProjects = () => {
  try {
    const raw = localStorage.getItem(KEY)
    const arr = raw ? JSON.parse(raw) : []
    return Array.isArray(arr) ? arr.sort((a, b) => b.updatedAt - a.updatedAt) : []
  } catch {
    return []
  }
}

const persist = (projects) => localStorage.setItem(KEY, JSON.stringify(projects))

// Si ya existe `id`, actualiza ese proyecto; si no, crea uno nuevo. Devuelve el id final.
export const saveProject = ({ id, name, rooms, furniture }) => {
  const projects = listProjects()
  const idx = id ? projects.findIndex((p) => p.id === id) : -1
  const entry = {
    id: idx >= 0 ? id : uid(),
    name: name?.trim() || 'Sin título',
    updatedAt: Date.now(),
    data: { rooms, furniture },
  }
  if (idx >= 0) projects[idx] = entry
  else projects.unshift(entry)
  persist(projects)
  return entry.id
}

export const renameProject = (id, name) => {
  const projects = listProjects()
  const p = projects.find((p) => p.id === id)
  if (p && name?.trim()) {
    p.name = name.trim()
    persist(projects)
  }
}

export const deleteProject = (id) => {
  persist(listProjects().filter((p) => p.id !== id))
}
