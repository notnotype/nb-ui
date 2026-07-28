# nb-ui

Shared Vue/Nuxt UI primitives for NeuroBook-derived projects.

## Local development

```bash
bun install
bun run dev
```

## Use from a sibling app

Register this package with Bun:

```bash
cd ../nb-ui
bun link
```

Then reference the registered package name from the sibling app:

```json
"@notnotype/nb-ui": "link:@notnotype/nb-ui"
```

Install from the app:

```bash
cd ../some-app
bun install
```

Do not use `link:../nb-ui`: Bun 1.3.14 on Windows expects linked dependencies to reference a registered package name, not a relative path.

## Nuxt module

In `nuxt.config.ts`:

```ts
export default defineNuxtConfig({
    modules: ["@notnotype/nb-ui/nuxt"],
});
```

The module auto-registers Vue components and composables.

## Manual imports

Components can also be imported explicitly:

```ts
import {Button, Dialog, IconButton, Notification, Panel, SegmentedControl} from "@notnotype/nb-ui/components";
import {useNotification} from "@notnotype/nb-ui/composables";
```

## Components

- `Button`：primary / secondary / subtle / danger / ghost variants, `sm` / `md` sizes, block and loading states.
- `Panel`：shared bordered panel surface. `padding="none"` removes padding and clips content for full-bleed tables/lists.
- `Badge`：status label with `neutral / accent / success / warning / danger` tones, `soft / outline / solid` variants, optional dot and icon.
- `Tabs`：line-style tab bar (tab semantics, arrow-key / Home / End navigation); content panels are rendered by the consumer.
- `Pagination`：page numbers with ellipsis folding (`paginationRange` is exported for custom renders), prev/next buttons.
- `Table`：presentational data table with typed column config, `cell-<key>` slots, loading and empty states. Sorting/selection stay in the consumer.
- `FileTree`：controlled file/directory tree with selection, expansion, keyboard navigation, optional drag-and-drop move intents, context-menu events, and node slots. Data mutation stays in the consumer.
- `Spinner` / `Skeleton` / `EmptyState`：async-state primitives for panels, tables, and lists.
- `Tooltip`：hover (delayed) / focus (immediate) tooltip with `top / bottom / left / right` placement; no collision flipping.
- `Dialog` / `Notification` / `NotificationViewport`：feedback primitives. Dialog traps focus (Tab cycles inside, focus restored on close) and locks body scroll while open. Toast notifications pause auto-dismiss while hovered.
- `DialogWindow`：non-modal draggable floating window (frosted glass, keeps a corner inside the viewport). Set `closeOnEsc: false` when stacked with a modal Dialog.
- `ContextMenu`：right-click menu with one-level submenus, shortcuts, danger tone, and viewport-edge flipping (`ContextMenuItem`).
- `Dropdown` / `IconButton` / `SegmentedControl` / `SwitchField`：compact controls with stable ids and basic ARIA semantics. `DropdownItem` supports `separator: true` rows and `tone: "danger"`; the menu is fully keyboard navigable (arrows / Home / End / Esc).
- `FormField` / `FormInput` / `FormNumberInput` / `FormSelect` / `FormTextarea` / `FormCheckbox` / `Combobox` / `TagInput`：form primitives with common HTML attributes. `FormField` provides generated input ids, `required`, `aria-describedby`, and `aria-invalid` to nested form inputs; inputs inside an errored field render a `--status-danger` border and danger focus glow automatically. `Combobox` supports full keyboard navigation (arrows / Home / End / Enter / Esc with `aria-activedescendant`).

Icons used inside nb-ui components must be safelisted in the host app's UnoCSS config (linked package sources may not be scanned reliably). The canonical list is exported — do not hand-copy it:

```ts
import {NB_UI_ICON_SAFELIST} from "@notnotype/nb-ui/uno";

export default defineConfig({safelist: [...NB_UI_ICON_SAFELIST]});
```

Shared style registries (register instead of copying values):

- `NB_Z_INDEX` (`@notnotype/nb-ui/theme`) — overlay z-indexes; bind via `:style`.
- `.nb-ui-control` / `.nb-ui-control-invalid` (styles.css) — form control border + focus glow states; field components toggle the invalid class from FormField context.
- `.nb-ui-popover-surface` (styles.css) — floating panel border/background/shadow (Dropdown, Combobox, ContextMenu, Tooltip, Dialog).
- `.nb-ui-menu-item-danger` (styles.css) — destructive menu items (Dropdown, ContextMenu).

## Theme

The host app must provide the base theme CSS variables listed in `src/theme/theme-contract.ts`.

```ts
import {applyNbTheme, defaultDarkTheme} from "@notnotype/nb-ui/theme";

applyNbTheme(document.body, defaultDarkTheme);
```

Required public tokens:

```text
--color-scheme
--bg-main
--bg-panel
--bg-subtle
--bg-hover
--bg-input
--text-main
--text-secondary
--text-muted
--text-inverse
--border-color
--border-strong
--accent-main
--accent-bg
--accent-text
--status-success
--status-warning
--status-danger
--shadow-panel
--overlay-bg
```

`defaultDarkTheme` and `defaultLightTheme` are aliases of the built-in presets (single source). Five presets ship with the library:

```ts
import {applyNbTheme, nbThemePresets, nbThemePresetIds, nbThemePresetMeta, NB_DEFAULT_PRESET_ID} from "@notnotype/nb-ui/theme";

applyNbTheme(document.body, nbThemePresets["tokyo-night"]);
```

Preset ids: `dark` (default) / `light` / `catppuccin` / `dracula` / `tokyo-night`. Products can extend the theme with extra `--*` variables, but nb-ui components only depend on the listed public tokens.

For the full theme session (apply + localStorage persistence + startup restore), use `createThemeStore` instead of re-implementing it per app:

```ts
// app/composables/useTheme.ts — module-level create = app-wide singleton
import {createThemeStore} from "@notnotype/nb-ui/theme";

const store = createThemeStore({storageKey: "my-app-theme"});
export function useTheme() {
    return store;
}
```

`createThemeStore` accepts custom `themes` / `meta` tables for products that ship their own theme ids.
