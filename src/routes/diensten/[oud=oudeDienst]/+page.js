import { base } from "$app/paths";
import { oudeDienstSlugs } from "$lib/data/oudeLinks.js";

// Oude link van een dienst die een nieuwe naam kreeg (bijv. /diensten/talent-night):
// bij het bouwen een kleine pagina die meteen doorstuurt naar de nieuwe link.
// Zo blijven links in de Instagram-bio, op posters en in Google werken.
export const prerender = true;

export function entries() {
	return Object.keys(oudeDienstSlugs).map((oud) => ({ oud }));
}

export function load({ params }) {
	return { doel: `${base}/diensten/${oudeDienstSlugs[params.oud]}` };
}
