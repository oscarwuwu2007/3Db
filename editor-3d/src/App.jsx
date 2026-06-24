import { useCallback, useEffect, useRef, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls, TransformControls } from '@react-three/drei'
import { DoubleSide, Plane, Vector3 } from 'three'
import { useStore } from './store'
import ModeloGLB from './ModeloGLB'

const ROOM_SIZE = 20
const ROOM_HEIGHT = 10
const GRID_SIZE = 0.5

const CATALOG_ITEMS = [
  { type: 'silla', label: 'Silla', image: '/muebles/silla.png' },
  { type: 'mesa', label: 'Mesa', image: '/muebles/mesa.png' },
  { type: 'cama', label: 'Cama', image: '/muebles/cama.png' },
]

function Room() {
  const roomColors = useStore((state) => state.roomColors)
  const halfSize = ROOM_SIZE / 2
  const halfHeight = ROOM_HEIGHT / 2

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[ROOM_SIZE, ROOM_SIZE]} />
        <meshStandardMaterial color={roomColors.floor} side={DoubleSide} />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM_HEIGHT, 0]}>
        <planeGeometry args={[ROOM_SIZE, ROOM_SIZE]} />
        <meshStandardMaterial color={roomColors.ceiling} side={DoubleSide} />
      </mesh>

      <mesh position={[0, halfHeight, -halfSize]}>
        <planeGeometry args={[ROOM_SIZE, ROOM_HEIGHT]} />
        <meshStandardMaterial color={roomColors.walls} side={DoubleSide} />
      </mesh>
      <mesh rotation={[0, Math.PI, 0]} position={[0, halfHeight, halfSize]}>
        <planeGeometry args={[ROOM_SIZE, ROOM_HEIGHT]} />
        <meshStandardMaterial color={roomColors.walls} side={DoubleSide} />
      </mesh>
      <mesh rotation={[0, Math.PI / 2, 0]} position={[-halfSize, halfHeight, 0]}>
        <planeGeometry args={[ROOM_SIZE, ROOM_HEIGHT]} />
        <meshStandardMaterial color={roomColors.walls} side={DoubleSide} />
      </mesh>
      <mesh rotation={[0, -Math.PI / 2, 0]} position={[halfSize, halfHeight, 0]}>
        <planeGeometry args={[ROOM_SIZE, ROOM_HEIGHT]} />
        <meshStandardMaterial color={roomColors.walls} side={DoubleSide} />
      </mesh>
    </>
  )
}

function FurnitureMesh({ item, onSelect, ...pointerHandlers }) {
  const meshScale =
    typeof item.scale === 'number'
      ? item.scale
      : [item.scale.x, item.scale.y, item.scale.z]
  const position = [item.position.x, item.position.y, item.position.z]
  const rotation = [item.rotation.x, item.rotation.y, item.rotation.z]

  if (item.glbPath) {
    return (
      <ModeloGLB
        glbPath={item.glbPath}
        position={position}
        rotation={rotation}
        scale={meshScale}
        {...pointerHandlers}
        onClick={(event) => {
          event.stopPropagation()
          onSelect(item.id)
        }}
      />
    )
  }

  return (
    <mesh
      position={position}
      rotation={rotation}
      scale={meshScale}
      {...pointerHandlers}
      onClick={(event) => {
        event.stopPropagation()
        onSelect(item.id)
      }}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={item.color} />
    </mesh>
  )
}

function snapToGrid(value) {
  return Math.round(value / GRID_SIZE) * GRID_SIZE
}

function clampToRoom(value, margin) {
  const halfSize = ROOM_SIZE / 2
  return Math.min(halfSize - margin, Math.max(-halfSize + margin, value))
}

function getPlacementMargin(item) {
  const size = typeof item.scale === 'number' ? item.scale : Math.max(item.scale.x, item.scale.y, item.scale.z)
  return Math.max(0.6, size * 0.35)
}

function FurnitureItem({ item, selected, mode, onSelect, onTransform, orbitRef, onPointerDownItem }) {
  if (mode === 'translate') {
    return <FurnitureMesh item={item} onSelect={onSelect} onPointerDown={(event) => onPointerDownItem(item, event)} />
  }

  if (!selected) {
    return <FurnitureMesh item={item} onSelect={onSelect} />
  }

  return (
    <TransformControls
      makeDefault={false}
      depthTest={false}
      mode={mode}
      translationSnap={null}
      rotationSnap={null}
      onDraggingChanged={(e) => {
        if (orbitRef.current) {
          orbitRef.current.enabled = !e.value
        }
      }}
      onObjectChange={(event) => {
        const { position, rotation, scale } = event.target.object
        onTransform(item.id, {
          position: { x: position.x, y: position.y, z: position.z },
          rotation: { x: rotation.x, y: rotation.y, z: rotation.z },
          scale: { x: scale.x, y: scale.y, z: scale.z },
        })
      }}
    >
      <FurnitureMesh item={item} onSelect={onSelect} />
    </TransformControls>
  )
}

function Furniture({ mode, orbitRef, onPointerDownItem }) {
  const furniture = useStore((state) => state.furniture)
  const selectedId = useStore((state) => state.selectedId)
  const setSelectedId = useStore((state) => state.setSelectedId)
  const updateMueble = useStore((state) => state.updateMueble)

  return furniture.map((item) => (
    <FurnitureItem
      key={item.id}
      item={item}
      selected={selectedId === item.id}
      mode={mode}
      onSelect={setSelectedId}
      onTransform={updateMueble}
      orbitRef={orbitRef}
      onPointerDownItem={onPointerDownItem}
    />
  ))
}

function Scene({ transformMode, registerCanvasHandlers }) {
  const { raycaster } = useThree()
  const orbitRef = useRef(null)
  const dragStateRef = useRef({
    active: false,
    id: null,
    y: 0,
    offset: new Vector3(),
    plane: new Plane(new Vector3(0, 1, 0), 0),
    lastPosition: new Vector3(),
  })
  const [isDragging, setIsDragging] = useState(false)
  const setSelectedId = useStore((state) => state.setSelectedId)
  const updateMueble = useStore((state) => state.updateMueble)

  const handlePointerDownItem = useCallback(
    (item, event) => {
      event.stopPropagation()
      setSelectedId(item.id)

      if (transformMode !== 'translate') {
        return
      }

      const plane = dragStateRef.current.plane
      const hitPoint = new Vector3()
      plane.set(new Vector3(0, 1, 0), -item.position.y)
      raycaster.ray.copy(event.ray)

      if (!raycaster.ray.intersectPlane(plane, hitPoint)) {
        return
      }

      dragStateRef.current.active = true
      dragStateRef.current.id = item.id
      dragStateRef.current.y = item.position.y
      dragStateRef.current.lastPosition.copy(item.position)
      dragStateRef.current.offset.copy(hitPoint).sub(
        new Vector3(item.position.x, item.position.y, item.position.z)
      )
      setIsDragging(true)
      if (orbitRef.current) {
        orbitRef.current.enabled = false
      }
    },
    [raycaster, setSelectedId, transformMode]
  )

  const handleCanvasPointerMove = useCallback(
    (event) => {
      if (!dragStateRef.current.active || dragStateRef.current.id == null) {
        return
      }

      const hitPoint = new Vector3()
      raycaster.ray.copy(event.ray)

      if (!raycaster.ray.intersectPlane(dragStateRef.current.plane, hitPoint)) {
        return
      }

      hitPoint.sub(dragStateRef.current.offset)

      const item = useStore.getState().furniture.find(
        (candidate) => candidate.id === dragStateRef.current.id
      )
      const margin = item ? getPlacementMargin(item) : 0.6

      const nextPosition = {
        x: snapToGrid(clampToRoom(hitPoint.x, margin)),
        y: dragStateRef.current.y,
        z: snapToGrid(clampToRoom(hitPoint.z, margin)),
      }

      dragStateRef.current.lastPosition.set(nextPosition.x, nextPosition.y, nextPosition.z)
      updateMueble(dragStateRef.current.id, { position: nextPosition })
    },
    [raycaster, updateMueble]
  )

  const handleCanvasPointerUp = useCallback(() => {
    if (!dragStateRef.current.active || dragStateRef.current.id == null) {
      return
    }

    updateMueble(dragStateRef.current.id, {
      position: {
        x: dragStateRef.current.lastPosition.x,
        y: dragStateRef.current.lastPosition.y,
        z: dragStateRef.current.lastPosition.z,
      },
    })

    dragStateRef.current.active = false
    dragStateRef.current.id = null
    setIsDragging(false)
    if (orbitRef.current) {
      orbitRef.current.enabled = true
    }
  }, [updateMueble])

  useEffect(() => {
    registerCanvasHandlers({
      onPointerMove: handleCanvasPointerMove,
      onPointerUp: handleCanvasPointerUp,
    })

    return () => registerCanvasHandlers({})
  }, [handleCanvasPointerMove, handleCanvasPointerUp, registerCanvasHandlers])

  useEffect(() => {
    if (orbitRef.current) {
      orbitRef.current.enabled = !isDragging
    }
  }, [isDragging])

  return (
    <>
      <Room />
      <Furniture
        mode={transformMode}
        orbitRef={orbitRef}
        onPointerDownItem={handlePointerDownItem}
      />
      <OrbitControls ref={orbitRef} makeDefault enablePan={false} target={[0, 0, 0]} />
    </>
  )
}

function App() {
  const [transformMode, setTransformMode] = useState('translate')
  const furniture = useStore((state) => state.furniture)
  const selectedId = useStore((state) => state.selectedId)
  const setSelectedId = useStore((state) => state.setSelectedId)
  const addMueble = useStore((state) => state.addMueble)
  const removeMueble = useStore((state) => state.removeMueble)
  const updateMueble = useStore((state) => state.updateMueble)
  const loadRoom = useStore((state) => state.loadRoom)
  const roomColors = useStore((state) => state.roomColors)
  const setRoomColor = useStore((state) => state.setRoomColor)

  const selectedMueble = furniture.find((item) => item.id === selectedId)
  const selectedScale =
    typeof selectedMueble?.scale === 'number'
      ? selectedMueble.scale
      : selectedMueble?.scale?.x ?? 1

  const handleAddCatalogItem = (type) => {
    addMueble({ type, glbPath: `/muebles/${type}.glb` })
  }

  const loadRoomFromStorage = useCallback(
    (serializedRoom) => {
      const parsed = JSON.parse(serializedRoom)
      if (!Array.isArray(parsed?.muebles) || !parsed?.roomColors) {
        throw new Error('Datos de room inválidos en localStorage')
      }
      loadRoom({
        muebles: parsed.muebles,
        roomColors: parsed.roomColors,
      })
    },
    [loadRoom]
  )

  const handleGuardar = () => {
    localStorage.setItem('room', JSON.stringify({ muebles: furniture, roomColors }))
  }

  const handleCargar = () => {
    const savedRoom = localStorage.getItem('room')
    if (!savedRoom) {
      return
    }
    loadRoomFromStorage(savedRoom)
  }

  useEffect(() => {
    const savedRoom = localStorage.getItem('room')
    if (!savedRoom) {
      return
    }
    loadRoomFromStorage(savedRoom)
  }, [loadRoomFromStorage])

  return (
    <div style={{ position: 'fixed', inset: 0 }}>
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: 16,
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          padding: 8,
          borderRadius: 8,
          background: 'rgba(255, 255, 255, 0.9)',
          maxWidth: 240,
          maxHeight: 'calc(100vh - 32px)',
          overflowY: 'auto',
        }}
      >
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setTransformMode('translate')}>
            Mover
          </button>
          <button type="button" onClick={() => setTransformMode('rotate')}>
            Rotar
          </button>
          <button type="button" onClick={() => setTransformMode('scale')}>
            Escalar
          </button>
          <button
            type="button"
            onClick={() => removeMueble(selectedId)}
            disabled={!selectedId}
          >
            Borrar
          </button>
          <button type="button" onClick={handleGuardar}>
            Guardar
          </button>
          <button type="button" onClick={handleCargar}>
            Cargar
          </button>
        </div>

        <div>
          <div style={{ marginBottom: 8, fontWeight: 700 }}>Catálogo</div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 8,
            }}
          >
            {CATALOG_ITEMS.map((item) => (
              <button
                key={item.type}
                type="button"
                onClick={() => handleAddCatalogItem(item.type)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                  padding: 8,
                }}
              >
                <img
                  src={item.image}
                  alt={item.label}
                  style={{
                    width: 48,
                    height: 48,
                    objectFit: 'contain',
                  }}
                />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div style={{ marginBottom: 8, fontWeight: 700 }}>Colores</div>
          <div style={{ display: 'grid', gap: 8 }}>
            <input
              type="color"
              value={roomColors.walls}
              onChange={(event) => setRoomColor('walls', event.target.value)}
            />
            <input
              type="color"
              value={roomColors.floor}
              onChange={(event) => setRoomColor('floor', event.target.value)}
            />
            <input
              type="color"
              value={roomColors.ceiling}
              onChange={(event) => setRoomColor('ceiling', event.target.value)}
            />
            {selectedId && (
              <>
                <input
                  type="color"
                  value={selectedMueble?.color ?? '#ffffff'}
                  onChange={(event) =>
                    updateMueble(selectedId, { color: event.target.value })
                  }
                />
                <input
                  type="range"
                  min="0.5"
                  max="5"
                  step="0.1"
                  value={selectedScale}
                  onChange={(event) =>
                    updateMueble(selectedId, {
                      scale: Number(event.target.value),
                    })
                  }
                />
              </>
            )}
          </div>
        </div>
      </div>

      <Canvas camera={{ position: [5, 4, 5], fov: 50 }} onPointerMissed={() => setSelectedId(null)}>
        <color attach="background" args={['#d9d9d9']} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[6, 10, 4]} intensity={1.1} />
        <Scene transformMode={transformMode} />
      </Canvas>
    </div>
  )
}

export default App
