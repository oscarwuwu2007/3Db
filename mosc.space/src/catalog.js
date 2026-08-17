// Catálogo de muebles. Cada item es paramétrico (se construye con cajas/cilindros),
// así no dependemos de archivos 3D externos y todo carga al instante.
// footprint = [ancho, alto, profundo] en metros, a escala 1.

export const CATEGORIES = ['Sala', 'Comedor', 'Dormitorio', 'Cocina', 'Baño', 'Oficina', 'Deco']

export const CATALOG = [
  // ----- Sala -----
  { type: 'sofa',           name: 'Sofá',          emoji: '🛋️', cat: 'Sala',       color: '#6b7280', footprint: [2.0, 0.8, 0.9] },
  { type: 'sillon',         name: 'Sillón',        emoji: '🪑', cat: 'Sala',       color: '#8a93a6', footprint: [1.0, 0.8, 0.9] },
  { type: 'mesa_centro',    name: 'Mesa centro',   emoji: '🛎️', cat: 'Sala',       color: '#9c6b3f', footprint: [1.1, 0.4, 0.6] },
  { type: 'tv',             name: 'TV',            emoji: '📺', cat: 'Sala',       color: '#1f2937', footprint: [1.4, 1.4, 0.4] },
  { type: 'lampara',        name: 'Lámpara',       emoji: '💡', cat: 'Sala',       color: '#cbd5e1', footprint: [0.4, 1.6, 0.4] },
  { type: 'alfombra',       name: 'Alfombra',      emoji: '🟫', cat: 'Sala',       color: '#b5651d', footprint: [2.0, 0.04, 1.4] },

  // ----- Comedor -----
  { type: 'mesa_comedor',   name: 'Mesa comedor',  emoji: '🍽️', cat: 'Comedor',    color: '#9c6b3f', footprint: [1.8, 0.78, 1.0] },
  { type: 'silla',          name: 'Silla',         emoji: '🪑', cat: 'Comedor',    color: '#8b5a2b', footprint: [0.5, 0.9, 0.5] },
  { type: 'mesa',           name: 'Mesa',          emoji: '🪵', cat: 'Comedor',    color: '#9c6b3f', footprint: [1.2, 0.78, 0.8] },
  { type: 'taburete',       name: 'Taburete',      emoji: '🥁', cat: 'Comedor',    color: '#7a7a7a', footprint: [0.4, 0.6, 0.4] },

  // ----- Dormitorio -----
  { type: 'cama',           name: 'Cama',          emoji: '🛏️', cat: 'Dormitorio', color: '#7c8aa8', footprint: [1.6, 0.9, 2.0] },
  { type: 'mesa_noche',     name: 'Mesa noche',    emoji: '🗄️', cat: 'Dormitorio', color: '#9c6b3f', footprint: [0.5, 0.45, 0.4] },
  { type: 'armario',        name: 'Armario',       emoji: '🚪', cat: 'Dormitorio', color: '#8a6a44', footprint: [1.2, 2.0, 0.6] },
  { type: 'comoda',         name: 'Cómoda',        emoji: '🗃️', cat: 'Dormitorio', color: '#9c6b3f', footprint: [1.0, 0.9, 0.5] },

  // ----- Cocina -----
  { type: 'refrigerador',   name: 'Refri',         emoji: '🧊', cat: 'Cocina',     color: '#dfe4ea', footprint: [0.7, 1.8, 0.7] },
  { type: 'estufa',         name: 'Estufa',        emoji: '🔥', cat: 'Cocina',     color: '#3a3f47', footprint: [0.6, 0.9, 0.6] },
  { type: 'fregadero',      name: 'Fregadero',     emoji: '🧼', cat: 'Cocina',     color: '#8a6a44', footprint: [1.2, 0.9, 0.6] },
  { type: 'gabinete',       name: 'Gabinete',      emoji: '🧰', cat: 'Cocina',     color: '#8a6a44', footprint: [0.8, 0.9, 0.6] },
  { type: 'isla_cocina',    name: 'Isla',          emoji: '🏝️', cat: 'Cocina',     color: '#7c8aa8', footprint: [1.6, 0.9, 0.9] },
  { type: 'microondas',     name: 'Microondas',    emoji: '🍱', cat: 'Cocina',     color: '#2b2f36', footprint: [0.5, 0.3, 0.35] },
  { type: 'lavadora',       name: 'Lavadora',      emoji: '🧺', cat: 'Cocina',     color: '#e6e9ee', footprint: [0.6, 0.85, 0.6] },

  // ----- Baño -----
  { type: 'inodoro',        name: 'Inodoro',       emoji: '🚽', cat: 'Baño',       color: '#f3f5f7', footprint: [0.45, 0.8, 0.65] },
  { type: 'banera',         name: 'Bañera',        emoji: '🛁', cat: 'Baño',       color: '#eef2f6', footprint: [1.7, 0.6, 0.75] },
  { type: 'lavamanos',      name: 'Lavamanos',     emoji: '🚰', cat: 'Baño',       color: '#eef2f6', footprint: [0.6, 0.9, 0.45] },

  // ----- Oficina -----
  { type: 'escritorio',     name: 'Escritorio',    emoji: '🖥️', cat: 'Oficina',    color: '#8a6a44', footprint: [1.4, 0.75, 0.7] },
  { type: 'silla_oficina',  name: 'Silla oficina', emoji: '💺', cat: 'Oficina',    color: '#2f3338', footprint: [0.6, 1.1, 0.6] },
  { type: 'estanteria',     name: 'Estantería',    emoji: '📚', cat: 'Oficina',    color: '#a87f4f', footprint: [1.0, 1.8, 0.3] },

  // ----- Deco -----
  { type: 'planta',         name: 'Planta',        emoji: '🪴', cat: 'Deco',       color: '#3f7d4f', footprint: [0.5, 1.4, 0.5] },
  { type: 'planta_pequena', name: 'Maceta',        emoji: '🌱', cat: 'Deco',       color: '#4f8d5f', footprint: [0.3, 0.6, 0.3] },
  { type: 'puerta',         name: 'Puerta',        emoji: '🚪', cat: 'Deco',       color: '#9c6b3f', footprint: [0.9, 2.05, 0.16] },
  { type: 'ventana',        name: 'Ventana',       emoji: '🪟', cat: 'Deco',       color: '#9aa3ad', footprint: [1.2, 1.1, 0.12], elevation: 0.95 },
]

export const getDef = (type) => CATALOG.find((c) => c.type === type) ?? CATALOG[0]
