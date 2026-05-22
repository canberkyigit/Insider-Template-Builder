# Interactive Template Builder

Vue 3 + TypeScript popup template builder for the Insider trial day case. It lets a marketer build a fixed-size popup by dragging editable elements onto a canvas, then save, load, delete, preview, import, and export templates.

## Setup

```bash
npm install
npm run server
npm run dev
npm run test
```

The frontend runs on `http://localhost:5173`. The Express API runs on `http://localhost:4000` and stores templates in `server/templates.json`.

## Validation

```bash
npm run typecheck
npm run test
npm run build
```

## What Is Included

- Fixed `400x500` editable popup canvas
- Drag palette for heading, text, button, and image elements
- Canvas selection, moving, corner resizing, and deletion
- Live properties panel for content, colors, font size, alignment, image URL, alt text, button radius, position, and size
- Backend endpoints:
  - `GET /api/templates`
  - `POST /api/templates`
  - `DELETE /api/templates/:id`
- Saved template list with load and delete actions
- New blank template action after loading or editing a saved template
- JSON export and JSON import
- Preview modal
- Vuex store for builder state
- Undo/redo with `Ctrl/Cmd+Z`, `Ctrl/Cmd+Y`, and `Shift+Cmd/Ctrl+Z`
- Z-order controls
- Snap-to-grid toggle
- Keyboard shortcuts: delete/backspace, arrow nudging, copy/paste
- Jest tests for element behavior and history behavior

## Architecture Notes

The UI is intentionally compact and interview-friendly. `src/store.ts` keeps one main source of truth in Vuex: the current template. `TemplateBuilder.vue` handles user actions and commits small mutations to Vuex. `PopupElement.vue` only renders one popup element, so canvas and preview share the same simple visual code. Shared TypeScript types live in `src/types.ts`, and small pure helpers in `src/utils` handle element creation, canvas bounds, duplication, and undo/redo history.

The backend is a small Express server with JSON-file persistence. No external database is needed for the case.

## Assumptions

- The canvas size is fixed at `400x500`, as suggested in the case brief.
- Element layer order is represented by array order. Later elements render above earlier elements.
- Imported JSON should follow the expected `Template` shape. The importer applies safe fallbacks for missing basic fields.

## With More Time

- Add richer validation and user-facing toast messages for API or import errors.
- Add drag handles for rotating elements.
- Add multi-select and grouping.
- Add a deployed demo URL.
