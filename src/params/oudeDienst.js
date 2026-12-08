import { oudeDienstSlugs } from "$lib/data/oudeLinks.js";

// alleen oude dienstlinks (bijv. talent-night); de rest gaat naar diensten/[slug]
export function match(param) {
	return Object.hasOwn(oudeDienstSlugs, param);
}
