# Proyecto: Editor de cuartos 3D estilo The Sims

Soy principiante. Explicá las cosas de forma simple y, cuando generes
código, agregá comentarios cortos que digan qué hace cada parte.

## Tecnologías
- JavaScript (NO TypeScript)
- React + Vite
- React Three Fiber v9 (@react-three/fiber) para el 3D
- @react-three/drei para helpers (OrbitControls, TransformControls, useGLTF)
- zustand para todo el estado de la app (NO usar Context de React)

## Reglas importantes
- Escribí el 3D de forma declarativa con JSX (<mesh>, <boxGeometry>),
  NO con la API imperativa de Three.js (nada de "new THREE.Mesh") salvo
  que sea estrictamente necesario.
- La escena es "data-driven": se dibuja a partir de un arreglo de muebles
  que vive en el store. Cada mueble = { id, type, position, rotation, scale, color }.
- Para seleccionar, guardá el id del mueble seleccionado en el store.
- TransformControls se engancha al mueble seleccionado y, al terminar de
  moverlo/rotarlo/escalarlo, guarda los cambios de vuelta en el store.
- Separá las cosas en archivos: el store aparte, la escena aparte, la UI aparte.
- Preferí soluciones simples y fáciles de entender antes que avanzadas.