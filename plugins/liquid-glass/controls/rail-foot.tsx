// The rail's foot (`RailFootView`), and the sidebar's glass with it: the foot stands on the sidebar itself, whether the
// rail is open or collapsed, while the rail's sections are in a scroller that would cut a glass to its size. The controls
// are Elanor's over Pi Roam's model, in the order of its own foot.

import { IconButton, type IconButtonProps, Sidebar, Tooltip } from "@earendil-works/elanor-react";
import {
	DockToRightIcon,
	homePath,
	InboxIcon,
	PiMark,
	SettingsIcon,
	useLinkHref,
	useMessages,
} from "@earendil-works/pi-roam/v1/web";
import type { RailFootModel } from "@earendil-works/pi-roam/v1/web/coding";
import type { ReactElement, ReactNode } from "react";
import { GlassLayer } from "../kit.js";
import { messages } from "../messages.ts";

/** What a press of the things switch shows next, its word, and the switch's icon: a layer more for each state. */
const THINGS = {
	none: {
		next: "content",
		word: "showContent",
		path: "M480 -216L144 -480L480 -744L816 -480ZM480 -308L698.9 -480L480 -652L261.1 -480Z",
	},
	content: {
		next: "all",
		word: "showAllThings",
		path: "M480 -312L144 -576L480 -840L816 -576ZM480 -404L698.9 -576L480 -748L261.1 -576ZM480 -120L144 -384L202 -430L480 -211.6L758 -430L816 -384Z",
	},
	all: {
		next: "none",
		word: "hideThings",
		path: "M480 -394L180 -630L480 -866L780 -630ZM480 -486L663.1 -630L480 -774L296.9 -630ZM480 -244L180 -480L238 -526L480 -335.6L722 -526L780 -480ZM480 -94L180 -330L238 -376L480 -185.6L722 -376L780 -330Z",
	},
} as const;

export function GlassRailFoot({ model }: { readonly model: RailFootModel }) {
	const { t } = useMessages(messages);
	const href = useLinkHref();
	const { frame, settings, inbox, things } = model;
	const drawer = frame.kind === "drawer";
	const compact = frame.kind === "sidebar" && frame.collapsed;
	const side = compact ? "inline-end" : "top";
	const density = drawer ? "default" : "compact";
	const { next, word, path } = THINGS[things.shown];
	const mark = (
		<Tip side={side} tip={t("home")}>
			<a
				aria-label={t("home")}
				className={`inline-flex size-6 items-center justify-center ${drawer ? "me-auto" : ""}`}
				href={href(homePath([]))}
			>
				<PiMark size={20} />
			</a>
		</Tip>
	);
	const waiting =
		inbox === undefined ? null : (
			<FootButton
				aria-current={inbox.pressed ? "page" : undefined}
				aria-pressed={inbox.pressed}
				density={density}
				label={inbox.label}
				onClick={inbox.toggle}
				side={side}
				tip={inbox.tip}
			>
				<span className="relative inline-flex">
					<InboxIcon />
					{inbox.waiting ? (
						<span aria-hidden className="absolute -top-0.5 -right-0.5 size-1.5 rounded-full bg-accent" />
					) : null}
				</span>
			</FootButton>
		);
	const gear =
		settings === undefined ? null : (
			<FootButton
				aria-pressed={settings.pressed}
				density={density}
				label={t("settings")}
				onClick={settings.toggle}
				side={side}
			>
				<SettingsIcon />
			</FootButton>
		);
	return (
		<div
			className={`flex items-center gap-1.5 ${compact ? "flex-col px-5 pt-4" : drawer ? "flex-wrap py-2 ps-4 pe-3" : "ps-5 pe-3.5 pt-4"}`}
		>
			{drawer ? null : <SidebarGlass />}
			{/* The trigger keeps its place among them, so React keeps it, and the focus on it, as the sidebar collapses. */}
			{compact ? null : mark}
			{compact ? waiting : null}
			{compact ? gear : null}
			{drawer ? null : (
				<Sidebar.Trigger
					aria-expanded={!compact}
					aria-label={t(compact ? "expandRail" : "collapseRail")}
					// biome-ignore lint/a11y/useValidAriaValues: Elanor's toggle state left out: `aria-expanded` says it.
					aria-pressed={undefined}
					// Collapsed, it is the way to expand, not a choice that is on: no fill at rest.
					className={compact ? "[&:not(:hover,:active)]:bg-transparent" : "ms-1.5 me-auto"}
				>
					<DockToRightIcon aria-hidden="true" />
				</Sidebar.Trigger>
			)}
			{compact ? mark : null}
			{compact ? null : waiting}
			{compact ? null : (
				<FootButton density={density} label={t(word)} onClick={() => things.show(next)} side={side}>
					<svg
						aria-hidden="true"
						fill="currentColor"
						focusable="false"
						height={20}
						viewBox="0 -960 960 960"
						width={20}
					>
						<path d={path} />
					</svg>
				</FootButton>
			)}
			{compact ? null : gear}
		</div>
	);
}

function FootButton({
	label,
	tip = label,
	side,
	...props
}: Omit<IconButtonProps, "aria-label"> & {
	readonly label: string;
	/** Where it differs from the name, which also says how many wait. */
	readonly tip?: string;
	readonly side: "top" | "inline-end";
}) {
	return (
		<Tip side={side} tip={tip}>
			<IconButton aria-label={label} {...props} />
		</Tip>
	);
}

function Tip({
	tip,
	side,
	children,
}: {
	readonly tip: ReactNode;
	readonly side: "top" | "inline-end";
	readonly children: ReactElement;
}) {
	return (
		<Tooltip.Root>
			<Tooltip.Trigger render={children} />
			<Tooltip.Portal>
				<Tooltip.Positioner side={side}>
					<Tooltip.Popup>{tip}</Tooltip.Popup>
				</Tooltip.Positioner>
			</Tooltip.Portal>
		</Tooltip.Root>
	);
}

/** The system's grey, faintly: the sidebar's glass tells itself from the page. */
const TINT = { color: "rgb(120 120 128 / 0.07)" };

/** Fills the sidebar, below all it holds. What the glass shows is the page: the sidebar itself is left out of it. */
function SidebarGlass() {
	return (
		<span aria-hidden className="pointer-events-none absolute inset-0 -z-10 rounded-(--panel-radius)">
			<GlassLayer except="aside" look={TINT} surface="frosted" swell={false} />
		</span>
	);
}
