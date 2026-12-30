// The page's policy for the kit's stylesheets: Liquid Glass renders its CSS as <style> elements, which Pi Roam's
// `style-src 'self'` refuses. Their hashes let in exactly those texts and no other inline style.

import { contribute, defineFacet } from "@earendil-works/pi-roam/v1";
import { Http } from "@earendil-works/pi-roam/v1/server";
import { STYLE_HASHES } from "./csp.ts";
import { glassPlugin } from "./plugin.ts";

export default defineFacet((host) => {
	contribute(host, glassPlugin.id("page-styles"), (self) => {
		self.contribute(Http, { csp: { "style-src": STYLE_HASHES } });
	});
});
