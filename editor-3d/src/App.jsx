import { Suspense, useCallback, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import Scene from './Scene'
import TopBar from './TopBar'
import CatalogBar from './CatalogBar'
import Properties from './Properties'
import RoomPanel from './RoomPanel'
import { useStore } from './store'

export default function App() {
  const select = useStore((s) => s.select)
  const addRoom = useStore((s) => s.addRoom)
  const isEmpty = useStore((s) => s.furniture.length === 0)

  const [roomOpen, setRoomOpen] = useState(false)
  const [view2d, setView2d] = useState(false)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)

  const notify = useCallback((msg) => {
    setToast(msg)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 1900)
  }, [])

  const handleAddRoom = () => {
    addRoom()
    setRoomOpen(true)
  }

  return (
    <div className="stage">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [7, 6, 7], fov: 45 }}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        onPointerMissed={() => select(null)}
      >
        <color attach="background" args={['#e8e8e3']} />
        <fog attach="fog" args={['#e8e8e3', 26, 60]} />
        <Suspense fallback={null}>
          <Scene view2d={view2d} />
        </Suspense>
      </Canvas>

      <TopBar
        roomOpen={roomOpen}
        onToggleRoom={() => setRoomOpen((v) => !v)}
        onAddRoom={handleAddRoom}
        view2d={view2d}
        onToggleView={() => setView2d((v) => !v)}
        notify={notify}
      />

      <RoomPanel open={roomOpen} onClose={() => setRoomOpen(false)} />
      <Properties />
      <CatalogBar />

      {isEmpty && (
        <div className="empty glass">👇 Toca un mueble para empezar</div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
