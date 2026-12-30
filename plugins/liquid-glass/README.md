# Liquid Glass

Pi Roam with a native Mac and iOS Liquid Glass look, in light and dark: floating glass panels, the conversation running
beneath the composer, and glass tabs, switches, pickers, fields and alerts. It has no settings and follows Appearance.

Glass is for what floats over the content; the content stays plain and runs on beneath, as Apple's Human Interface
Guidelines ask. Other plugins get the look wherever they use Pi Roam's own components.

## How it plugs in

| Pi Roam's extension point | What it draws |
| --- | --- |
| design tokens (`tailwind.css`) | the system's font, colours, corners and shadows, for everything Elanor and other plugins draw, with every state (hover, press, focus) |
| `SwitchRow`, `CheckRow`, `PickRow`, `InputRow`, `SearchField` | the kit's `Switch`, `Checkbox`, `GlassTabs`, `GlassMenu`, `GlassSelect` and `GlassInput` |
| `RowList` | a settings group as one rounded card |
| `ConfirmSheet`, `ConfirmPopover` | the kit's `GlassDialog` |
| `PaneTabBar`, `PaneTab`, `SessionStripView` | the tabs over panes and on a phone: glass on the tab in use, `GlassLens` travelling between tabs |
| `TranscriptColumn`, `TranscriptDock` | the composer standing over the transcript's end, which runs on beneath it |
| `composerPart` (`controls`) | the composer's glass |
| `TitleBarView`, `ComposerFooterView` | Pi Roam's own, with a piece moved or recoloured |
| `CodingRailSections` (`header`) | nothing: a mark by which the stylesheet makes the rail's place a panel |

The components are [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass)'s.

## Not yet an extension point

Three things have no documented name in Pi Roam 1.12. Each is used in one place, and says what happens without it:

- `--transcript-dock-overlap` (`controls/dock.tsx`): the room the transcript keeps for what stands over its end. Without
  it the last lines would end behind the composer.
- `data-title-row="up"` (`tailwind.css`): whether the tabs stand in the window's top row. Without it they stand below it.
- `data-icon-button`, `data-hierarchy` (Elanor) and `data-base-ui-portal` (Base UI): round floating buttons, and dialogs
  the kit's glass can see. Without them the buttons are square and the glass shows the page.
