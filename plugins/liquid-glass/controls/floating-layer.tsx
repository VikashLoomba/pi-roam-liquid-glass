// The page's floating layer, as Apple's guidelines draw it: glass is for what stands over the content (the sidebar, the
// composer, the tab in use, the buttons over the transcript), and the content runs on beneath. Pi Roam draws these itself with
// no token to replace, so each keeps its element and gets the kit's `GlassLayer`, of the kit's `frosted` surface: the
// system's regular material, for glass that holds text. What is on glass has none of its own (tailwind.css).

import { type ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { GlassLayer } from "../kit.js";

/** What floats: the sidebar, the composer, and the two round buttons over the transcript's end. */
const FLOATS = "[data-coding-sidebar], [data-composer-field], [data-transcript-to-end] > button, [data-coding-here]";
/** The system's grey, faintly: the sidebar's glass tells itself from the white page. */
const SIDEBAR = { color: "rgb(120 120 128 / 0.07)" };

type Host = { readonly element: HTMLElement; readonly key: string };

/** A page hold: it finds what floats as it comes and goes, and draws only its glass. */
export function FloatingLayer(): ReactNode {
	const [hosts, setHosts] = useState<readonly Host[]>([]);
	useEffect(() => {
		let made = 0;
		let current: readonly Host[] = [];
		const read = () => {
			const found = [...document.querySelectorAll<HTMLElement>(FLOATS)].map((element): Host => {
				const known = current.find((host) => host.element === element);
				if (known !== undefined) return known;
				element.dataset.glassHost = "";
				element.dataset.glassFloat = "";
				return { element, key: `glass-${++made}` };
			});
			if (found.length === current.length && found.every((host, at) => host === current[at])) return;
			current = found;
			setHosts(found);
		};
		const holds = (nodes: NodeList) =>
			[...nodes].some(
				(node) => node instanceof Element && (node.matches(FLOATS) || node.querySelector(FLOATS) !== null),
			);
		const watch = new MutationObserver((records) => {
			if (records.some(({ addedNodes, removedNodes }) => holds(addedNodes) || holds(removedNodes))) read();
		});
		watch.observe(document.body, { childList: true, subtree: true });
		read();
		const stopUnderlap = followUnderlap();
		return () => {
			stopUnderlap();
			watch.disconnect();
			for (const { element } of current) {
				delete element.dataset.glassHost;
				delete element.dataset.glassFloat;
			}
		};
	}, []);
	return hosts.map(({ element, key }) =>
		createPortal(
			<GlassLayer
				look={element.matches("[data-coding-sidebar]") ? SIDEBAR : undefined}
				surface="frosted"
				swell={false}
			/>,
			element,
			key,
		),
	);
}

/**
 * The transcript runs under the composer and the tabs (tailwind.css): this gives the CSS the dock's height, and the
 * glass over the transcript a new picture of it on each frame it moves. The kit takes one by itself when the box the
 * glass is in scrolls, but of a box scrolling under still glass only now and then, and none once it rests: so the glass
 * hears a scroll of its own here, once a frame, and the last one after the last change.
 */
function followUnderlap(): () => void {
	const measured = new Set<HTMLElement>();
	const sizes = new ResizeObserver((entries) => {
		for (const { target } of entries) measure(target as HTMLElement);
	});
	const measure = (dock: HTMLElement) => {
		const pane = dock.closest<HTMLElement>("[data-attach-drop]");
		const field = dock.querySelector("[data-composer-field]");
		if (pane === null || field === null) return;
		const box = dock.getBoundingClientRect();
		pane.style.setProperty("--dock-height", `${box.height}px`);
		pane.style.setProperty("--dock-foot", `${box.bottom - field.getBoundingClientRect().bottom}px`);
	};
	const find = () => {
		for (const dock of measured) {
			if (dock.isConnected) continue;
			sizes.unobserve(dock);
			measured.delete(dock);
		}
		for (const dock of document.querySelectorAll<HTMLElement>("[data-attach-drop] [data-main-foot]")) {
			if (measured.has(dock)) continue;
			measured.add(dock);
			sizes.observe(dock);
			measure(dock);
		}
	};
	let frame = 0;
	const moved = new Set<Element>();
	const stir = (scroller: Element) => {
		moved.add(scroller);
		frame ||= requestAnimationFrame(() => {
			frame = 0;
			for (const each of moved) {
				const group = each.closest("[data-pane-group]") ?? each.closest("[data-attach-drop]");
				for (const glass of group?.querySelectorAll(`${FLOATS}, [data-pane-tabs] [data-glass-host]`) ?? [])
					glass.dispatchEvent(new Event("scroll"));
			}
			moved.clear();
		});
	};
	const scrolled = (event: Event) => {
		if (event.target instanceof Element && event.target.matches("[data-transcript-scroller]")) stir(event.target);
	};
	const changes = new MutationObserver((records) => {
		find();
		for (const { target } of records) {
			const scroller = (target instanceof Element ? target : target.parentElement)?.closest(
				"[data-transcript-scroller]",
			);
			if (scroller) stir(scroller);
		}
	});
	changes.observe(document.body, { childList: true, subtree: true, characterData: true });
	window.addEventListener("scroll", scrolled, { capture: true, passive: true });
	find();
	return () => {
		changes.disconnect();
		sizes.disconnect();
		cancelAnimationFrame(frame);
		window.removeEventListener("scroll", scrolled, { capture: true });
		for (const pane of document.querySelectorAll<HTMLElement>("[data-attach-drop]"))
			for (const name of ["--dock-height", "--dock-foot"]) pane.style.removeProperty(name);
	};
}
