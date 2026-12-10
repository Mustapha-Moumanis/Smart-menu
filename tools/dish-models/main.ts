/**
 * Preview and export of the stand-in dish model.
 * Run `npx vite tools/dish-models`, open the page and download both files
 * into `public/models/`.
 */
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { USDZExporter } from 'three/examples/jsm/exporters/USDZExporter.js'
import { buildPastillaModel } from './pastilla'

const NAME = 'pastilla-chicken'
const model = buildPastillaModel()

/* preview */
const view = document.querySelector<HTMLCanvasElement>('#view')!
const renderer = new THREE.WebGLRenderer({ canvas: view, antialias: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.toneMapping = THREE.NeutralToneMapping
const scene = new THREE.Scene()
scene.background = new THREE.Color('#f4ecdc')
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture
scene.add(model)
const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 10)
camera.position.set(0.32, 0.36, 0.42)
const controls = new OrbitControls(camera, view)
controls.target.set(0, 0.025, 0)
controls.update()

function resize() {
  const { clientWidth: w, clientHeight: h } = view
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
}
addEventListener('resize', resize)
resize()
renderer.setAnimationLoop(() => {
  controls.update()
  renderer.render(scene, camera)
})

/* stats: real size and triangle count */
const box = new THREE.Box3().setFromObject(model)
const size = box.getSize(new THREE.Vector3())
let triangles = 0
model.traverse((o) => {
  if (o instanceof THREE.Mesh) triangles += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3
})
const stats = {
  widthCm: +(size.x * 100).toFixed(1),
  depthCm: +(size.z * 100).toFixed(1),
  heightCm: +(size.y * 100).toFixed(1),
  triangles,
}
document.querySelector('#stats')!.textContent =
  `${stats.widthCm} × ${stats.depthCm} cm, ${stats.heightCm} cm high · ${triangles.toLocaleString()} triangles`

/* export */

// Smaller files: both exporters encode JPEG textures with the browser's default
// quality (0.92); 0.85 looks the same on a phone and weighs about half.
const toBlob = HTMLCanvasElement.prototype.toBlob
HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
  toBlob.call(this, callback, type, quality ?? (type === 'image/jpeg' ? 0.85 : undefined))
}

async function exportGlb() {
  return (await new GLTFExporter().parseAsync(model, { binary: true, maxTextureSize: 2048 })) as ArrayBuffer
}
async function exportUsdz() {
  // anchored to horizontal surfaces (tables), textures kept at 2048 px
  return new USDZExporter().parseAsync(model, { maxTextureSize: 2048 })
}

function download(data: ArrayBuffer | Uint8Array, file: string, type: string) {
  const url = URL.createObjectURL(new Blob([data as BlobPart], { type }))
  const a = Object.assign(document.createElement('a'), { href: url, download: file })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

document.querySelector('#glb')!.addEventListener('click', async () => {
  download(await exportGlb(), `${NAME}.glb`, 'model/gltf-binary')
})
document.querySelector('#usdz')!.addEventListener('click', async () => {
  download(await exportUsdz(), `${NAME}.usdz`, 'model/vnd.usdz+zip')
})

/* used by scripted exports */
function toBase64(data: ArrayBuffer | Uint8Array) {
  const bytes = data instanceof Uint8Array ? data : new Uint8Array(data)
  let out = ''
  for (let i = 0; i < bytes.length; i += 0x8000) out += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(out)
}
Object.assign(window, {
  exportDishModel: async () => ({
    name: NAME,
    stats,
    glb: toBase64(await exportGlb()),
    usdz: toBase64(await exportUsdz()),
  }),
})
