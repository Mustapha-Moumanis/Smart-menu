import type { FocusTarget } from '../../store/landing'
import { TABLE_TOP_Y as TOP } from './Table'

type V3 = [number, number, number]

/** Table number printed on the stand and shown on the phone. */
export const DEMO_TABLE = '7'

/** Where every object sits on the table (metres, table centre = origin). */
export const LAYOUT = {
  stand: { pos: [-0.17, TOP, 0.06] as V3, rotY: 0.55 },
  phone: { pos: [0.1, 0.915, 0.15] as V3, rot: [-0.3, 0.55, 0.05] as V3 },
  tea: { pos: [0.02, TOP, -0.17] as V3, rotY: 0.3 },
  plant: { pos: [-0.3, TOP, -0.2] as V3 },
}

/**
 * Camera position + look-at target for each focus view, framed for a
 * viewport aspect of about 1.15 (the desktop canvas). Narrower viewports pull back.
 */
export const CAMERA_PRESETS: Record<FocusTarget, { position: V3; target: V3 }> = {
  overview: { position: [0.9, 1.5, 1.42], target: [0.0, 0.8, -0.02] },
  phone: { position: [0.36, 1.075, 0.59], target: [0.1, 0.915, 0.15] },
  stand: { position: [0.08, 0.93, 0.56], target: [-0.17, 0.82, 0.06] },
  tea: { position: [0.3, 1.08, 0.32], target: [0.02, 0.8, -0.17] },
}

export const DESIGN_ASPECT = 1.15

export const INTRO_CAMERA: V3 = [2.2, 2.0, 3.0]
