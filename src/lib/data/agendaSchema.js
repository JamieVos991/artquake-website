// Gestructureerde data (schema.org Event) voor een agenda-item. Daarmee kan Google
// een activiteit als evenement tonen, met datum, tijd en locatie.
// Zie https://developers.google.com/search/docs/appearance/structured-data/event
import { SITE_DOMEIN } from "./site.js";
import { agendaPrijs, standaardLocatie } from "./agendaTekst.js";

const ADRES_ARTQUAKE = {
	"@type": "PostalAddress",
	streetAddress: "Sara de Bronovoland 7",
	addressLocality: "Heerhugowaard",
	addressCountry: "NL",
};

// "2026-11-22" + "19:30" -> "2026-11-22T19:30:00+01:00" (Nederlandse tijd, met zomertijd)
function tijdstip(datum, tijd) {
	const t = /^\d{1,2}:\d{2}$/.test(tijd ?? "") ? tijd.padStart(5, "0") : "";
	if (!t) return "";
	const offset = new Intl.DateTimeFormat("en", { timeZone: "Europe/Amsterdam", timeZoneName: "longOffset" })
		.formatToParts(new Date(`${datum}T12:00:00Z`))
		.find((p) => p.type === "timeZoneName")
		.value.replace("GMT", "") || "+00:00";
	return `${datum}T${t}:00${offset}`;
}

function volgendeDag(datum) {
	const d = new Date(`${datum}T12:00:00Z`);
	d.setUTCDate(d.getUTCDate() + 1);
	return d.toISOString().slice(0, 10);
}

function locatie(plaats) {
	const tekst = (plaats ?? "").trim() || standaardLocatie;
	if (/artquake|bronovoland/i.test(tekst)) {
		return { "@type": "Place", name: "Creative Space Artquake", address: ADRES_ARTQUAKE };
	}
	// "Poppodium B3, St. Pancras": naam voor de komma, plaats erna
	const delen = tekst.split(",").map((x) => x.trim()).filter(Boolean);
	return {
		"@type": "Place",
		name: delen[0],
		address:
			delen.length > 1
				? { "@type": "PostalAddress", addressLocality: delen.at(-1), addressCountry: "NL" }
				: tekst,
	};
}

function prijs(item) {
	const tekst = agendaPrijs(item);
	if (/gratis/i.test(tekst)) return 0;
	const getal = tekst.match(/\d+(?:[.,]\d{1,2})?/);
	return getal ? Number(getal[0].replace(",", ".")) : null;
}

export function agendaSchema(item, beschrijving) {
	if (!item?.date) return null;
	const url = `${SITE_DOMEIN}/agenda/${item.id}`;
	const start = tijdstip(item.date, item.startTime) || item.date;
	let eind = "";
	if (item.endTime && start.includes("T")) {
		// eindtijd voor de begintijd (bijv. 22:00 tot 01:00): de volgende dag
		const dag = item.endTime.padStart(5, "0") < item.startTime.padStart(5, "0") ? volgendeDag(item.date) : item.date;
		eind = tijdstip(dag, item.endTime);
	}
	const bedrag = prijs(item);

	const schema = {
		"@context": "https://schema.org",
		"@type": "Event",
		name: item.band,
		description: beschrijving,
		url,
		startDate: start,
		...(eind && { endDate: eind }),
		eventStatus: "https://schema.org/EventScheduled",
		eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
		location: locatie(item.place),
		image: [/^https:\/\//.test(item.imageUrl ?? "") ? item.imageUrl : `${SITE_DOMEIN}/og/artquake.jpg`],
		organizer: { "@type": "Organization", name: "Artquake", url: SITE_DOMEIN },
		...(bedrag !== null && {
			offers: {
				"@type": "Offer",
				price: bedrag,
				priceCurrency: "EUR",
				availability: "https://schema.org/InStock",
				url: /^https:\/\/\S+$/.test(item.aanmeldLink ?? "") ? item.aanmeldLink : url,
			},
		}),
	};
	// "<" escapen, zodat tekst uit het dashboard het script-blok nooit kan afsluiten
	return JSON.stringify(schema).replace(/</g, "\\u003c");
}
