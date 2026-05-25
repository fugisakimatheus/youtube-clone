# YouTube Clone

A front-end learning project that recreates the YouTube home experience: dark theme, sticky header, fixed sidebar, and a responsive grid of video preview cards. UI copy is in Brazilian Portuguese. There is no backend, routing library, or real video playback—layout and interactions are visual only.

## Features

- **Header** — Logo, search bar, voice search, create/notifications actions, and a random avatar (Faker)
- **Sidebar** — Navigation sections (Home, Shorts, subscriptions, library, Explore, YouTube apps) with Iconify icons
- **Preview cards** — Thumbnail, channel avatar, title, channel name, view count, and relative publish time
- **Dynamic hover tint** — On hover, each card’s background is tinted using the predominant color extracted from its thumbnail (canvas + HSL analysis)
- **Mock data** — 14 videos and 4 subscribed channels generated at startup with `@faker-js/faker` (`pt_BR` locale, Picsum thumbnails)

## Tech stack

| Layer | Choice |
|-------|--------|
| Runtime | React 19 |
| Language | TypeScript 6 |
| Build | Vite 8 |
| Styling | Tailwind CSS 4 (`@tailwindcss/vite`) |
| Icons | Iconify (`@iconify/react`) |
| Mock data | Faker.js 10 (`pt_BR`) |
| Font | Roboto (`@fontsource/roboto`) |
| Lint / format | Biome |

## Architecture

```mermaid
flowchart TB
  subgraph entry [Entry]
    main["main.tsx"]
    globals["globals.css"]
  end

  subgraph app [App shell]
    App["App.tsx"]
    Header["Header"]
    Sidebar["Sidebar"]
    Grid["Preview grid"]
  end

  subgraph data [Data]
    mock["data/mock-data.ts"]
    faker["@faker-js/faker pt_BR"]
  end

  subgraph card [Preview card]
    PC["PreviewCard"]
    dom["lib/dominant-color.ts"]
    canvas["Canvas pixel sampling"]
  end

  main --> App
  globals --> main
  App --> Header
  App --> Sidebar
  App --> Grid
  mock --> faker
  mock --> App
  App --> PC
  PC --> dom
  dom --> canvas
```

### Layout

```
┌─────────────────────────────────────────────────────────────┐
│  Header (sticky, 56px, 12-column grid, backdrop blur)       │
├──────────┬──────────────────────────────────────────────────┤
│ Sidebar  │  Main content (ml-60)                          │
│ fixed    │  Responsive grid: 1 / 2 / 3 columns              │
│ 240px    │  14 × PreviewCard                                │
└──────────┴──────────────────────────────────────────────────┘
```

- **Header** spans full width; **sidebar** is `fixed` under the header (`top-14`, `w-60`).
- **Main** is offset with `ml-60` so content does not sit under the sidebar.

### Project structure

```
src/
├── main.tsx                 # React root, imports globals.css
├── App.tsx                  # Composes layout and feeds mock data
├── globals.css              # Tailwind theme tokens, Roboto, scrollbar
├── data/
│   └── mock-data.ts         # Faker-generated cards & channels
├── lib/
│   └── dominant-color.ts    # Thumbnail → hover background color
└── components/
    ├── header/index.tsx     # Top bar (search, actions)
    ├── sidebar/index.tsx    # Left nav + subscription channels
    └── preview-card/index.tsx
```

### Data flow

1. **`mock-data.ts`** builds `previewCards` and `subscribedChannels` once when the module loads (new random data on each full page reload).
2. **`App.tsx`** passes channels to `Sidebar` and spreads each card into `PreviewCard`.
3. **`PreviewCard`** loads the thumbnail with `crossOrigin="anonymous"`, then calls `getHoverBackgroundFromImage()` to set an inline hover background. Falls back to `bg-button` (`#272727`) if extraction fails (e.g. CORS).

### Dominant color (`lib/dominant-color.ts`)

Inspired by [Color Thief](https://lokeshdhakar.com/projects/colorthief/)-style extraction:

1. Downsample the thumbnail to a small canvas (~80px wide).
2. Sample pixels with stride 2; skip near-black, near-white, and transparent pixels.
3. Bucket by **HSL hue** (36 bins); low-saturation pixels go to a gray bucket.
4. **Center-weight** samples so letterboxing and edges matter less.
5. Score buckets: `population × saturation × lightness curve`, preferring chromatic hues.
6. **`toHoverBackground()`** keeps hue but clamps saturation/lightness for readable dark-theme hovers.

## Theme tokens

Defined in `src/globals.css` via Tailwind `@theme`:

| Token | Value | Usage |
|-------|-------|--------|
| `background` | `#0f0f0f` | Page / sidebar |
| `foreground` | `#f1f1f1` | Text |
| `button` | `#272727` | Surfaces, inputs |
| `brand` | `#f03` | YouTube red accents |

## Getting started

Requires [Node.js](https://nodejs.org/) and [pnpm](https://pnpm.io/).

```bash
pnpm install
pnpm dev
```

Open the URL shown in the terminal (typically `http://localhost:5173`).

### Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start Vite dev server with HMR |
| `pnpm build` | Typecheck (`tsc -b`) and production build |
| `pnpm preview` | Serve the `dist/` build locally |
| `pnpm lint` | Run Biome checks |
| `pnpm lint:fix` | Biome check with auto-fix |
| `pnpm format` | Format with Biome |

## Configuration

- **`vite.config.ts`** — React plugin + Tailwind Vite plugin
- **`biome.json`** — Formatter (tabs) and linter
- **`tsconfig.json`** — Project references (`tsconfig.app.json`, `tsconfig.node.json`)

## Notes

- Thumbnail URLs come from [Picsum Photos](https://picsum.photos/); they require CORS for canvas color sampling.
- Sidebar links use placeholder `href`s (`/`, `/shorts`, `/channel/:id`, etc.)—no client router is configured.
- This repo is for UI practice, not a production YouTube alternative.

## License

Private learning project (`package.json` → `"private": true`).
