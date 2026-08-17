import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

// Texturas generadas por canvas en el momento — no dependen de archivos de
// imagen ni de internet, así el proyecto queda autocontenido.
let woodTextureCache = null

export function getWoodTexture() {
  if (woodTextureCache) return woodTextureCache

  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  const plankCount = 8
  const plankH = size / plankCount
  const tones = ['#b98a54', '#c49361', '#ad7f4c', '#c19764', '#a97c48']

  for (let row = 0; row < plankCount; row++) {
    const y = row * plankH
    ctx.fillStyle = tones[row % tones.length]
    ctx.fillRect(0, y, size, plankH)

    // Vetas horizontales sutiles.
    for (let i = 0; i < 14; i++) {
      ctx.globalAlpha = 0.08 + Math.random() * 0.1
      ctx.strokeStyle = i % 2 === 0 ? '#000000' : '#ffffff'
      ctx.beginPath()
      let gy = y + Math.random() * plankH
      ctx.moveTo(0, gy)
      for (let x = 24; x <= size; x += 24) {
        gy += (Math.random() - 0.5) * 4
        ctx.lineTo(x, gy)
      }
      ctx.stroke()
    }

    // Junta entre tablones.
    ctx.globalAlpha = 0.25
    ctx.fillStyle = '#000000'
    ctx.fillRect(0, y, size, 2)
  }
  ctx.globalAlpha = 1

  const texture = new CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.colorSpace = SRGBColorSpace
  woodTextureCache = texture
  return texture
}
