// A session's view tabs (`PaneTab`), in Pi Roam's own band, whose drag, preview tabs, middle click and close menu
// GlassTabs has no place for: the tabs keep Pi Roam's markup and take the kit's building blocks for tabs of one's own.
// The tab in use is glass, floating over the transcript that runs under the band, and GlassLens travels to the next. A
// tab alone is its window's title, as on the Mac: no tab to tell apart, no glass.

import { Tabs } from "@earendil-works/elanor-react";
import { CloseSmallIcon, ContextMenu, useMessages, usePopup } from "@earendil-works/pi-roam/v1/web";
import type { PaneTabMenuProps, PaneTabProps } from "@earendil-works/pi-roam/v1/web/layout";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GlassLayer, GlassLens } from "../kit.js";
import { messages } from "../messages.ts";

type Tab = PaneTabMenuProps["tabs"][number];
type Pane = Tab["pane"];

/** What a close menu offers for the tab at `index`: Pi Roam's own four, those with nothing to close left out. */
function closes(index: number, tabs: readonly Tab[]) {
	const closable = (some: readonly Tab[]): readonly Pane[] => some.flatMap((tab) => (tab.closable ? [tab.pane] : []));
	const tab = tabs[index];
	if (tab === undefined) return [];
	const all = closable(tabs);
	const offers = [
		{ word: "closeTab", panes: closable([tab]) },
		{ word: "closeOthers", panes: closable(tabs.filter((other) => other !== tab)) },
		{ word: "closeRight", panes: closable(tabs.slice(index + 1)) },
		{ word: "closeAll", panes: all },
	] as const;
	// One closable tab: "all" says the same as "this".
	return offers.filter(({ word, panes }) => panes.length > 0 && (word === "closeTab" || tabs.length > 1));
}

/** The middle mouse button. */
const MIDDLE = 1;

export function GlassPaneTab({ tab, index, tabs, actions }: PaneTabProps) {
	const { t } = useMessages(messages);
	const popup = usePopup();
	const root = useRef<HTMLSpanElement>(null);
	const button = useRef<HTMLButtonElement>(null);
	const { pane, title, icon: Icon, closable, unseen, pending, active } = tab;
	const alone = tabs.length === 1;
	// A drag of a tab is Pi Roam's (reorder, move, split), not the lens's (drag to choose): the press reaches Pi Roam's drag
	// alone, and the lens travels when the tab changes.
	const { drag } = actions;
	useEffect(() => {
		const element = button.current;
		if (element === null) return;
		const press = (event: globalThis.PointerEvent) => {
			event.stopPropagation();
			if (event.button === 0) drag(pane, event as unknown as PointerEvent);
		};
		element.addEventListener("pointerdown", press);
		return () => element.removeEventListener("pointerdown", press);
	}, [drag, pane]);
	return (
		<ContextMenu.Root popup={popup}>
			<ContextMenu.Trigger
				render={
					<span
						{...tab.mark}
						className="group/tab relative inline-flex h-7.5 max-w-60 shrink-0 items-center [--app-region:no-drag]"
						data-active={active ? "" : undefined}
						data-pane-pending={pending ? "" : undefined}
						ref={root}
					/>
				}
			>
				<Tabs.Tab
					className={`relative m-0 inline-flex h-full min-w-14 cursor-pointer touch-none items-center justify-center gap-1.5 rounded-[10px] px-3 text-[13px] whitespace-nowrap outline-none select-none after:content-none focus-visible:ring-2 focus-visible:ring-accent [&_svg]:size-4 [&_svg]:shrink-0 ${alone ? "font-semibold text-ink" : active ? "font-medium text-ink" : "font-medium text-ink-soft hover:bg-hover hover:text-ink active:bg-press"} ${closable ? "pr-7" : ""}`}
					onAuxClick={(event) => {
						if (event.button === MIDDLE && closable) actions.close([pane]);
					}}
					onClick={() => actions.show(pane)}
					onDoubleClick={() => {
						if (pending) actions.keep(pane);
					}}
					ref={button}
					value={pane}
				>
					{active && !alone ? (
						<>
							{/* The lens takes its colour and corners from the highlight; at rest the tab's own glass lies over it. */}
							<span
								aria-hidden
								className="absolute inset-0 rounded-[10px] bg-ink/5 [[data-glass-moving]_&]:opacity-0"
								data-glass-highlight=""
							/>
							<span
								aria-hidden
								className="absolute inset-0 z-10 rounded-[10px] bg-canvas/70 [[data-glass-moving]_&]:opacity-0"
								data-glass-host=""
							>
								<GlassLayer surface="frosted" swell={false} />
							</span>
						</>
					) : null}
					{Icon === undefined ? null : (
						<span aria-hidden className="relative z-20 flex">
							<Icon />
						</span>
					)}
					<span className={`relative z-20 truncate ${pending ? "italic" : ""}`} data-pane-title="">
						{title}
					</span>
					{unseen ? <span className="sr-only">, {t("isNew")}</span> : null}
				</Tabs.Tab>
				{unseen ? (
					<span
						aria-hidden
						className={`pointer-events-none absolute right-2.5 z-20 size-1.5 rounded-full bg-accent ${closable ? "group-hover/tab:opacity-0" : ""}`}
						data-pane-unseen={pane}
					/>
				) : null}
				{closable ? (
					<button
						aria-label={`${t("closeTab")}: ${title}`}
						className={`absolute right-1 z-20 inline-flex size-5 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-ink opacity-0 outline-none hover:bg-hover active:bg-press focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-accent group-hover/tab:opacity-70 [&_svg]:size-4 pointer-coarse:opacity-70 ${active && !unseen ? "opacity-70" : ""}`}
						data-pane-close={pane}
						onClick={() => actions.close([pane])}
						type="button"
					>
						<CloseSmallIcon />
					</button>
				) : null}
				{index === 0 ? <TabsGlass from={root} value={tabs.find((each) => each.active)?.pane ?? null} /> : null}
			</ContextMenu.Trigger>
			<ContextMenu.Portal>
				<ContextMenu.Positioner>
					<ContextMenu.Popup data-pane-menu={pane}>
						{closes(index, tabs).map(({ word, panes }) => (
							<ContextMenu.Item key={word} onClick={() => actions.close(panes)}>
								{t(word)}
							</ContextMenu.Item>
						))}
					</ContextMenu.Popup>
				</ContextMenu.Positioner>
			</ContextMenu.Portal>
		</ContextMenu.Root>
	);
}

/** The lens that travels between the tabs, in the row that holds `from`. */
function TabsGlass({
	from,
	value,
}: {
	readonly from: { readonly current: HTMLElement | null };
	readonly value: Pane | null;
}) {
	const [row, setRow] = useState<HTMLElement | null>(null);
	// Not in a layout effect: this child's would run before its tab's ref is set.
	useEffect(() => {
		const list = from.current?.closest<HTMLElement>('[role="tablist"]') ?? null;
		setRow(list);
	}, [from]);
	if (row === null) return null;
	return createPortal(<GlassLens surface="frosted" value={value} />, row);
}
