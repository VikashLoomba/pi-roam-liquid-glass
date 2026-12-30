// Copies the Liquid Glass UI files this plugin uses, byte for byte, from a checkout of
// https://github.com/bilalgursen/liquid-glass (its rule: "the files are copied verbatim, never changed").
//
//   node scripts/sync-kit.mjs <checkout>
//
// It follows the imports of the components named below, so a new one brings its own files along.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const USED = [
	"glass-button-group",
	"glass-tabs",
	"glass-menu",
	"glass-select",
	"glass-dialog",
	"glass-input",
	"glass-layer",
	"glass-lens",
	"controls/Switch",
	"controls/Checkbox",
];

const checkout = process.argv[2];
if (checkout === undefined) throw new Error("usage: node scripts/sync-kit.mjs <checkout of bilalgursen/liquid-glass>");
const from = join(checkout, "src/components/liquid-glass");
const to = "plugins/liquid-glass/components/liquid-glass";
const files = new Set();
const add = (path) => {
	const file = [path, `${path}.ts`, `${path}.tsx`].find(
		(each) => /\.tsx?$/.test(each) && existsSync(join(from, each)),
	);
	if (file === undefined) throw new Error(`no ${path} in the kit`);
	if (files.has(file)) return;
	files.add(file);
	for (const [, , next] of readFileSync(join(from, file), "utf8").matchAll(/(from|import\()\s*'(\.[^']+)'/g))
		add(normalize(join(dirname(file), next)));
};
for (const name of USED) add(name);
rmSync(to, { recursive: true, force: true });
for (const file of files) {
	mkdirSync(dirname(join(to, file)), { recursive: true });
	copyFileSync(join(from, file), join(to, file));
}
copyFileSync(join(checkout, "LICENSE"), join(to, "LICENSE"));
const commit = execFileSync("git", ["-C", checkout, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
writeFileSync(
	join(to, "SOURCE.md"),
	`Copied verbatim from https://github.com/bilalgursen/liquid-glass at ${commit}.\nDo not edit: run \`node scripts/sync-kit.mjs <checkout>\`.\n`,
);
console.log(`${files.size} files at ${commit.slice(0, 7)}`);
