import { Suspense, useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { Check, Minus, Plus, RotateCcw } from 'lucide-react'
import Scene from './Scene'
import TopBar from './TopBar'
import CatalogBar from './CatalogBar'
import Properties from './Properties'
import RoomPanel from './RoomPanel'
import PaintPanel from './PaintPanel'
import ProjectsPanel from './ProjectsPanel'
import { useStore } from './store'

export default function RoomView({
  leftPanel,
  setLeftPanel,
  view2d,
  setView2d,
  notify,
  projectId,
  projectName,
  onProjectChange,
}) {
  const select = useStore((s) => s.select)
  const room = useStore((s) => s.room)
  const createDefaultRoom = useStore((s) => s.createDefaultRoom)
  const cancelDrawing = useStore((s) => s.cancelDrawing)
  const finishDrawing = useStore((s) => s.finishDrawing)
  const drawing = useStore((s) => s.drawing)
  const drawPoints = useStore((s) => s.drawPoints)
  const isEmpty = useStore((s) => s.furniture.length === 0)

  const toggleLeft = (panel) => setLeftPanel((cur) => (cur === panel ? null : panel))

  // Al abrir la app (o "Nuevo proyecto") ya aparece un cuarto cuadrado listo
  // para ajustar — no hay que dibujarlo a mano. "Rehacer cuarto" en el panel
  // sigue ofreciendo el dibujo libre por si quieren una forma distinta.
  useEffect(() => {
    if (!room && !drawing) createDefaultRoom()
  }, [room, drawing, createDefaultRoom])

  // El dibujo del perímetro siempre pasa en 2D; al cerrar el cuarto se pasa a 3D solo.
  const wasDrawing = useRef(drawing)
  useEffect(() => {
    if (drawing) setView2d(true)
    if (wasDrawing.current && !drawing && room) setView2d(false)
    wasDrawing.current = drawing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawing, room])

  useEffect(() => {
    if (!drawing) return
    const onKey = (e) => {
      if (e.key === 'Escape') cancelDrawing()
      if (e.key === 'Enter') finishDrawing()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawing, cancelDrawing, finishDrawing])

  return (
    <div className="room-view">
      <div className="canvas-pane">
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

        {drawing ? (
          <div className="draw-hint glass">
            <span>
              {drawPoints.length < 3
                ? 'Tocá la grilla para marcar las esquinas de tu cuarto.'
                : 'Tocá el primer punto (verde) o dale a Listo para cerrar el cuarto.'}
            </span>
            <div className="draw-hint__actions">
              {drawPoints.length >= 3 && (
                <button type="button" className="tbtn tbtn--primary" onClick={finishDrawing}>
                  <Check size={15} />
                  <span className="tbtn__label">Listo</span>
                </button>
              )}
              {drawPoints.length > 0 && (
                <button type="button" className="tbtn" onClick={cancelDrawing}>
                  <RotateCcw size={15} />
                  <span className="tbtn__label">Reiniciar</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          isEmpty && <div className="empty glass">👇 Toca un mueble para empezar</div>
        )}

        {/* En mobile el panel flotando sobre el mueble (Scene.jsx) se sale de
            la vista porque el canvas es chico — acá va fijo abajo. */}
        <div className="mobile-props">
          <Properties />
        </div>

        <div className="zoom-controls">
          <button
            type="button"
            className="zoombtn"
            onClick={() => useStore.getState().zoomIn?.()}
            aria-label="Acercar zoom"
          >
            <Plus size={18} />
          </button>
          <button
            type="button"
            className="zoombtn"
            onClick={() => useStore.getState().zoomOut?.()}
            aria-label="Alejar zoom"
          >
            <Minus size={18} />
          </button>
        </div>
      </div>

      {room && (
        <div className="catalog-pane">
          <CatalogBar />
        </div>
      )}

      <TopBar
        onToggleRoom={() => toggleLeft('rooms')}
        onTogglePaint={() => toggleLeft('paint')}
        onOpenProjects={() => setLeftPanel('projects')}
        view2d={view2d}
        onSetView2d={setView2d}
        drawing={drawing}
        notify={notify}
        projectId={projectId}
        projectName={projectName}
        onProjectChange={onProjectChange}
      />

      <RoomPanel open={leftPanel === 'rooms'} onClose={() => setLeftPanel(null)} />
      <PaintPanel open={leftPanel === 'paint'} onClose={() => setLeftPanel(null)} />
      <ProjectsPanel
        open={leftPanel === 'projects'}
        onClose={() => setLeftPanel(null)}
        currentId={projectId}
        onOpenProject={onProjectChange}
        notify={notify}
      />
    </div>
  )
}
