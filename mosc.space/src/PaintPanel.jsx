import { useState } from 'react'
import { Palette, X } from 'lucide-react'
import { useStore } from './store'
import { openingsForRoom, openingArea } from './wallSnap'
import { polygonPerimeter } from './polygon'
import ColorRow from './ColorRow'

const WALL_COLORS = [
  '#eef2f7', '#e7e1d6', '#dfe7e4', '#e8e2ea', '#f3e6e6', '#1f2733',
  '#fdf6e3', '#e1eaf5', '#f0e4d7', '#dce8e0',
]

function Slider({ label, unit, min, max, step, value, onChange }) {
  return (
    <div className="ctrl">
      <div className="ctrl__top">
        <span className="ctrl__label">{label}</span>
        <span className="gauge">
          {value.toFixed(1)} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}

export default function PaintPanel({ open, onClose }) {
  const room = useStore((s) => s.room)
  const furniture = useStore((s) => s.furniture)
  const updateRoom = useStore((s) => s.updateRoom)

  const [coverage, setCoverage] = useState(10) // m² por litro
  const [coats, setCoats] = useState(2)

  if (!open) return null

  if (!room) {
    return (
      <aside className="sheet sheet--left glass">
        <div className="sheet__head">
          <span className="sheet__title">
            <Palette size={18} /> Pintura
          </span>
          <button type="button" className="iconbtn" onClick={onClose} aria-label="Cerrar">
            <X size={16} />
          </button>
        </div>
        <p className="hint">Dibujá tu cuarto primero para calcular la pintura.</p>
      </aside>
    )
  }

  const perimeter = polygonPerimeter(room.points)
  const grossArea = perimeter * room.height
  const openings = openingsForRoom(room, furniture)
  const openingsArea = openings.reduce((sum, f) => sum + openingArea(f), 0)
  const netArea = Math.max(0, grossArea - openingsArea)
  const liters = Math.ceil(((netArea * coats) / coverage) * 2) / 2 // redondea a 0.5 L (tamaño típico de lata)

  return (
    <aside className="sheet sheet--left glass">
      <div className="sheet__head">
        <span className="sheet__title">
          <Palette size={18} /> Pintura
        </span>
        <button type="button" className="iconbtn" onClick={onClose} aria-label="Cerrar">
          <X size={16} />
        </button>
      </div>

      <div className="ctrl">
        <div className="ctrl__top">
          <span className="ctrl__label">Color de pared</span>
        </div>
        <ColorRow
          value={room.wallColor}
          options={WALL_COLORS}
          onChange={(wallColor) => updateRoom({ wallColor })}
        />
      </div>

      <Slider
        label="Rendimiento"
        unit="m²/L"
        min={4}
        max={16}
        step={0.5}
        value={coverage}
        onChange={setCoverage}
      />

      <div className="ctrl">
        <div className="ctrl__top">
          <span className="ctrl__label">Manos</span>
        </div>
        <div className="btn-row">
          <button
            type="button"
            className={`btn ${coats === 1 ? 'btn--active' : ''}`}
            onClick={() => setCoats(1)}
          >
            1 mano
          </button>
          <button
            type="button"
            className={`btn ${coats === 2 ? 'btn--active' : ''}`}
            onClick={() => setCoats(2)}
          >
            2 manos
          </button>
        </div>
      </div>

      <div className="dims">
        Paredes <strong>{grossArea.toFixed(1)}</strong> m² · Puertas/ventanas{' '}
        <strong>-{openingsArea.toFixed(1)}</strong> m²
        <br />
        Área a pintar <strong>{netArea.toFixed(1)}</strong> m²
      </div>

      <div className="dims dims--accent">
        Necesitás <strong>{liters.toFixed(1)} L</strong> de pintura
      </div>

      <p className="hint">
        Perímetro × alto, menos las puertas/ventanas ya encajadas en las paredes de este cuarto,
        × manos de pintura ÷ rendimiento del producto que vayas a comprar.
      </p>
    </aside>
  )
}
