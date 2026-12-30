// What the replaced controls share: a settings row, and a menu's open
// state kept with the page's.

import { usePopup } from "@earendil-works/pi-roam/v1/web";
import type { RowData } from "@earendil-works/pi-roam/v1/web/kit";
import type { ComponentType, KeyboardEvent, ReactNode } from "react";

/**
 * A menu's state as Pi Roam's own menus keep it (`usePopup`): it closes when the page traverses (Back) and is the topmost
 * overlay while open, so the view under it gets no key commands.
 */
export function usePageMenu() {
	const { open, onOpenChange } = usePopup();
	return { open, onOpenChange: (next: boolean) => onOpenChange(next) };
}

/**
 * Escape closes this popup alone. UI SDK and Elanor's dialogs (Base UI) each hear it on the document and know nothing of
 * each other: a glass menu in Pi Roam's Settings closed Settings with it. So the popup takes it before either does; `close` left out, it
 * has closed by itself already.
 */
export function onEscape(close?: () => void) {
	return (event: KeyboardEvent) => {
		if (event.key !== "Escape" || event.nativeEvent.isComposing) return;
		event.stopPropagation();
		close?.();
	};
}

/** A settings row as Pi Roam's own are laid out: its icon, its label over a muted line, and the control at its end. */
export function Row({
	Icon,
	label,
	description,
	as: Text = "span",
	children,
	after,
	data,
}: {
	readonly Icon?: ComponentType | undefined;
	readonly label: ReactNode;
	readonly description?: ReactNode;
	/** `label`: the row's text and control are one press area, the control named by the text. */
	readonly as?: "span" | "label";
	readonly children: ReactNode;
	/** A control of Pi Roam's own after the kit's. */
	readonly after?: ReactNode;
	readonly data?: RowData | undefined;
}) {
	return (
		<li className="relative flex items-center border-0 border-b border-solid border-line last:border-b-0" {...data}>
			<Text
				className="flex min-h-12 min-w-0 flex-1 items-center gap-3 px-(--semantic-dimension-space-padding-small) py-1.5"
				data-liquid-glass=""
			>
				{Icon === undefined ? null : (
					<span className="inline-flex size-(--semantic-dimension-size-icon) shrink-0 text-ink-soft [&_svg]:size-full">
						<Icon />
					</span>
				)}
				<span className="flex min-w-0 flex-1 flex-col">
					<span className="truncate">{label}</span>
					{description === undefined ? null : (
						<span className="text-ink-soft [font:var(--semantic-typography-ui-secondary)]">{description}</span>
					)}
				</span>
				{children}
			</Text>
			{after}
		</li>
	);
}
