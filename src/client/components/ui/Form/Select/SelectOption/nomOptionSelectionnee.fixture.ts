// NOTE : dom-accessibility-api insère une espace avant le texte masqué, contrairement aux navigateurs
export function nomOptionSelectionnee(libelle: string) {
	return (nomAccessible: string) => nomAccessible.replace(' ,', ',') === `${libelle}, sélectionné`;
}
