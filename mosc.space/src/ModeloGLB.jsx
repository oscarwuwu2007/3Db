import { useGLTF } from '@react-three/drei'

export default function ModeloGLB({
  glbPath,
  position,
  rotation,
  scale,
  onClick,
  ...pointerHandlers
}) {
  const gltf = useGLTF(glbPath)

  return (
    <primitive
      object={gltf.scene.clone()}
      position={position}
      rotation={rotation}
      scale={scale}
      onClick={onClick}
      {...pointerHandlers}
    />
  )
}
