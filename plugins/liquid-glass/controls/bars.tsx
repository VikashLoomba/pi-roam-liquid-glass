// The title bar and the composer's footer: Pi Roam's own (`BuiltIn`), handed their pieces with a change.

import type { TitleBarViewProps } from "@earendil-works/pi-roam/v1/web/chrome";
import type { ComposerFooterViewProps } from "@earendil-works/pi-roam/v1/web/transcript";
import type { ReactNode } from "react";

/** In the row an app shares with the bar, its end stands level with the tabs there, which the panels' gap lowers. */
export function GlassTitleBar(model: TitleBarViewProps) {
	const { BuiltIn, form, account, connection, plugins } = model;
	if (form !== "row") return <BuiltIn {...model} />;
	return <BuiltIn {...model} account={level(account)} connection={level(connection)} plugins={level(plugins)} />;
}

const level = (piece: ReactNode): ReactNode =>
	piece === null ? null : <span className="relative top-1 inline-flex">{piece}</span>;

/** The composer's field has no fill of its own; the figures' meter, drawn with the same token, keeps its track. */
export function GlassComposerFooter(pieces: ComposerFooterViewProps) {
	const { BuiltIn, figures } = pieces;
	return (
		<BuiltIn
			{...pieces}
			figures={
				<div className="contents [--semantic-color-background-fill-secondary:rgb(var(--ink)/0.08)]">{figures}</div>
			}
		/>
	);
}
