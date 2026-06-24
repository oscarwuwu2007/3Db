import { useStore } from './store'
import ColorRow from './ColorRow'

const WALL_COLORS = ['#eef2f7', '#e7e1d6', '#dfe7e4', '#e8e2ea', '#f3e6e6', '#1f2733']
const FLOOR_COLORS = ['#cdb89a', '#b5895f', '#8a8f99', '#d8d2c4', '#7a6a58', '#3f4750']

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

export default function RoomPanel({ open, onClose }) {
  const rooms = useStore((s) => s.rooms)
  const selectedRoomId = useStore((s) => s.selectedRoomId)
  const selectRoom = useStore((s) => s.selectRoom)
  const addRoom = useStore((s) => s.addRoom)
  const removeRoom = useStore((s) => s.removeRoom)
  const updateRoom = useStore((s) => s.updateRoom)

  if (!open) return null
  const room = rooms.find((r) => r.id === selectedRoomId) ?? rooms[0]

  return (
    <aside className="sheet sheet--left glass">
      <div className="sheet__head">
        <span className="sheet__title">⌗ Cuartos</span>
        <button type="button" className="iconbtn" onClick={onClose} aria-label="Cerrar">
          ✕
        </button>
      </div>

      <div className="rooms">
        {rooms.map((r) => (
          <button
            key={r.id}
            type="button"
            className={`room-row ${r.id === selectedRoomId ? 'room-row--active' : ''}`}
            onClick={() => selectRoom(r.id)}
          >
            <span className="room-dot" style={{ background: r.floorColor }} />
            <span className="room-row__name">{r.name}</span>
            <span className="room-row__size">
              {r.width.toFixed(1)}×{r.length.toFixed(1)}
            </span>
          </button>
        ))}
        <button type="button" className="add-room" onClick={addRoom}>
          + Añadir cuarto
        </button>
      </div>

      <div className="sheet__sep" />

      <label className="ctrl">
        <span className="ctrl__label">Nombre</span>
        <input
          type="text"
          className="tinput"
          value={room.name}
          maxLength={24}
          onChange={(e) => updateRoom(room.id, { name: e.target.value })}
        />
      </label>

      <Slider label="Ancho" unit="m" min={2} max={12} step={0.1} value={room.width}
        onChange={(width) => updateRoom(room.id, { width })} />
      <Slider label="Largo" unit="m" min={2} max={12} step={0.1} value={room.length}
        onChange={(length) => updateRoom(room.id, { length })} />
      <Slider label="Alto" unit="m" min={2} max={4} step={0.1} value={room.height}
        onChange={(height) => updateRoom(room.id, { height })} />

      <Slider label="Posición ←→" unit="m" min={-12} max={12} step={0.1} value={room.x}
        onChange={(x) => updateRoom(room.id, { x })} />
      <Slider label="Posición ↑↓" unit="m" min={-12} max={12} step={0.1} value={room.z}
        onChange={(z) => updateRoom(room.id, { z })} />

      <div className="ctrl">
        <div className="ctrl__top">
          <span className="ctrl__label">Paredes</span>
        </div>
        <ColorRow value={room.wallColor} options={WALL_COLORS}
          onChange={(wallColor) => updateRoom(room.id, { wallColor })} />
      </div>

      <div className="ctrl">
        <div className="ctrl__top">
          <span className="ctrl__label">Piso</span>
        </div>
        <ColorRow value={room.floorColor} options={FLOOR_COLORS}
          onChange={(floorColor) => updateRoom(room.id, { floorColor })} />
      </div>

      <div className="dims">
        Área <strong>{(room.width * room.length).toFixed(1)}</strong> m²
      </div>

      <div className="btn-row">
        <button
          type="button"
          className="btn btn--danger"
          onClick={() => removeRoom(room.id)}
          disabled={rooms.length <= 1}
        >
          Borrar cuarto
        </button>
      </div>
      <p className="hint">Mueve los cuartos con “Posición” para armar tu plano. Cada cuadro = 0.5 m.</p>
    </aside>
  )
}
