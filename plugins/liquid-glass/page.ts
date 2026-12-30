// What the two libraries need of the page, for as long as the plugin runs, all of it taken back at its end.

import type { Context } from "@earendil-works/pi-roam/v1";
import { untilAborted } from "@earendil-works/pi-roam/v1";

import { getGlassEngine, getGlassRuntime } from "./kit.js";

/** Runs until the plugin's end; `engines` ends the renderers `holdEngines` made. */
export async function servePage(engines: () => void, ctx: Context): Promise<void> {
	const ends = [followAppearance(), adoptStyles(), engines];
	try {
		await untilAborted(ctx);
	} finally {
		for (const end of ends) end();
	}
}

/** The kit reads its theme from <html data-theme>; Pi Roam keeps the person's in `data-color-scheme` (none: the device's). */
function followAppearance(): () => void {
	const root = document.documentElement;
	const device = matchMedia("(prefers-color-scheme: dark)");
	const show = () => {
		root.dataset.theme = root.dataset.colorScheme ?? (device.matches ? "dark" : "light");
	};
	const watch = new MutationObserver(show);
	watch.observe(root, { attributeFilter: ["data-color-scheme"] });
	device.addEventListener("change", show);
	show();
	return () => {
		watch.disconnect();
		device.removeEventListener("change", show);
		delete root.dataset.theme;
	};
}

/**
 * UI SDK writes its few rules as <style> elements unless the page names a policy: with this tag and no nonce it adopts
 * constructed stylesheets, which `style-src 'self'` allows.
 */
function adoptStyles(): () => void {
	const policy = document.createElement("meta");
	policy.setAttribute("property", "csp-nonce");
	document.head.append(policy);
	return () => policy.remove();
}

/**
 * The kit keeps its two WebGL renderers for the document's life and has no way to end them, while a plugin's code is
 * replaced on every reload: each would leave its contexts behind, and a browser allows about 16. So they are made here,
 * where their contexts can be seen, and lost at the end (the kit's own answer to a lost context: plain CSS). Called as the
 * plugin is set up, before a control of it mounts and makes them unseen.
 */
export function holdEngines(): () => void {
	const opened: WebGL2RenderingContext[] = [];
	const { prototype } = HTMLCanvasElement;
	const { getContext } = prototype;
	prototype.getContext = function (this: HTMLCanvasElement, ...given: [string, unknown?]) {
		const context: unknown = Reflect.apply(getContext, this, given);
		if (context instanceof WebGL2RenderingContext) opened.push(context);
		return context;
	} as typeof getContext;
	try {
		getGlassEngine();
		getGlassRuntime().catch(() => undefined);
	} finally {
		prototype.getContext = getContext;
	}
	return () => {
		for (const context of opened) context.getExtension("WEBGL_lose_context")?.loseContext();
	};
}
