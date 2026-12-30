// The page: Pi Roam's controls replaced by Liquid Glass UI's wherever a token lets a plugin draw them, and the kit's
// GlassLayer on the few that have none.

import { contribute, defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import {
	CheckRow,
	Components,
	ConfirmPopover,
	ConfirmSheet,
	componentOf,
	InputRow,
	PickRow,
	pageHold,
	SearchField,
	SwitchRow,
} from "@earendil-works/pi-roam/v1/web";
import { PaneTab } from "@earendil-works/pi-roam/v1/web/layout";
import { GlassConfirmPopover, GlassConfirmSheet } from "./controls/confirm.tsx";
import { FloatingLayer } from "./controls/floating-layer.tsx";
import { GlassPaneTab } from "./controls/pane-tab.tsx";
import { GlassCheckRow, GlassInputRow, GlassPickRow, GlassSearchField, GlassSwitchRow } from "./controls/rows.tsx";
import { messages } from "./messages.ts";
import { holdEngines, servePage } from "./page.ts";
import { glassPlugin } from "./plugin.ts";
import "./styles.css";

const REPLACES = { replaces: true } as const;

export default defineFacet((host, self) => {
	self.contribute(Translations, messages.translations);
	const engines = holdEngines();
	contribute(host, glassPlugin.id("page"), (page) => page.onLive((ctx) => servePage(engines, ctx)));
	pageHold(self, FloatingLayer);
	self.contribute(Components, [
		componentOf(SwitchRow, GlassSwitchRow, REPLACES),
		componentOf(CheckRow, GlassCheckRow, REPLACES),
		componentOf(PickRow, GlassPickRow, REPLACES),
		componentOf(InputRow, GlassInputRow, REPLACES),
		componentOf(SearchField, GlassSearchField, REPLACES),
		componentOf(ConfirmSheet, GlassConfirmSheet, REPLACES),
		componentOf(ConfirmPopover, GlassConfirmPopover, REPLACES),
		componentOf(PaneTab, GlassPaneTab, REPLACES),
	]);
});
