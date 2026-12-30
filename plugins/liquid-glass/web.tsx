// The page: Pi Roam drawn as a Mac or iOS app. Everything goes through its own extension points: component tokens
// (`Components`), a part of every composer, a mark in the rail, and its design tokens (tailwind.css).

import { contribute, defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import {
	CheckRow,
	Components,
	ConfirmPopover,
	ConfirmSheet,
	componentOf,
	InputRow,
	PickRow,
	RowList,
	SearchField,
	SwitchRow,
} from "@earendil-works/pi-roam/v1/web";
import { TitleBarView } from "@earendil-works/pi-roam/v1/web/chrome";
import { CodingRailSections, RailFootView, SessionStripView } from "@earendil-works/pi-roam/v1/web/coding";
import { PaneTab, PaneTabBar } from "@earendil-works/pi-roam/v1/web/layout";
import {
	ComposerFooterView,
	composerPart,
	TranscriptColumn,
	TranscriptDock,
} from "@earendil-works/pi-roam/v1/web/transcript";
import { GlassComposerFooter, GlassTitleBar } from "./controls/bars.tsx";
import { GlassConfirmPopover, GlassConfirmSheet } from "./controls/confirm.tsx";
import { ComposerGlass, GlassTranscriptColumn, GlassTranscriptDock } from "./controls/dock.tsx";
import { GlassRailFoot } from "./controls/rail-foot.tsx";
import {
	GlassCheckRow,
	GlassInputRow,
	GlassPickRow,
	GlassRowList,
	GlassSearchField,
	GlassSwitchRow,
} from "./controls/rows.tsx";
import { GlassPaneTab, GlassPaneTabBar, GlassSessionStrip } from "./controls/tabs.tsx";
import { messages } from "./messages.ts";
import { holdEngines, servePage } from "./page.ts";
import { glassPlugin } from "./plugin.ts";
import "./styles.css";

const REPLACES = { replaces: true } as const;

/** Says where the rail is (the sidebar, a phone's drawer), and which button is Search, for the stylesheet. Draws nothing. */
const RailMark = () => <span data-glass-rail="" hidden />;

export default defineFacet((host, self) => {
	self.contribute(Translations, messages.translations);
	const engines = holdEngines();
	contribute(host, glassPlugin.id("page"), (page) => page.onLive((ctx) => servePage(engines, ctx)));
	self.contribute(CodingRailSections, [
		// Right after Search (2), before any other plugin's button below it (3).
		{ slot: "header", part: glassPlugin.id("rail"), order: 2.5, component: RailMark },
	]);
	composerPart(self, { slot: "controls", part: glassPlugin.id("composer"), component: ComposerGlass });
	self.contribute(Components, [
		componentOf(SwitchRow, GlassSwitchRow, REPLACES),
		componentOf(CheckRow, GlassCheckRow, REPLACES),
		componentOf(PickRow, GlassPickRow, REPLACES),
		componentOf(InputRow, GlassInputRow, REPLACES),
		componentOf(SearchField, GlassSearchField, REPLACES),
		componentOf(RowList, GlassRowList, REPLACES),
		componentOf(ConfirmSheet, GlassConfirmSheet, REPLACES),
		componentOf(ConfirmPopover, GlassConfirmPopover, REPLACES),
		componentOf(RailFootView, GlassRailFoot, REPLACES),
		componentOf(PaneTabBar, GlassPaneTabBar, REPLACES),
		componentOf(PaneTab, GlassPaneTab, REPLACES),
		componentOf(SessionStripView, GlassSessionStrip, REPLACES),
		componentOf(TranscriptColumn, GlassTranscriptColumn, REPLACES),
		componentOf(TranscriptDock, GlassTranscriptDock, REPLACES),
		componentOf(ComposerFooterView, GlassComposerFooter, REPLACES),
		componentOf(TitleBarView, GlassTitleBar, REPLACES),
	]);
});
