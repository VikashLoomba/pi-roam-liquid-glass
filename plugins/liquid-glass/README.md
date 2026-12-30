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
| `RailFootView` | the foot with the same controls, and the sidebar's glass, which stands on the sidebar as the foot does |
| `TitleBarView`, `ComposerFooterView` | Pi Roam's own, with a piece moved or recoloured |
| `CodingRailSections` (`header`) | nothing: a mark right after Search, by which the stylesheet makes the rail's place a panel and Search a field |

The components are [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass)'s.

## What the stylesheet goes by

Never a class name of Pi Roam's or Elanor's, nor a test hook, but what their docs name:

| | Named in |
| --- | --- |
| design tokens, `data-color-scheme`, popups at the end of `body` | Elanor, "Application setup" |
| `data-icon-button`, `data-hierarchy` ("through which containers style it") | Elanor, "Icon button" |
| `data-top-band`, `--band-clear-left`, `--band-clear-right`, `--title-row-block-size` | Pi Roam, `target-api.md` §21, `apps.md` |
| `data-main-foot`, `data-selectable`, `--transcript-composer-hang` | Pi Roam, `page.md`, `sessions.md` |
| Search's order in the rail's header (2) | Pi Roam, `apps.md`, "The rail's extension points" |

One name is in Pi Roam's code only: `--transcript-dock-overlap`, by which its coding plugin asks the transcript for room
at its end, and this one does too. `controls/dock.tsx` checks that the room is there, and else leaves the composer below
the transcript, where Pi Roam puts it.
