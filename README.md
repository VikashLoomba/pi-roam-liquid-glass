# Liquid Glass for Pi Roam

A theme plugin for [Pi Roam](https://pi.dev) that gives it a native Mac and iOS Liquid Glass look, in light and dark.
Its glass comes from [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass).

![A session in light mode: a floating glass sidebar, the conversation running under a glass composer, and the changes in a panel of their own](screenshots/light-session.png)

![The same session in dark mode](screenshots/dark-session.png)

- **Floating panels.** The sidebar and the panes beside the conversation are rounded panels set into the window.
- **Content under glass.** The conversation scrolls beneath the composer and the tabs, and blurs through.
- **Glass controls.** Tabs, switches, checkboxes, pickers, text fields, search and alerts.
- **System details.** The system font and blue, nested corners, grouped settings, and a command menu like Spotlight.
- **Phones too.** The drawer, tabs and composer take the same shapes.

Other plugins get the look by themselves wherever they use Pi Roam's own components. Turning the plugin off brings Pi
Roam's look back at once.

<details>
<summary>More screenshots</summary>

![Settings](screenshots/light-settings.png)
![The command menu](screenshots/dark-command-menu.png)
![Split panes](screenshots/dark-split.png)
![A phone: the start screen, the drawer and a session](screenshots/phone.png)

The screenshots use Inter in place of Apple's system font, which only Apple's devices have.

</details>

## Install

In Pi Roam, open **Plugins → Add plugin** and enter:

```text
git:github.com/VikashLoomba/pi-roam-liquid-glass
```

Or from a terminal:

```sh
pi-roam plugin install git:github.com/VikashLoomba/pi-roam-liquid-glass
```

Reload open Pi Roam pages once after installing. Requires Pi Roam `1.12.0` or newer.

## Good to know

- It replaces Pi Roam's typeface and accent colour with the system's.
- On devices without Apple's system font, the device's own is used.
- Without WebGL2, the glass is drawn in plain CSS.
- It was tested in Chrome. Safari, Firefox and real phones have not been tried yet.
- Its own few labels are in English and German.

## Development

```sh
npm install --ignore-scripts
npm run build    # styles.css, csp.ts and kit.js, which are checked in: installing builds nothing
npm run format
npm run check
```

The plugin is in [`plugins/liquid-glass`](plugins/liquid-glass). Its `components/liquid-glass` folder is Liquid Glass UI,
copied byte for byte; to update it, run `node scripts/sync-kit.mjs <checkout of bilalgursen/liquid-glass>` and never edit
it by hand.

## Licence

[MIT](LICENSE). It includes [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass) (MIT) by Bilal Abdullah
Gürşen and [UI SDK](https://www.npmjs.com/package/@ui-sdk/react) (Apache-2.0) by Vercel; their licences are in
[`plugins/liquid-glass/licenses`](plugins/liquid-glass/licenses). Not affiliated with Apple.
