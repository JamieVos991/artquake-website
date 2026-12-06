// Zet tekst op het klembord. Geeft true als dat gelukt is, anders false, zodat de
// knop alleen "gekopieerd" zegt als het echt zo is.
// `binnen`: element waarin het tijdelijke tekstveld komt. In een open <dialog>
// moet dat de dialog zelf zijn, anders kan het veld daarbuiten niet geselecteerd worden.
export async function kopieerTekst(tekst, binnen = document.body) {
	try {
		await navigator.clipboard.writeText(tekst);
		return true;
	} catch {
		// oudere browsers, sommige browsers in apps (bv. Instagram) of geen toestemming
	}
	const veld = document.createElement("textarea");
	veld.value = tekst;
	// readOnly: op een telefoon geen toetsenbord; buiten beeld maar wel selecteerbaar
	veld.readOnly = true;
	veld.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
	binnen.append(veld);
	try {
		veld.focus();
		veld.select();
		// iPhone en iPad: select() alleen is daar niet genoeg
		veld.setSelectionRange(0, tekst.length);
		return document.execCommand("copy");
	} catch {
		return false;
	} finally {
		veld.remove();
	}
}
