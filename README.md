# Smart Menu: Garden Fès

Two pages for **Garden Fès – Coffee & Restaurant**, a garden café-restaurant in
the Fès medina:

1. **Guest menu** (`menu.html`): the page guests open by scanning the QR code
   on their table.
2. **Landing page** (`index.html`): the restaurant's front page, built around
   a 3D garden table that shows the real menu.

## Landing page

- **Intro:** location, headline, short description, a button to the full menu
  and the Tripadvisor reviews.
- **3D table:** a round green zellige table in the garden at night, with a
  phone, the QR code stand of table 7, a mint-tea tray and a plant. Drag to
  turn around it, scroll to zoom, click an object to look at it closely. The
  buttons under the scene switch between four views: table, menu, QR code and
  mint tea.
- **Live menu on the phone:** the phone screen is drawn from the same menu data
  as the guest page. Picking a section in the "What's on the table" panel shows
  it on the phone.
- **QR code:** the code on the stand opens the guest menu of this site for
  table 7.
- **English/French:** the switch in the header changes the page, the panel and
  the phone screen. The choice is shared with the guest menu.
- **Without WebGL:** a simple drawing replaces the 3D scene; the rest of the
  page works the same.

## Guest menu

Mobile-first menu in English and French, prices in Moroccan dirhams.

- **Header:** restaurant name, short description, location, practical notes
  (cash only, Wi-Fi, dogs), table number from the QR link and an EN/FR switch.
- **Sections:** breakfast & brunch, soups & starters, tagines, couscous, Fès
  specialities, pizza, desserts, coffee/tea/juices.
- **Navigation:** sticky section tabs that follow the scroll, plus a search
  that matches dish names and ingredients in both languages ("poulet" finds
  the chicken in English too).
- **Filters:** vegetarian, spicy and house favourite. The same badges appear
  on the dishes.
- **Dish details:** a sheet that slides up with the full description, serving
  size, availability and allergens. Close it by dragging down, tapping outside
  or pressing Escape.
- **Footer:** location, good-to-know notes, a Tripadvisor review link and
  Instagram.

### Editing the menu

Everything comes from one file: **`src/data/menu.ts`**.

- **Change a dish or a price:** edit its entry. Each text has `en` and `fr`.
- **Add a photo:** put the image in `public/menu-photos/` and add
  `photo: 'harira.jpg'` to the dish. Dishes without a photo show a zellige
  tile drawing instead.
- **Badges:** `tags: ['vegetarian' | 'spicy' | 'chef']` (`chef` shows as
  "House favourite").
- **Other dish fields:** `allergens`, `serves` (e.g. 2 or 4), and `note`
  (e.g. "In season").
- **Restaurant details:** the `RESTAURANT` block. `phone`, `hours` and
  `address` are optional and only shown once filled in.

### QR links

Open the menu with a table number and, optionally, a language:

```
https://<your-site>/menu.html?table=12
https://<your-site>/menu.html?table=12&lang=fr
```

Without `lang`, the menu uses the guest's last choice, then their phone's
language, then English.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173/menu.html and http://localhost:5173/
npm run build      # type-check + production build of both pages into dist/
npm run preview    # serve the production build
```

## Stack

| Concern | Library |
| --- | --- |
| Build | Vite (two pages) + React 19 + TypeScript |
| Styling | Tailwind CSS v4 |
| UI animation | motion |
| Icons / fonts | lucide-react, Fontsource (Inter, Fraunces) |
| 3D (landing) | three.js, @react-three/fiber, @react-three/drei |
| State (landing) | zustand |
| QR codes (landing) | qrcode |

## Where things live

```
menu.html                        guest menu entry
index.html                       landing page entry
public/menu-photos/              dish photos (optional)
src/
  data/menu.ts                   the restaurant and its menu  ← edit here
  menu/
    MenuApp.tsx                  page: search, filters, sections, scroll-following tabs
    i18n.ts                      English/French labels, prices, language detection
    menu.css                     colours and fonts of the menu
    components/
      Hero.tsx                   header with name, notes and language switch
      CategoryBar.tsx            sticky section tabs and search field
      DishCard.tsx               dish rows, badges, house favourites row
      DishSheet.tsx              dish details sheet
      Footer.tsx                 location, notes, review and Instagram links
      art.tsx                    zellige pattern and dish drawings (SVG)
      decor.tsx                  star mark, diamond band, photo-or-drawing
    art-data.ts                  tile colours, dish drawings and canvas painters
                                 shared by the menu page and the 3D phone
  styles/tokens.css              colours and fonts shared by both pages
  App.tsx                        landing: header, garden section, footer
  landing/
    GardenSection.tsx            intro, 3D stage, view buttons, menu panel
    Garden.tsx                   leaves and string lights behind the table
    strings.ts                   English/French texts of the landing page
  store/landing.ts               landing state: language, section, camera view
  lib/links.ts                   links to the guest menu (and the QR code URL)
  components/three/
    Scene.tsx                    canvas, lights, camera views
    layout.ts                    where each object sits; camera positions
    Table.tsx                    the zellige table
    Devices.tsx                  the phone showing the menu
    QrStand.tsx                  cedar QR code stand
    TeaSet.tsx                   brass tray, teapot and tea glasses
    Props.tsx                    the plant
    textures/draw.ts             canvas drawings: phone screen, QR card, wood
```
