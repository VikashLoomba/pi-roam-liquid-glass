// The tabs over a session's panes (`PaneTabBar`, and `PaneTab` in it) and above a phone's view (`SessionStripView`): Pi
// Roam's models, whose drag, preview tabs, middle click and close menu the kit's GlassTabs has no place for, drawn with
// the kit's building blocks for tabs of one's own. The tab in use is glass, and GlassLens travels to the next. A tab alone
// is its pane's title, as on the Mac: no tab to tell apart, no glass.

import { IconButton, Tabs } from "@earendil-works/elanor-react";
import {
	AddIcon,
	ChoiceRow,
	CloseSmallIcon,
	ContextMenu,
	ErrorLine,
	RowList,
	RowSheet,
	useKindIcon,
	useMessages,
	usePopup,
} from "@earendil-works/pi-roam/v1/web";
import type { SessionTabPick, SessionTabs } from "@earendil-works/pi-roam/v1/web/coding";
import {
	PaneTab,
	type PaneTabBarProps,
	PaneTabMenu,
	type PaneTabMenuProps,
	type PaneTabProps,
} from "@earendil-works/pi-roam/v1/web/layout";
import { Fragment, type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { GlassLayer, GlassLens } from "../kit.js";
import { codingMessages, layoutMessages } from "./words.ts";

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

/**
 * A group's band of tabs. Where every tab can close the group stands beside the window's content (a session's Chat never
 * closes) and is a panel, its band inside it; the content's own band lies on the window (tailwind.css).
 */
export function GlassPaneTabBar({ band, tabs, focused, insertBefore, end, actions }: PaneTabBarProps) {
	const { t } = useMessages(layoutMessages);
	const active = tabs.find((tab) => tab.active);
	const mark = <span aria-hidden className="h-5 w-0.5 shrink-0 self-center rounded-full bg-accent" />;
	return (
		<div
			{...band}
			className="group/band"
			data-focused={focused ? "" : undefined}
			data-glass-band={tabs.every((tab) => tab.closable) ? "panel" : "content"}
		>
			<Tabs.Root className="flex min-w-0" value={active?.pane ?? null}>
				<Tabs.List aria-label={t("tabs")} className={ROW}>
					{tabs.map((tab, index) => (
						<Fragment key={tab.pane}>
							{insertBefore === tab.pane ? mark : null}
							<PaneTab actions={actions} index={index} tab={tab} tabs={tabs} />
						</Fragment>
					))}
					{insertBefore === null ? mark : null}
					<GlassLens surface="frosted" value={active?.pane ?? null} />
				</Tabs.List>
			</Tabs.Root>
			{end}
			{active === undefined ? null : (
				<div className="ms-auto flex">
					<PaneTabMenu onClose={actions.close} onShow={actions.show} shown={active.pane} tabs={tabs} />
				</div>
			)}
		</div>
	);
}

/** A row of tabs: it scrolls when they don't fit, with room around them for the lens, which swells past a tab. */
const ROW =
	"relative isolate -m-1.5 flex min-w-0 gap-0.5 overflow-x-auto border-0 p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

/** The middle mouse button. */
const MIDDLE = 1;

export function GlassPaneTab({ tab, index, tabs, actions }: PaneTabProps) {
	const { t } = useMessages(layoutMessages);
	const popup = usePopup();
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
						className="group/tab relative inline-flex h-6.5 max-w-60 shrink-0 items-center [--app-region:no-drag]"
						data-active={active ? "" : undefined}
						data-pane-pending={pending ? "" : undefined}
					/>
				}
			>
				<Tabs.Tab
					className={`relative m-0 inline-flex h-full min-w-14 cursor-pointer touch-none items-center justify-center gap-1.5 rounded-[9px] px-3 text-[13px] whitespace-nowrap outline-none select-none after:content-none focus-visible:ring-2 focus-visible:ring-accent [&_svg]:size-4 [&_svg]:shrink-0 ${alone ? "font-semibold text-ink" : active ? "font-medium text-ink-soft group-data-focused/band:text-ink" : "font-medium text-ink-soft hover:bg-hover hover:text-ink active:bg-press"} ${closable ? "pr-7" : ""}`}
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
					{active && !alone ? <TabGlass /> : null}
					{Icon === undefined ? null : (
						<span aria-hidden className="relative z-20 flex">
							<Icon />
						</span>
					)}
					<span className={`relative z-20 truncate ${pending ? "italic" : ""}`} data-pane-title="">
						{title}
					</span>
					{unseen ? <span className="sr-only">, {t("unseen")}</span> : null}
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
						aria-label={t("close", title)}
						className={`absolute right-1 z-20 inline-flex size-5 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-ink opacity-0 outline-none hover:bg-hover active:bg-press focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-accent group-hover/tab:opacity-70 [&_svg]:size-4 pointer-coarse:opacity-70 ${active && !unseen ? "opacity-70" : ""}`}
						data-pane-close={pane}
						onClick={() => actions.close([pane])}
						type="button"
					>
						<CloseSmallIcon />
					</button>
				) : null}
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

/** The glass of the tab in use. The lens takes its colour and corners from the highlight, and both rest while it travels. */
function TabGlass() {
	return (
		<>
			<span
				aria-hidden
				className="absolute inset-0 rounded-[9px] bg-press [[data-glass-moving]_&]:opacity-0"
				data-glass-highlight=""
			/>
			<span
				aria-hidden
				className="absolute inset-0 z-10 rounded-[9px] bg-canvas/70 [[data-glass-moving]_&]:opacity-0"
				data-glass-host=""
			>
				<GlassLayer surface="frosted" swell={false} />
			</span>
		</>
	);
}

/** A session's tabs on a phone: every view, scrolling, "+" for what can be added, and the ⋯ Pi Roam's own. */
export function GlassSessionStrip({ tabs }: { readonly tabs: SessionTabs }) {
	const { t } = useMessages(layoutMessages);
	const row = useRef<HTMLDivElement>(null);
	const { views, shown } = tabs;
	const more =
		tabs.entries.length > 0 ||
		tabs.make !== undefined ||
		tabs.things.kind === "failed" ||
		(tabs.things.kind === "ready" && tabs.things.rows.length > 0);
	useEffect(() => {
		row.current
			?.querySelector(`[data-value="${CSS.escape(shown)}"]`)
			?.scrollIntoView({ block: "nearest", inline: "nearest" });
	}, [shown]);
	if (views.length <= 1 && !more) return null;
	return (
		// The session keeps this room above Chat where it finds no strip of Pi Roam's own.
		<div
			className={`flex h-11 shrink-0 items-center gap-1 px-1.5 ${views.some((view) => view.shown && view.kind === "transcript") ? "-mt-(--semantic-dimension-space-padding-x-large)" : ""}`}
		>
			<Tabs.List aria-label={t("tabs")} className={ROW} ref={row}>
				{views.map((view) => (
					<span
						className="relative inline-flex h-8 max-w-48 shrink-0 items-center"
						data-value={view.pane}
						key={view.pane}
					>
						<Tabs.Tab
							className={`relative m-0 inline-flex h-full min-w-14 touch-manipulation items-center justify-center gap-1.5 rounded-[9px] px-3 text-[15px] whitespace-nowrap outline-none select-none after:content-none focus-visible:ring-2 focus-visible:ring-accent ${view.shown ? "font-medium text-ink" : "text-ink-soft active:bg-press"} ${view.shown && view.closable ? "pr-9" : ""}`}
							onClick={() => tabs.show(view.pane)}
							onDoubleClick={() => tabs.keep(view.pane)}
							title={view.title}
							value={view.pane}
						>
							{view.shown ? <TabGlass /> : null}
							<span className={`relative z-20 truncate ${view.pending ? "italic" : ""}`}>{view.title}</span>
							{view.unseen ? (
								<>
									<span className="sr-only">, {t("unseen")}</span>
									<span aria-hidden className="relative z-20 size-1.5 rounded-full bg-accent" />
								</>
							) : null}
						</Tabs.Tab>
						{view.shown && view.closable ? (
							<button
								aria-label={t("close", view.title)}
								className="absolute right-0.5 z-20 inline-flex size-8 items-center justify-center rounded-full border-0 bg-transparent p-0 text-ink opacity-70 outline-none active:bg-press focus-visible:ring-2 focus-visible:ring-accent [&_svg]:size-4"
								onClick={() => tabs.close([view.pane])}
								type="button"
							>
								<CloseSmallIcon />
							</button>
						) : null}
					</span>
				))}
				<GlassLens surface="frosted" value={shown} />
			</Tabs.List>
			{more ? <AddView tabs={tabs} /> : null}
			<div className="ms-auto flex">
				<PaneTabMenu onClose={tabs.close} onShow={tabs.show} shown={shown} tabs={views} />
			</div>
		</div>
	);
}

/** "+": what the session can show besides, in a sheet. A new thing's own sheet opens once this one has ended. */
function AddView({ tabs }: { readonly tabs: SessionTabs }): ReactNode {
	const { t } = useMessages(codingMessages);
	const iconOf = useKindIcon();
	const [open, setOpen] = useState(false);
	const making = useRef(false);
	const { entries, things, make } = tabs;
	const ended = () => {
		setOpen(false);
		if (!making.current) return;
		making.current = false;
		make?.();
	};
	return (
		<>
			<IconButton aria-haspopup="dialog" aria-label={t("addView")} onClick={() => setOpen(true)}>
				<AddIcon />
			</IconButton>
			{open ? (
				<RowSheet Icon={AddIcon} line={null} onClose={ended} title={t("addView")}>
					{({ close }) => {
						const choose = (pick: SessionTabPick) => {
							close();
							tabs.open(pick);
						};
						return (
							<>
								<RowList>
									{entries.map(({ part, title, icon }) => (
										<ChoiceRow
											Icon={icon}
											key={part}
											name={title}
											onChoose={() => choose({ kind: "part", part })}
										/>
									))}
									{things.kind === "ready"
										? things.rows.map(({ thing, kind, name }) => (
												<ChoiceRow
													Icon={iconOf(kind)}
													key={thing}
													name={name}
													onChoose={() => choose({ kind: "thing", thing })}
												/>
											))
										: null}
									{make === undefined ? null : (
										<ChoiceRow
											Icon={AddIcon}
											name={t("newThing")}
											onChoose={() => {
												making.current = true;
												close();
											}}
										/>
									)}
								</RowList>
								<ErrorLine text={things.kind === "failed" ? things.error : undefined} />
							</>
						);
					}}
				</RowSheet>
			) : null}
		</>
	);
}
