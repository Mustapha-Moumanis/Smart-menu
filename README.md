# Smart Menu — plan builder landing page

A one-section landing page where restaurant owners build their Smart Menu plan
and watch it come to life on a 3D café table in real time.

- **Plan & billing** — Starter / Pro / Business, monthly or yearly (−20%).
- **Branding** — restaurant name, brand colour and menu theme are drawn live onto
  the guest's phone, the QR table stand (with a real, scannable QR code) and the
  staff tablet.
- **Table stands** — clear acrylic, bamboo or brushed steel, plus a table count
  that drives the one-time hardware price.
- **Add-ons** — each one appears on the table when switched on: staff tablet
  (ordering), payment card, language chips, call-a-waiter puck and an analytics
  hologram.
- **Live quote** — animated monthly price, savings and a full breakdown, with a
  free-trial dialog.

Drag to orbit, scroll to zoom, click any object (or use the view switcher) to
fly the camera to it.

## Stack

| Concern | Library |
| --- | --- |
| Build | Vite + React 19 + TypeScript |
| 3D | three.js, @react-three/fiber, @react-three/drei |
| State | zustand |
| UI animation | motion |
| Styling | Tailwind CSS v4 |
| Icons / fonts | lucide-react, Fontsource (Inter, Fraunces) |
| QR codes | qrcode |

The 3D models are built from code (no GLTF files), and every screen and print
texture is painted onto a 2D canvas, so the page needs no external assets and
works offline.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

## Where things live

```
src/
  data/catalog.ts            plans, add-ons, materials, pricing rules  ← edit prices here
  store/configurator.ts      zustand store shared by the UI and the 3D scene
  components/
    PlanCustomizer.tsx       the section: headline, 3D viewport, view switcher
    configurator/Panel.tsx   the four configuration steps
    configurator/Summary.tsx live price, breakdown and trial dialog
    three/Scene.tsx          canvas, lights, camera rig, object placement
    three/layout.ts          object positions + camera presets per view
    three/QrStand.tsx        QR table tent (3 materials)
    three/Devices.tsx        guest phone, staff tablet, payment card
    three/Props.tsx          waiter puck, hologram, language chips, cup, plant
    three/textures/draw.ts   canvas painters for screens, QR card, wood grain
```
