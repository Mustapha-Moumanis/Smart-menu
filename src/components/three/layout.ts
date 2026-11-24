import type { FocusTarget } from '../../data/catalog'
import { TABLE_TOP_Y as TOP } from './Table'

type V3 = [number, number, number]

/** Where every object sits on the table (metres, table centre = origin). */
export const LAYOUT = {
  stand: { pos: [-0.12, TOP, 0.0] as V3, rotY: 0.5 },
  phone: { pos: [0.075, 0.915, 0.13] as V3, rot: [-0.3, 0.55, 0.05] as V3 },
  tablet: { pos: [0.15, TOP, -0.2] as V3, rotY: 0.2 },
  card: { pos: [-0.06, 0.82, 0.26] as V3, rot: [-0.95, 0.35, 0.3] as V3 },
  puck: { pos: [0.25, TOP, 0.17] as V3 },
  holo: { pos: [-0.15, TOP, -0.25] as V3 },
  cup: { pos: [-0.33, TOP, -0.03] as V3 },
  plant: { pos: [0.36, TOP, -0.08] as V3 },
}

/**
 * Camera position + look-at target for each focus view, framed for a
 * viewport aspect of about 1.15 (the desktop canvas). Narrower viewports pull back.
 */
export const CAMERA_PRESETS: Record<FocusTarget, { position: V3; target: V3 }> = {
  overview: { position: [0.9, 1.5, 1.42], target: [0.0, 0.8, -0.02] },
  stand: { position: [0.12, 0.93, 0.49], target: [-0.12, 0.82, 0.0] },
  phone: { position: [0.335, 1.075, 0.57], target: [0.075, 0.915, 0.13] },
  tablet: { position: [0.285, 1.02, 0.37], target: [0.15, 0.84, -0.2] },
  analytics: { position: [-0.3, 1.15, 0.6], target: [-0.15, 0.93, -0.25] },
}

export const DESIGN_ASPECT = 1.15

export const INTRO_CAMERA: V3 = [2.2, 2.0, 3.0]
