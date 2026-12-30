# Liquid Glass

Pi Roam with a native Mac and iOS Liquid Glass look, in light and dark: floating glass panels, the conversation running
beneath the composer, and glass tabs, switches, pickers, fields and alerts. It has no settings and follows Appearance.

Glass is for what floats over the content; the content stays plain and runs on beneath, as Apple's Human Interface
Guidelines ask. Other plugins get the look wherever they use Pi Roam's own components.

## What draws what

| Pi Roam | Drawn by |
| --- | --- |
| `SwitchRow`, `CheckRow` | `Switch`, `Checkbox` |
| `PickRow` | `GlassTabs` (2–3 short choices), `GlassMenu`, `GlassSelect` (many) |
| `InputRow`, `SearchField` | `GlassInput` |
| `ConfirmSheet`, `ConfirmPopover` | `GlassDialog alert` |
| `PaneTab` | a `GlassLayer` on the tab in use, `GlassLens` travelling between tabs |
| the sidebar, the composer, Share, Scroll to the end | `GlassLayer` (`controls/floating-layer.tsx`) |
| fonts, colours, corners, panels, menus, the scroll edges | `tailwind.css`, on Pi Roam's own design tokens |

The components are [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass)'s.
