// The built files, checked in (a Pi builds none of them): run after a change of a class or of the kit.
//   styles.css  Tailwind's, from tailwind.css
//   csp.ts      the hashes of the <style> elements the kit renders, which the page's `style-src 'self'` else refuses
//   kit.js      Liquid Glass UI and UI SDK in one file (kit-source.ts says why)
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { build } from "esbuild";

/** The plugin, from the repository's root, where this runs. */
const PLUGIN = "plugins/liquid-glass";
const STYLES = `${PLUGIN}/styles.css`;
mkdirSync(".build", { recursive: true });

const preflight = readFileSync("node_modules/tailwindcss/preflight.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
writeFileSync(".build/preflight.css", `:where([data-liquid-glass], [data-glass-popup]) {\n${preflight}\n}\n`);
execFileSync("node_modules/.bin/tailwindcss", ["-i", `${PLUGIN}/tailwind.css`, "-o", STYLES, "--minify"], {
	stdio: "inherit",
});

// UI SDK's few rules are in a layer of their own. Adopted as constructed stylesheets (page.ts), they come after every
// other and would win over the kit's classes: named first here, they don't. Tailwind drops a layer it has no rule of.
const LAYERS = "@layer ui-sdk, theme, base, components, utilities;";
writeFileSync(STYLES, `${LAYERS}\n${readFileSync(STYLES, "utf8")}`);

// Each style as React renders it: its text is what the browser hashes.
writeFileSync(
	".build/styles.tsx",
	`import { renderToStaticMarkup } from "react-dom/server";
import { GlassLayer } from "../plugins/liquid-glass/components/liquid-glass/glass-layer";
import { GlassPopupAnchor, useGlassPopup } from "../plugins/liquid-glass/components/liquid-glass/glass-popup";
const Popup = () => <GlassPopupAnchor popup={useGlassPopup()} />;
export const pages = [<GlassLayer key="layer" />, <Popup key="popup" />].map((each) => renderToStaticMarkup(each));
`,
);
await build({
	entryPoints: [".build/styles.tsx"],
	outfile: ".build/styles.mjs",
	bundle: true,
	format: "esm",
	platform: "node",
	jsx: "automatic",
	packages: "external",
});
const { pages } = await import(new URL("../.build/styles.mjs", import.meta.url));
const styles = new Map();
for (const page of pages)
	for (const [, href, css] of page.matchAll(/<style[^>]*data-href="([^"]+)"[^>]*>([\s\S]*?)<\/style>/g))
		styles.set(href, css);
// React joins styles of one precedence into one element on the server, never on the page: take the shared one off.
const layer = styles.get("liquid-glass");
const texts = new Map(
	[...styles].map(([href, css]) =>
		href === "liquid-glass" ? [href, css] : [href.replace("liquid-glass ", ""), css.replace(layer, "")],
	),
);
const hashes = [...texts].map(
	([href, css]) => `\t// ${href}\n\t"'sha256-${createHash("sha256").update(css).digest("base64")}'",`,
);
writeFileSync(
	`${PLUGIN}/csp.ts`,
	`// Built by scripts/build.mjs: the hashes of the kit's <style> elements. Do not edit.\n\nexport const STYLE_HASHES: readonly string[] = [\n${hashes.join("\n")}\n];\n`,
);
console.log([...texts.keys()].join(", "));

await build({
	entryPoints: [`${PLUGIN}/kit-source.ts`],
	outfile: `${PLUGIN}/kit.js`,
	bundle: true,
	format: "esm",
	platform: "browser",
	target: "es2024",
	jsx: "automatic",
	legalComments: "none",
	define: { "process.env.NODE_ENV": '"production"' },
	external: ["react", "react-dom", "react/jsx-runtime"],
	banner: {
		js: "// Built by scripts/build.mjs from Liquid Glass UI (MIT) and UI SDK (Apache-2.0): see licenses/. Do not edit.",
	},
});
const loads = readFileSync(`${PLUGIN}/kit.js`, "utf8").match(/\bimport\s*\(/g);
if (loads !== null) throw new Error(`kit.js still has ${loads.length} dynamic imports`);
