import * as THREE from 'three'

function roundedRectShape(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}

/** Flat rounded rectangle centred on the origin with 0..1 UVs (for screens, cards). */
export function roundedPlane(w: number, h: number, r: number, segments = 12) {
  const geo = new THREE.ShapeGeometry(roundedRectShape(w, h, r), segments)
  const pos = geo.attributes.position
  const uv = geo.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h)
  }
  uv.needsUpdate = true
  return geo
}

/** A slab with rounded corners and softly bevelled edges, centred on the origin (device bodies). */
export function roundedSlab(w: number, h: number, depth: number, r: number, bevel = depth * 0.25) {
  const geo = new THREE.ExtrudeGeometry(roundedRectShape(w - bevel * 2, h - bevel * 2, Math.max(0.0005, r - bevel)), {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    curveSegments: 18,
  })
  geo.translate(0, 0, -(depth - bevel * 2) / 2)
  geo.computeVertexNormals()
  return geo
}
