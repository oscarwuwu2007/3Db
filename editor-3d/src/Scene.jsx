import { useMemo, useRef } from 'react'
import { OrbitControls, Grid, OrthographicCamera } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { DoubleSide, Plane, Vector3 } from 'three'
import { useStore, roomsBounds } from './store'
import Furniture from './Furniture'

const snapRoom = (v) => Math.round(v / 0.25) * 0.25

function RoomMesh({ room, selected, view2d, onSelect }) {
  const setOrbit = useStore((s) => s.setOrbit)
  const updateRoom = useStore((s) => s.updateRoom)
  const { id, x, z, width: w, length: l, height: h, wallColor, floorColor } = room
  const wallsRef = useRef([])
  const drag = useRef({
    active: false,
    offset: new Vector3(),
    plane: new Plane(new Vector3(0, 1, 0), 0),
  })

  const walls = [
    { pos: [0, h / 2, -l / 2], rot: [0, 0, 0], size: [w, h] },
    { pos: [0, h / 2, l / 2], rot: [0, Math.PI, 0], size: [w, h] },
    { pos: [-w / 2, h / 2, 0], rot: [0, Math.PI / 2, 0], size: [l, h] },
    { pos: [w / 2, h / 2, 0], rot: [0, -Math.PI / 2, 0], size: [l, h] },
  ]

  useFrame(({ camera }) => {
    const meshes = wallsRef.current
    if (!meshes[0]) return
    const targets = view2d
      ? [0, 0, 0, 0]
      : [
          camera.position.z < z ? 0 : 1,
          camera.position.z > z ? 0 : 1,
          camera.position.x < x ? 0 : 1,
          camera.position.x > x ? 0 : 1,
        ]
    for (let i = 0; i < meshes.length; i++) {
      const m = meshes[i]
      if (!m) continue
      m.material.opacity += (targets[i] - m.material.opacity) * 0.2
      m.visible = m.material.opacity > 0.02
    }
  })

  // En 2D el piso se puede arrastrar para mover el cuarto. En 3D el arrastre
  // del piso gira la cámara, así que ahí sólo seleccionamos con clic.
  const onPointerDown = (e) => {
    if (!view2d) return
    e.stopPropagation()
    onSelect()
    const hit = new Vector3()
    if (!e.ray.intersectPlane(drag.current.plane, hit)) return
    e.target.setPointerCapture(e.pointerId)
    drag.current.active = true
    drag.current.offset.set(hit.x - x, 0, hit.z - z)
    setOrbit(false)
    document.body.style.cursor = 'grabbing'
  }

  const onPointerMove = (e) => {
    if (!drag.current.active) return
    e.stopPropagation()
    const hit = new Vector3()
    if (!e.ray.intersectPlane(drag.current.plane, hit)) return
    updateRoom(id, {
      x: snapRoom(hit.x - drag.current.offset.x),
      z: snapRoom(hit.z - drag.current.offset.z),
    })
  }

  const endDrag = (e) => {
    if (!drag.current.active) return
    drag.current.active = false
    try {
      e.target.releasePointerCapture(e.pointerId)
    } catch {
      /* noop */
    }
    setOrbit(true)
    document.body.style.cursor = view2d ? 'grab' : 'auto'
  }

  return (
    <group position={[x, 0, z]}>
      {/* borde del cuarto (resalta si está seleccionado) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
        <planeGeometry args={[w + 0.14, l + 0.14]} />
        <meshStandardMaterial color={selected ? '#5750e3' : '#9a9a93'} />
      </mesh>

      {/* piso: clic = seleccionar; en 2D arrastrar = mover el cuarto */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.012, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation()
          onSelect()
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerOver={(e) => {
          if (view2d && !drag.current.active) {
            e.stopPropagation()
            document.body.style.cursor = 'grab'
          }
        }}
        onPointerOut={() => {
          if (!drag.current.active) document.body.style.cursor = 'auto'
        }}
      >
        <planeGeometry args={[w, l]} />
        <meshStandardMaterial color={floorColor} roughness={0.92} />
      </mesh>

      {walls.map((wall, i) => (
        <mesh
          key={i}
          ref={(el) => (wallsRef.current[i] = el)}
          position={wall.pos}
          rotation={wall.rot}
        >
          <planeGeometry args={wall.size} />
          <meshStandardMaterial
            color={wallColor}
            side={DoubleSide}
            roughness={1}
            transparent
            opacity={1}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}

export default function Scene({ view2d }) {
  const rooms = useStore((s) => s.rooms)
  const furniture = useStore((s) => s.furniture)
  const orbitEnabled = useStore((s) => s.orbitEnabled)
  const selectedRoomId = useStore((s) => s.selectedRoomId)
  const selectRoom = useStore((s) => s.selectRoom)
  const select = useStore((s) => s.select)

  const b = roomsBounds(rooms)
  const span = Math.max(b.maxX - b.minX, b.maxZ - b.minZ)
  const gridSize = span + 10

  // Recentramos al añadir/quitar cuartos o al cambiar de vista, pero NO mientras
  // se arrastra un cuarto (evita que la cámara salte).
  const target = useMemo(() => {
    const bb = roomsBounds(rooms)
    return [bb.cx, view2d ? 0 : 0.5, bb.cz]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rooms.length, view2d])

  return (
    <>
      <ambientLight intensity={0.55} />
      <hemisphereLight intensity={0.35} groundColor="#b9b9b9" />
      <directionalLight
        position={[b.cx + 6, 13, b.cz + 5]}
        intensity={1.15}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
      >
        <orthographicCamera attach="shadow-camera" args={[-25, 25, 25, -25, 0.1, 80]} />
      </directionalLight>

      {view2d && (
        <OrthographicCamera
          makeDefault
          position={[b.cx, 40, b.cz + 0.001]}
          zoom={46}
          near={0.1}
          far={200}
        />
      )}

      {rooms.map((room) => (
        <RoomMesh
          key={room.id}
          room={room}
          selected={room.id === selectedRoomId}
          view2d={view2d}
          onSelect={() => {
            selectRoom(room.id)
            select(null)
          }}
        />
      ))}

      <Grid
        args={[gridSize, gridSize]}
        position={[b.cx, 0.002, b.cz]}
        cellSize={0.5}
        cellThickness={0.6}
        cellColor="#c7d0db"
        sectionSize={1}
        sectionThickness={1}
        sectionColor="#94a3b8"
        fadeDistance={50}
        fadeStrength={1}
        followCamera={false}
        infiniteGrid
      />

      {furniture.map((item) => (
        <Furniture key={item.id} item={item} />
      ))}

      <OrbitControls
        key={view2d ? '2d' : '3d'}
        makeDefault
        enabled={orbitEnabled}
        enablePan
        enableRotate={!view2d}
        target={target}
        maxPolarAngle={view2d ? Math.PI : Math.PI / 2.05}
        minDistance={2}
        maxDistance={60}
        minZoom={15}
        maxZoom={140}
      />
    </>
  )
}
