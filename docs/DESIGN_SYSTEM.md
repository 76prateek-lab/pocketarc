# Design System

[`DESIGN.md`](../DESIGN.md) is the authoritative visual reference. PocketArc's
implementation lives in `src/styles` and `src/components/ui`.

## Foundations

- `tokens.css` defines the color, spacing, radius, layout, shadow, focus, and
  motion values. Product code should use these variables instead of literals.
- `typography.css` loads the bundled Krona One, Geist and Geist Mono fonts and
  defines the approved typography classes.
- `reset.css` provides predictable sizing and reduced-motion behavior.
- `global.css` applies the base canvas, text, selection, and focus behavior.
- `utilities.css` contains layout and accessibility helpers.

The interface has two materials: hardware, which has depth and moves when
pressed, and paper, which is flat. Ember orange marks the press that starts
play. `tokens.test.ts` checks text and control contrast in both themes.

The player's shell color comes from `appearance.shell`. Put `data-shell` on
anything made of the shell and use `--body`, `--print` and `--print-focus`.

PocketArc supports `light` (the default), `dark`, and `system` appearance settings. Dark mode
uses the same semantic color and elevation tokens through the
`data-theme="dark"` root attribute; components must not introduce a separate
dark-mode visual language. IndexedDB is the source of truth, while a small
local preference mirror prevents a light flash before React starts.

## Primitives

The public primitive exports are available from `@/components/ui`:

- `Button` and `IconButton`
- `Input`, `Select`, and `Switch`
- `Badge` and `StatusDot`
- `Dialog` and `Sheet`
- `Dropdown` and `Tooltip`
- `Skeleton` and `EmptyState`

All interactive primitives expose semantic HTML, keyboard access, and visible
focus. Dialogs and sheets close with Escape, contain keyboard focus while open,
and restore focus when closed. Dropdown menus support Arrow Up, Arrow Down,
Escape, and Tab behavior.

## Hardware

`@/components/hardware` exports `Handheld`, `HandheldMessage`, `Cartridge` and
`TouchKey`. They draw the console and report key presses through `onAction`.
They must not import the emulator or storage: a page passes the game frame in as
children and connects `onAction` to `InputManager.touch`.

Keys are drawn in em (`keys.module.css`), so the handheld, the touch controls
and the touch layout editor share one drawing at different sizes.
`TOUCH_KEY_SIZES` is the single source for touch sizes.

## Development preview

During Vite development, `/__design-system` renders every primitive and key
state. Its route is guarded by `import.meta.env.DEV`, so it is absent from
production builds and is never included in product navigation.
