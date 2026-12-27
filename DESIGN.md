# PocketArc design system

This is the source of truth for how PocketArc looks, moves and speaks. Values
live in `src/styles/tokens.css`; shared components live in `src/components/ui`
and the console's parts in `src/components/hardware`.
In development, `/__design-system` shows them all.

PocketArc is a handheld console that lives in the browser. A game is a cartridge. Playing is slotting one in. Everything else keeps quiet so those two things feel real.

## The idea: hardware and paper

The interface is made of two materials, and every element belongs to one of them.

**Hardware** is the handheld, its keys and the cartridges. It has a lit top edge, an underside and weight. Use `shell`, `key`, `glass`, `contact` and the `lift-` shadows. Hardware moves when pressed.

**Paper** is everything else: pages, fields, rows, menus. It is flat on `ground` and `surface`, separated by space and `line`. Only menus, dialogs and sheets float, with `lift-paper`.

The test: if you press it to play, it is hardware. If you read it or set it, it is paper.

## Color

- Pages sit on `ground`. Fields, menus and rows use `surface`. Wells and tracks use `recess`.
- `ember` is the A button, on the handheld and on touch. It also marks the one press that starts play on a screen, the selected switch, and the dot in the mark. Labels on it use `on-ember`. Never use it as a background or for decoration.
- When ember must be text, use `ember-text`.
- Cartridge art brings the rest of the color. Do not tint pages to match a game.
- `danger` is crimson and always comes with an icon and a word, so nobody mistakes delete for play.
- `contact` gold appears only on cartridge contacts. `phosphor` appears only on `glass`.
- Every page follows the theme chosen in Settings, or the device when none is chosen. The landing page does too.

The handheld has three shells: Graphite (`shell`), Bone (`shell-bone`) and Tide (`shell-tide`). A shell changes the body only. Keys, bezel and the ember A stay the same, so the console is always recognisable.

## Type

- **Krona One** is the lettering printed on the machine. Use it for the name, page titles, game titles and key letters. It is wide and has one weight, so keep it to a few words and never set it below 15px or in paragraphs. Lettering printed on the hardware itself scales with the hardware, and its name is always given as text nearby or as an accessible label.
- **Geist** is for everything people read or operate: `body`, `label`, `small`.
- **Geist Mono** is for readouts: file names, sizes, key names. Not for section labels.
- Sentence case everywhere. No all-capitals labels, and no small label above a heading.

## Shape and space

- Corners follow size: `radius-key` for small keys, `radius-control` for buttons and fields, `radius-case` for cartridges and dialogs, `radius-panel` for large panels.
- The arc is ours: the handheld's lower edge, the bezel's lower corners and the bowl of the mark share one gesture. Use a large arc once per page at most.
- Spacing is built on 4px. Touch targets are at least 44px, and A and B are 74px on phones.
- The game screen is always 3:2 and never cropped, tilted or covered.

## Motion

- **Press**: 60ms, 2px down. Keys and the Play button only.
- **Slot in**: 320ms, dropping 6 units and settling a hair past the stop. Then the glass reads the cartridge. This is the one theatrical moment; do not add another.
- **Paper**: 120ms color changes. Menus and sheets appear in 160ms.
- Nothing floats, pulses or follows the pointer. With Reduce Motion on, the game simply appears.

## Voice

Plain and warm, written to one player. Say what happens and where things live.

| Say | Not |
| --- | --- |
| Add a game | Import ROM |
| It stays here and is never uploaded. | All settings are validated and stored only on this device. |
| Reading Night Ferry | Loading the self-hosted mGBA core and your local ROM. |
| Restart game | Confirm |
| Not played yet | Never played |

Say "game" for the thing and ".gba file" for the file. Say "save slot" for a snapshot and "cartridge save" for the game's own save.

## Icons

Lucide at 20px with a 1.75 stroke, in `currentColor`. Play is filled; the rest are outlines. Icons sit beside words except in toolbars, where they need an accessible label. No emoji.

## Pictures

Public pages show the handheld and games invented for PocketArc: Night Ferry, Brass Garden, Orbit Post, Moth Lantern and Tide Runner. Never use publishers' box art or characters to promote PocketArc. Inside the app, a player's own games show their own covers.

The handheld is our own design. Do not move it closer to any real console: no matching shell colors, logos, button names in a maker's lettering, or cartridge shapes.

## Accessibility

- Every text color meets 4.5:1 on the grounds named in its note, in both themes.
- Focus is a 3px ring, 3px clear of the control: `focus` on paper, `focus-shell` on hardware.
- State is never color alone. The switch moves, statuses carry a word, the used cartridge says "In the handheld".

## Components

| Component | Rule |
| --- | --- |
| `Button variant="play"` | Starts a game, or adds the first one on an empty screen. One per screen. The only button with an underside; it moves 2px down when pressed. |
| `Button` | Everything else you can do: Import, Export, Save changes. |
| `Button variant="ghost"` | Cancel and low-priority actions. |
| `Button variant="danger"` | Deletes or overwrites. Always leads to, or sits in, a confirm dialog. |
| `Button variant="key"` | A second action beside the Play button on a hardware panel. |
| `Switch` | On moves the knob right and turns it ember on a shell track. |
| `Input`, `Select` | Visible label, 44px tall, 16px text. Errors add an icon and say how to fix the problem. |
| `Dialog`, `Sheet`, `Dropdown` | The only paper that floats. Titles in Krona One. Escape closes. |
| `Badge` | Facts about a game. Not a button. |
| `ButtonLink` | A link that looks like a `Button`, for going somewhere. |
| `BrandMark` | The P mark. Draws in `currentColor`; the dot is always ember. At least 18px, with one dot of clear space. |

| `Handheld` | The console, always 100 by 58 units of its container's width. The game goes in as children. Keys work only when given `onAction`. |
| `Cartridge` | A game: a button with `onSelect`, a link with `to`, otherwise a picture. Without a cover it prints the title. Say "In the handheld" beside a used one. |
| `TouchKey` | One on-screen control for phones. Its sizes are fixed because players' saved layouts depend on them. Phones under 360px wide and the Large preset get their own spacing until the player moves a key. The Size setting stops growing keys before they touch. |

Below about 900px wide, the handheld's keys are too small to be the only way to
play by touch. Use `TouchKey` there. When the handheld is only a picture, leave
out `onAction` so its keys are not focusable.

Name the result on every button: "Delete game", not "Confirm". Nothing scales
on hover.

## The shelf

The app opens on the shelf at `/app`. The last game played is in the handheld
panel at the top with its last picture; every game is a cartridge below, and
the one in the handheld shows as used. The panel holds the screen's one ember
press. The page keeps search, sort, grid and list, and takes dropped files
anywhere.

Covers are cartridge labels: cropped to fill, never shown as loose boxes. A
game's own page shows the same cartridge larger.

Continue starts from the cartridge save, not the auto save. The panel says so
while an auto save exists. Change the words if that behavior changes.

## Saves and Settings

The app has three places: Shelf, Saves and Settings. Saves opens with how much
space PocketArc uses, then each game's cartridge save and slots, then backups.

Settings are rows with a line between them, not cards. They save as they
change, so there is no Save button. Say what a setting does for the player.

The shell color (Graphite, Bone or Tide) follows the player everywhere: the
shelf, the play screen, the phone controls and the landing page.

Notices about the app itself wait until the game is closed.

## Tokens

Values that differ by theme are written light / dark.

### Color

| Token | Value | Use |
| --- | --- | --- |
| `--ground` | #f1f3f2 / #131617 | Page background: the bench everything sits on. |
| `--surface` | #ffffff / #1c2022 | Raised paper: menus, dialogs, fields, rows. |
| `--recess` | #e3e7e6 / #0c0e0f | Cut-in areas: slots, segmented tracks, wells behind the handheld. |
| `--line` | #cfd5d4 / #31373a | Decorative hairlines between rows. Never the only edge of a control. |
| `--line-strong` | #7a8488 / #717b80 | Control outlines. 3:1 on ground and surface. |
| `--ink` | #14181a / #eff2f1 | Headings and body on ground, surface and recess. |
| `--ink-2` | #454d51 / #b3babd | Supporting copy on ground, surface and recess. |
| `--ink-3` | #596267 / #8f989c | Metadata and hints on ground, surface and recess. The quietest text allowed. |
| `--ember` | #f2542d | The A button. One primary press per screen, plus the mark. Never a background wash. |
| `--ember-deep` | #a8310f | Underside of an ember key. |
| `--ember-text` | #ad300f / #ff8a68 | Ember when it has to be text: links, current state. On ground and surface. |
| `--on-ember` | #1c0a04 | Labels and icons on ember. |
| `--shell` | #3a4248 | Handheld body and cartridge cases. Default colourway, Graphite. |
| `--shell-hi` | #525c63 | Lit top edge of the shell. |
| `--shell-lo` | #22282c / #1b2023 | Underside of the shell. |
| `--shell-ink` | #eef1f1 | Printed lettering on shell. |
| `--shell-ink-2` | #b9c1c5 | Small print on shell. |
| `--shell-bone` | #d9dad4 | Bone colourway body. Lettering switches to key. |
| `--shell-tide` | #1d5561 | Tide colourway body. |
| `--key` | #1f2427 | D-pad, B, shoulder and system keys. |
| `--key-hi` | #343b40 | Lit face of a key, and its hover. |
| `--key-lo` | #0d1011 | Underside of a key; the bezel around the screen. |
| `--glass` | #0a100d | The screen when nothing is running. |
| `--phosphor` | #cdf3d2 | Text on glass: boot, reading and error messages. |
| `--phosphor-dim` | #7fa587 | Secondary text on glass. |
| `--contact` | #dca63a | Cartridge contacts. Nothing else is gold. |
| `--focus` | #1a5fd0 / #8fbcff | Focus ring on ground, surface and recess. |
| `--focus-shell` | #d6e6ff | Focus ring on shell, key and glass. |
| `--ok` | #1b6e47 / #62cd95 | Saved, stored, connected. Always beside a word. |
| `--warn` | #7d5200 / #eeb94f | Storage nearly full, save is old. Always beside a word. |
| `--danger` | #a80f3c / #ff8fa8 | Delete and unrecoverable errors. Crimson, so it is never confused with ember. |

### Spacing

| Token | Value | Use |
| --- | --- | --- |
| `--space-1` | 4px | Icon to label. |
| `--space-2` | 8px | Inside controls, between keys. |
| `--space-3` | 12px | Row padding. |
| `--space-4` | 16px | Phone gutter, default gap. |
| `--space-6` | 24px | Panel padding, cartridge gap. |
| `--space-8` | 32px | Desktop gutter. |
| `--space-12` | 48px | Between groups. |
| `--space-16` | 64px | Between page sections. |
| `--space-24` | 96px | Between landing sections. |

`--space-10` (40px) and `--space-32` (128px) also exist for page layout.

### Radius

| Token | Value | Use |
| --- | --- | --- |
| `--radius-key` | 8px | Small keys, menu rows, tags. |
| `--radius-control` | 12px | Buttons, fields, D-pad arms. |
| `--radius-case` | 16px | Cartridges, save slots, dialogs. |
| `--radius-panel` | 24px | Large panels and sheets. |
| `--radius-shell` | 44px | The handheld body. |
| `--radius-full` | 9999px | Switches, A and B, status dots. |

### Depth

| Token | Use |
| --- | --- |
| `--lift-key` | A key at rest. Pressed: move down 2px and use lift-key-down. |
| `--lift-key-down` | A key being pressed. |
| `--lift-ember` | The ember key at rest. |
| `--lift-case` | Cartridges lying on the bench. |
| `--lift-shell` | The handheld. One per screen. |
| `--lift-paper` | Menus, dialogs and sheets only. |

## Playing

With a mouse and room for the shell, the game runs inside the handheld. Its
keys go down with the keyboard, a controller or a click. Full screen is one
press away, and the size you left it at is remembered. Controls above the game
fade after three seconds and return when the pointer moves.

On a phone the page is the console: glass and bezel on top, keys on the shell
below. On its side, the keys lie over the edges of the game. Players' saved
key layouts are fractions of the key area, so do not change that area's size.

The play menu and save slots share one tray. It sits beside the handheld on a
wide screen and rises from the bottom on a phone. Opening it pauses the game;
closing it resumes, unless the player had paused. An empty `SaveSlot` is its
own save button. Replacing or deleting a filled one asks first.

The game runs in a frame that reloads if it moves in the document. Change its
size with styles only, and never render it in a different parent.
