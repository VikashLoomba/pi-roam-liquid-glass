// A conversation's lower edge: its column, its dock and the composer's glass. The transcript runs on beneath the dock,
// as content does beneath the system's bars, and the composer is a pane of glass over it.
//
// `TranscriptDock` and `TranscriptColumn` are Pi Roam's tokens, so their elements are this file's own; their look is in
// tailwind.css (`data-glass-dock`, `data-glass-column`). The glass is a part of every composer (`composerPart`).

import {
	TranscriptColumn,
	type TranscriptColumnProps,
	type TranscriptDockProps,
} from "@earendil-works/pi-roam/v1/web/transcript";
import { createContext, use, useEffect, useLayoutEffect, useRef, useState } from "react";
import { GlassLayer } from "../kit.js";

/** Calls `moved` each time what lies under the dock moved or changed, once a frame; answers how to stop. */
type Watch = (moved: () => void) => () => void;
const Underlap = createContext<Watch | undefined>(undefined);

/** `TranscriptColumn`: at most the medium content width, centred, a composer in it hung out by its text's inset. */
export function GlassTranscriptColumn({ children }: TranscriptColumnProps) {
	return (
		<div data-glass-column="">
			<div>{children}</div>
		</div>
	);
}

/** `TranscriptDock`: it stands over the transcript's end instead of below it, and lets presses beside its content through. */
export function GlassTranscriptDock({ children }: TranscriptDockProps) {
	const root = useRef<HTMLDivElement>(null);
	const watch = useUnderlap(root);
	return (
		<div data-glass-dock="" ref={root}>
			{/* The scroll's soft edge: from just above the composer to solid behind the line under it. */}
			<div
				aria-hidden
				className="pointer-events-none absolute inset-x-0 -top-5 bottom-0 -z-10 bg-[linear-gradient(transparent,rgb(var(--canvas)/0.6)_45%,rgb(var(--canvas))_calc(100%-64px))]"
			/>
			<Underlap value={watch}>
				<TranscriptColumn>
					<div data-main-foot="">{children}</div>
				</TranscriptColumn>
			</Underlap>
		</div>
	);
}

/**
 * Draws the dock up over the transcript, the element before it (a conversation's view puts the dock right after), and
 * keeps the dock's height free at the transcript's end the way the coding app does for the line Share stands on: through
 * the length the transcript's list reads for it (`--transcript-dock-overlap`), added to the host's own. Should the rows
 * (`data-selectable`) not keep it, the dock stands below them, as Pi Roam's does: nothing is ever hidden behind it.
 */
function useUnderlap(root: { readonly current: HTMLElement | null }): Watch {
	const [listeners] = useState(() => new Set<() => void>());
	const [watch] = useState<Watch>(() => (moved: () => void) => {
		listeners.add(moved);
		return () => listeners.delete(moved);
	});
	useLayoutEffect(() => {
		const dock = root.current;
		const view = dock?.parentElement;
		if (!dock || !view) return;
		let list: HTMLElement | undefined;
		// Whether the rows keep the room asked for; `undefined` before there are any.
		let kept: boolean | undefined;
		const place = () => {
			const before = dock.previousElementSibling;
			if (before !== list) list?.style.removeProperty(OVERLAP);
			list = before instanceof HTMLElement ? before : undefined;
			const height = list === undefined ? 0 : dock.offsetHeight;
			list?.style.setProperty(
				OVERLAP,
				`calc(${height}px + ${getComputedStyle(view).getPropertyValue(OVERLAP) || "0px"})`,
			);
			const rows = list?.querySelector("[data-selectable]");
			kept = rows ? Number.parseFloat(getComputedStyle(rows).paddingBlockEnd) >= height : undefined;
			dock.style.marginBlockStart = kept === false ? "0px" : `${-height}px`;
		};
		let frame = 0;
		const move = () => {
			frame ||= requestAnimationFrame(() => {
				frame = 0;
				for (const moved of listeners) moved();
			});
		};
		const resized = new ResizeObserver(place);
		resized.observe(dock);
		const changed = new MutationObserver((records) => {
			if (kept === undefined || records.some(({ target }) => target === view || dock.contains(target))) place();
			if (records.some(({ target }) => !dock.contains(target))) move();
		});
		changed.observe(view, { childList: true, subtree: true, characterData: true });
		view.addEventListener("scroll", move, { capture: true, passive: true });
		place();
		return () => {
			resized.disconnect();
			changed.disconnect();
			cancelAnimationFrame(frame);
			view.removeEventListener("scroll", move, { capture: true });
			list?.style.removeProperty(OVERLAP);
		};
	}, [root, listeners]);
	return watch;
}

const OVERLAP = "--transcript-dock-overlap";

/**
 * The composer's glass, as a part of the composer: it fills the field, the box its controls stand in. It lies below the
 * field itself, in the column's own stacking, so the field's fill, its hover and its edge stay Pi Roam's, over the glass.
 */
export function ComposerGlass() {
	const host = useRef<HTMLSpanElement>(null);
	const watch = use(Underlap);
	// The kit pictures what is behind a glass again when a box the glass is in scrolls. What scrolls here is beneath it.
	useEffect(() => watch?.(() => host.current?.dispatchEvent(new Event("scroll"))), [watch]);
	return (
		// Of the page's colour: the kit reads light or dark from what a glass stands in. The column, this
		// span with it, is left out of what the glass shows.
		<span
			aria-hidden
			className="pointer-events-none absolute inset-0 -z-10 rounded-(--composer-corner) bg-[rgb(var(--canvas))]"
			data-glass-composer=""
		>
			<span className="absolute inset-0 rounded-[inherit]" ref={host}>
				<GlassLayer except="[data-glass-column] > div" surface="frosted" swell={false} />
			</span>
		</span>
	);
}
