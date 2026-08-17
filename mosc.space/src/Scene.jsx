import { useEffect, useMemo, useRef, useState } from 'react'
import {
  OrbitControls,
  OrthographicCamera,
  PerspectiveCamera,
  Line,
  Billboard,
  Text,
  Html,
} from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { DoubleSide, MOUSE, Plane, Shape, TOUCH, Vector3 } from 'three'
import { useStore, roomBounds } from './store'
import {
  GRID_STEP,
  snapToGrid,
  polygonBounds,
  polygonCentroid,
  polygonArea,
  polygonEdges,
} from './polygon'
import { getWoodTexture } from './textures'
import { getDef } from './catalog'
import Furniture from './Furniture'
import Properties from './Properties'

const HANDLE_COLOR = '#0e7a9b'
const DRAW_COLOR = '#55c0de'
const MAJOR_GRID_STEP = GRID_STEP * 5

// Etiqueta de medida que siempre mira a la cámara, legible en 2D y 3D.
function DimensionLabel({ position, text, size = 0.32, color = '#3a4658' }) {
  return (
    <Billboard position={position}>
      <Text
        fontSize={size}
        color={color}
        anchorX="center"
        anchorY="middle"
        outlineWidth={size * 0.045}
        outlineColor="#ffffff"
      >
        {text}
      </Text>
    </Billboard>
  )
}

function RoomMesh({ room, view2d, drawing, onFloorClick }) {
  const setOrbit = useStore((s) => s.setOrbit)
  const setRoomPoints = useStore((s) => s.setRoomPoints)
  const updateRoomPoint = useStore((s) => s.updateRoomPoint)
  const { points, height: h, wallColor, floorColor, floorMaterial } = room
  const edges = useMemo(() => polygonEdges(points), [points])
  const centroid = useMemo(() => polygonCentroid(points), [points])
  const area = useMemo(() => polygonArea(points), [points])
  // getWoodTexture() devuelve siempre el mismo singleton cacheado — se llama
  // directo (no por useMemo/useRef) para no chocar con las reglas de ESLint
  // sobre mutar valores de hooks; la mutación (repeat/needsUpdate) pasa
  // dentro del efecto, pidiendo el objeto de nuevo ahí mismo.
  const woodTexture = getWoodTexture()

  // El repetido de la textura se ajusta al tamaño real del cuarto para que
  // los tablones se vean a escala (1 repetición ≈ 2 m).
  useEffect(() => {
    if (floorMaterial !== 'madera') return
    const b = polygonBounds(points)
    const tex = getWoodTexture()
    tex.repeat.set(Math.max((b.maxX - b.minX) / 2, 0.5), Math.max((b.maxZ - b.minZ) / 2, 0.5))
    tex.needsUpdate = true
  }, [floorMaterial, points])
  const wallsRef = useRef([])
  const drag = useRef({
    active: false,
    original: points,
    centroid: { x: 0, z: 0 },
    startDist: 1,
    plane: new Plane(new Vector3(0, 1, 0), 0),
  })

  // La malla del piso se rota -90° en X para quedar plana; esa rotación invierte
  // el eje Z, así que hay que compensar acá o el piso queda espejado en Z
  // respecto a las paredes y los vértices (que no pasan por esa rotación).
  const shape = useMemo(() => {
    const s = new Shape()
    points.forEach((p, i) => (i === 0 ? s.moveTo(p.x, -p.z) : s.lineTo(p.x, -p.z)))
    s.closePath()
    return s
  }, [points])

  useFrame(({ camera }) => {
    const meshes = wallsRef.current
    if (!meshes.length) return
    edges.forEach((edge, i) => {
      const m = meshes[i]
      if (!m) return
      let target = 0
      if (!view2d) {
        const midX = (edge.a.x + edge.b.x) / 2
        const midZ = (edge.a.z + edge.b.z) / 2
        let nx = edge.b.z - edge.a.z
        let nz = -(edge.b.x - edge.a.x)
        if (nx * (centroid.x - midX) + nz * (centroid.z - midZ) > 0) {
          nx = -nx
          nz = -nz
        }
        const dot = nx * (camera.position.x - midX) + nz * (camera.position.z - midZ)
        target = dot > 0 ? 0 : 1
      }
      m.material.opacity += (target - m.material.opacity) * 0.2
      m.visible = m.material.opacity > 0.02
    })
  })

  // En 2D, tocar y arrastrar DENTRO del cuarto lo agranda/achica (escala desde
  // el centro); tocar afuera navega la cámara (ver OrbitControls más abajo),
  // así los dos gestos no compiten. En 3D el piso solo deselecciona con clic.
  const onPointerDown = (e) => {
    if (drawing || !view2d) return
    e.stopPropagation()
    const hit = new Vector3()
    if (!e.ray.intersectPlane(drag.current.plane, hit)) return
    e.target.setPointerCapture(e.pointerId)
    drag.current.active = true
    drag.current.original = points.map((p) => ({ ...p }))
    drag.current.centroid = { ...centroid }
    drag.current.startDist = Math.max(Math.hypot(hit.x - centroid.x, hit.z - centroid.z), 0.5)
    setOrbit(false)
    document.body.style.cursor = 'nwse-resize'
  }

  const onPointerMove = (e) => {
    if (!drag.current.active) return
    e.stopPropagation()
    const hit = new Vector3()
    if (!e.ray.intersectPlane(drag.current.plane, hit)) return
    const c = drag.current.centroid
    const dist = Math.hypot(hit.x - c.x, hit.z - c.z)
    const scale = Math.min(Math.max(dist / drag.current.startDist, 0.3), 6)
    setRoomPoints(
      drag.current.original.map((p) => ({
        x: snapToGrid(c.x + (p.x - c.x) * scale),
        z: snapToGrid(c.z + (p.z - c.z) * scale),
      })),
    )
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
    document.body.style.cursor = view2d ? 'nwse-resize' : 'auto'
  }

  return (
    <group>
      <Line
        points={[...points, points[0]].map((p) => [p.x, 0.02, p.z])}
        color={HANDLE_COLOR}
        lineWidth={2.5}
      />

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.012, 0]}
        receiveShadow
        onClick={(e) => {
          if (drawing) return
          e.stopPropagation()
          onFloorClick()
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerOver={(e) => {
          if (!drawing && view2d && !drag.current.active) {
            e.stopPropagation()
            document.body.style.cursor = 'nwse-resize'
          }
        }}
        onPointerOut={() => {
          if (!drag.current.active) document.body.style.cursor = 'auto'
        }}
      >
        <shapeGeometry args={[shape]} />
        {floorMaterial === 'madera' ? (
          <meshStandardMaterial map={woodTexture} roughness={0.75} side={DoubleSide} />
        ) : (
          <meshStandardMaterial color={floorColor} roughness={0.92} side={DoubleSide} />
        )}
      </mesh>

      {edges.map((edge, i) => {
        const w = Math.hypot(edge.b.x - edge.a.x, edge.b.z - edge.a.z)
        const midX = (edge.a.x + edge.b.x) / 2
        const midZ = (edge.a.z + edge.b.z) / 2
        const dx = edge.b.x - edge.a.x
        const dz = edge.b.z - edge.a.z
        const rotY = Math.atan2(-dz, dx)
        return (
          <mesh
            key={i}
            ref={(el) => (wallsRef.current[i] = el)}
            position={[midX, h / 2, midZ]}
            rotation={[0, rotY, 0]}
          >
            <planeGeometry args={[w, h]} />
            <meshStandardMaterial
              color={wallColor}
              side={DoubleSide}
              roughness={1}
              transparent
              opacity={1}
              depthWrite={false}
            />
          </mesh>
        )
      })}

      {!drawing && (
        <VertexHandles points={points} onDragPoint={updateRoomPoint} setOrbit={setOrbit} />
      )}

      {/* Las medidas son una ayuda de dibujo — solo tienen sentido en 2D. */}
      {view2d && (
        <>
          {edges.map((edge, i) => {
            const midX = (edge.a.x + edge.b.x) / 2
            const midZ = (edge.a.z + edge.b.z) / 2
            const len = Math.hypot(edge.b.x - edge.a.x, edge.b.z - edge.a.z)
            return (
              <DimensionLabel
                key={i}
                position={[midX, 0.22, midZ]}
                text={`${len.toFixed(1)} m`}
              />
            )
          })}
          <DimensionLabel
            position={[centroid.x, 0.22, centroid.z]}
            text={`${area.toFixed(1)} m²`}
            size={0.4}
            color="#0e7a9b"
          />
        </>
      )}
    </group>
  )
}

function VertexHandles({ points, onDragPoint, setOrbit }) {
  return points.map((p, i) => (
    <VertexHandle key={i} index={i} point={p} onDragPoint={onDragPoint} setOrbit={setOrbit} />
  ))
}

function VertexHandle({ index, point, onDragPoint, setOrbit }) {
  const drag = useRef({ active: false, plane: new Plane(new Vector3(0, 1, 0), 0) })

  const onPointerDown = (e) => {
    e.stopPropagation()
    e.target.setPointerCapture(e.pointerId)
    drag.current.active = true
    setOrbit(false)
    document.body.style.cursor = 'grabbing'
  }

  const onPointerMove = (e) => {
    if (!drag.current.active) return
    e.stopPropagation()
    const hit = new Vector3()
    if (!e.ray.intersectPlane(drag.current.plane, hit)) return
    onDragPoint(index, { x: snapToGrid(hit.x), z: snapToGrid(hit.z) })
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
    document.body.style.cursor = 'auto'
  }

  return (
    <mesh
      position={[point.x, 0.05, point.z]}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerOver={(e) => {
        e.stopPropagation()
        if (!drag.current.active) document.body.style.cursor = 'grab'
      }}
      onPointerOut={() => {
        if (!drag.current.active) document.body.style.cursor = 'auto'
      }}
    >
      <sphereGeometry args={[0.09, 16, 16]} />
      <meshStandardMaterial color={HANDLE_COLOR} />
    </mesh>
  )
}

// Cuadrícula tipo plano de arquitecto: piso blanco, líneas finas y sutiles
// que forman los cuadraditos (0.5 m) + líneas un poco más marcadas cada 2.5 m
// para leer la escala de un vistazo — bien livianas para que no compitan
// visualmente con el cuarto, los muebles ni las medidas. El grid es bien
// grande (no infinito de verdad, pero mucho más que la zona de paneo/zoom
// habilitada) para que nunca se le vea el borde.
function GridFloor({ bounds }) {
  const { minX, maxX, minZ, maxZ } = bounds
  const cx = (minX + maxX) / 2
  const cz = (minZ + maxZ) / 2
  const spanX = maxX - minX
  const spanZ = maxZ - minZ

  const minorLines = useMemo(() => {
    const pts = []
    for (let x = minX; x <= maxX + 1e-6; x += GRID_STEP) {
      pts.push(x, 0.004, minZ, x, 0.004, maxZ)
    }
    for (let z = minZ; z <= maxZ + 1e-6; z += GRID_STEP) {
      pts.push(minX, 0.004, z, maxX, 0.004, z)
    }
    return new Float32Array(pts)
  }, [minX, maxX, minZ, maxZ])

  const majorLines = useMemo(() => {
    const pts = []
    const startX = Math.ceil(minX / MAJOR_GRID_STEP) * MAJOR_GRID_STEP
    const startZ = Math.ceil(minZ / MAJOR_GRID_STEP) * MAJOR_GRID_STEP
    for (let x = startX; x <= maxX + 1e-6; x += MAJOR_GRID_STEP) {
      pts.push(x, 0.0045, minZ, x, 0.0045, maxZ)
    }
    for (let z = startZ; z <= maxZ + 1e-6; z += MAJOR_GRID_STEP) {
      pts.push(minX, 0.0045, z, maxX, 0.0045, z)
    }
    return new Float32Array(pts)
  }, [minX, maxX, minZ, maxZ])

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0, cz]} receiveShadow>
        <planeGeometry args={[spanX, spanZ]} />
        <meshStandardMaterial color="#ffffff" roughness={1} />
      </mesh>
      <lineSegments renderOrder={1}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[minorLines, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#1c1f24" transparent opacity={0.14} depthTest={false} />
      </lineSegments>
      <lineSegments renderOrder={2}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[majorLines, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#1c1f24" transparent opacity={0.45} depthTest={false} />
      </lineSegments>
    </group>
  )
}

// Menú flotante anclado al mueble seleccionado: se ancla arriba del objeto y
// el CSS lo desplaza hacia arriba (translate -100%), así nunca lo tapa — al
// ser un offset en espacio de pantalla funciona igual en 2D y en 3D.
function SelectedItemMenu() {
  const selectedId = useStore((s) => s.selectedId)
  const furniture = useStore((s) => s.furniture)
  const item = furniture.find((f) => f.id === selectedId)
  // En mobile el canvas es chico (mitad de pantalla) y el panel flotando
  // sobre el objeto se salía de la vista — ahí el menú fijo de RoomView.jsx
  // se encarga (ver .mobile-props).
  if (!item || window.innerWidth <= 720) return null

  const def = getDef(item.type)
  const topY = (item.elevation ?? 0) + def.footprint[1] * item.scale + 0.3

  return (
    <Html position={[item.position.x, topY, item.position.z]} style={{ pointerEvents: 'none' }}>
      <div className="prop-float">
        <Properties />
      </div>
    </Html>
  )
}

// Superficie invisible sobre la que se hacen clic para marcar el perímetro.
function DrawSurface({ bounds, drawPoints, addDrawPoint }) {
  const [hover, setHover] = useState(null)
  const { minX, maxX, minZ, maxZ } = bounds
  const cx = (minX + maxX) / 2
  const cz = (minZ + maxZ) / 2

  const closing =
    drawPoints.length >= 3 &&
    hover &&
    Math.hypot(hover.x - drawPoints[0].x, hover.z - drawPoints[0].z) < 0.3

  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[cx, 0.001, cz]}
        onClick={(e) => {
          e.stopPropagation()
          addDrawPoint({ x: snapToGrid(e.point.x), z: snapToGrid(e.point.z) })
        }}
        onPointerMove={(e) => {
          e.stopPropagation()
          setHover({ x: snapToGrid(e.point.x), z: snapToGrid(e.point.z) })
        }}
      >
        <planeGeometry args={[maxX - minX, maxZ - minZ]} />
        <meshBasicMaterial visible={false} />
      </mesh>

      {drawPoints.map((p, i) => (
        <mesh key={i} position={[p.x, 0.05, p.z]}>
          <sphereGeometry args={[i === 0 ? 0.12 : 0.08, 16, 16]} />
          <meshStandardMaterial color={i === 0 ? (closing ? '#22c55e' : DRAW_COLOR) : DRAW_COLOR} />
        </mesh>
      ))}

      {drawPoints.length > 0 && (
        <Line
          points={[...drawPoints, ...(hover ? [hover] : [])].map((p) => [p.x, 0.06, p.z])}
          color={DRAW_COLOR}
          lineWidth={2.5}
          dashed={false}
        />
      )}

      {(() => {
        const chain = hover ? [...drawPoints, hover] : drawPoints
        return chain.slice(0, -1).map((p, i) => {
          const next = chain[i + 1]
          const len = Math.hypot(next.x - p.x, next.z - p.z)
          if (len < 0.05) return null
          return (
            <DimensionLabel
              key={i}
              position={[(p.x + next.x) / 2, 0.22, (p.z + next.z) / 2]}
              text={`${len.toFixed(1)} m`}
              color="#0e7a9b"
            />
          )
        })
      })()}
    </group>
  )
}

export default function Scene({ view2d }) {
  const room = useStore((s) => s.room)
  const furniture = useStore((s) => s.furniture)
  const orbitEnabled = useStore((s) => s.orbitEnabled)
  const select = useStore((s) => s.select)
  const drawing = useStore((s) => s.drawing)
  const drawPoints = useStore((s) => s.drawPoints)
  const addDrawPoint = useStore((s) => s.addDrawPoint)
  const setZoomHandlers = useStore((s) => s.setZoomHandlers)
  const camera = useThree((s) => s.camera)
  const controlsRef = useRef(null)

  // Botones +/- de zoom (RoomView.jsx): en 2D mueve el zoom de la cámara
  // ortográfica, en 3D acerca/aleja la cámara hacia el punto que está
  // mirando (dolly) — se registra de nuevo cada vez que cambia la cámara
  // activa (al pasar de 2D a 3D o viceversa).
  useEffect(() => {
    const zoomBy = (dir) => {
      const controls = controlsRef.current
      if (!camera || !controls) return
      const factor = dir > 0 ? 1.25 : 1 / 1.25
      if (camera.isOrthographicCamera) {
        camera.zoom = Math.min(140, Math.max(15, camera.zoom * factor))
        camera.updateProjectionMatrix()
      } else {
        const offset = camera.position.clone().sub(controls.target)
        const dist = Math.min(60, Math.max(2, offset.length() / factor))
        offset.setLength(dist)
        camera.position.copy(controls.target).add(offset)
      }
      controls.update()
    }
    setZoomHandlers(
      () => zoomBy(1),
      () => zoomBy(-1),
    )
  }, [camera, setZoomHandlers])

  const b = roomBounds(room)
  // Grilla bien grande (no infinita de verdad, pero cubre de sobra la zona de
  // paneo/zoom habilitada) para que nunca se le note el borde.
  const margin = 80
  const bounds = useMemo(
    () => ({
      minX: Math.min(b.minX - margin, -margin),
      maxX: Math.max(b.maxX + margin, margin),
      minZ: Math.min(b.minZ - margin, -margin),
      maxZ: Math.max(b.maxZ + margin, margin),
    }),
    [b.minX, b.maxX, b.minZ, b.maxZ],
  )

  // Recentramos al crear/mover el cuarto o cambiar de vista, pero NO mientras se arrastra
  // (evita que la cámara salte a mitad del gesto).
  const target = useMemo(() => {
    const bb = roomBounds(room)
    return [bb.cx, view2d ? 0 : 0.5, bb.cz]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.id, view2d])

  // La cámara 3D se ubica en base al tamaño y posición real del cuarto dibujado
  // (antes era una posición fija en el origen del mundo, así que si el cuarto
  // quedaba lejos del origen la vista 3D no coincidía con lo dibujado).
  const perspectivePosition = useMemo(() => {
    const bb = roomBounds(room)
    const span = Math.max(bb.maxX - bb.minX, bb.maxZ - bb.minZ, 4)
    const dist = span * 0.9 + 4
    return [bb.cx + dist, dist * 0.7 + 2, bb.cz + dist]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.id])

  // Igual que arriba: si esto se recalculara en cada render (p. ej. al
  // arrastrar un mueble o redimensionar el cuarto), drei reaplica `position`
  // Y `zoom` de la cámara ortográfica en cada pasada, pisando el pan/zoom que
  // acaba de hacer el usuario — por eso quedaba "pegoteado" y no se podía
  // navegar bien en 2D. Solo se recalcula cuando cambia de cuarto.
  const orthoPosition = useMemo(() => {
    const bb = roomBounds(room)
    return [bb.cx, 40, bb.cz + 0.001]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.id])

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

      {view2d ? (
        <OrthographicCamera makeDefault position={orthoPosition} zoom={46} near={0.1} far={200} />
      ) : (
        <PerspectiveCamera makeDefault position={perspectivePosition} fov={45} />
      )}

      {view2d && <GridFloor bounds={bounds} />}

      {room && (
        <RoomMesh room={room} view2d={view2d} drawing={drawing} onFloorClick={() => select(null)} />
      )}

      {drawing && <DrawSurface bounds={bounds} drawPoints={drawPoints} addDrawPoint={addDrawPoint} />}

      {!drawing && furniture.map((item) => <Furniture key={item.id} item={item} />)}

      {!drawing && <SelectedItemMenu />}

      <OrbitControls
        ref={controlsRef}
        key={view2d ? '2d' : '3d'}
        makeDefault
        enabled={orbitEnabled}
        enablePan
        enableRotate={!view2d}
        // En 2D no hay rotación, así que un solo dedo (o clic izquierdo) sirve
        // para moverse por el plano — igual que en 3D con los dedos.
        mouseButtons={
          view2d
            ? { LEFT: MOUSE.PAN, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.PAN }
            : { LEFT: MOUSE.ROTATE, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.PAN }
        }
        touches={
          view2d
            ? { ONE: TOUCH.PAN, TWO: TOUCH.DOLLY_PAN }
            : { ONE: TOUCH.ROTATE, TWO: TOUCH.DOLLY_PAN }
        }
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
