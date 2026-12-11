import React, { FocusEvent, useEffect, useRef, useState } from 'react';

import { Champ } from '~/client/components/ui/Form/Champ/Champ';
import { ComboboxMultiple } from '~/client/components/ui/Form/Combobox/ComboboxMultiple/ComboboxMultiple';
import { Either, isSuccess } from '~/server/errors/either';

interface ChampSuggestionsMultiplesProps {
	label: string
	labelComplement?: string
	name: string
	optionsAriaLabel: string
	valeursInitiales: Array<string>
	rechercher: (saisie: string) => Promise<Either<Array<string>>>
	messagePasDeResultat: string
}

export function ChampSuggestionsMultiples({
	label,
	labelComplement,
	name,
	optionsAriaLabel,
	valeursInitiales,
	rechercher,
	messagePasDeResultat,
}: ChampSuggestionsMultiplesProps) {
	const [valeursCochees, setValeursCochees] = useState(valeursInitiales);
	const [saisie, setSaisie] = useState('');
	const [suggestions, setSuggestions] = useState<Array<string>>([]);
	const [isChargement, setIsChargement] = useState(true);
	const [annonceAction, setAnnonceAction] = useState('');
	const [indexTagAFocaliser, setIndexTagAFocaliser] = useState<number | null>(null);
	const derniereRecherche = useRef(0);
	const conteneurRef = useRef<HTMLDivElement>(null);
	const listeTagsRef = useRef<HTMLUListElement>(null);

	async function chargerSuggestions(nouvelleSaisie: string) {
		// NOTE : on ignore les réponses arrivées après une recherche plus récente
		const numeroRecherche = ++derniereRecherche.current;
		setIsChargement(true);
		const reponse = await rechercher(nouvelleSaisie);
		if (numeroRecherche !== derniereRecherche.current) return;
		setSuggestions(isSuccess(reponse) ? reponse.result : []);
		setIsChargement(false);
	}

	useEffect(function chargerLesValeursLesPlusFrequentes() {
		chargerSuggestions('');
		// eslint-disable-next-line react-hooks/exhaustive-deps -- uniquement au montage
	}, []);

	useEffect(function redonnerLeFocusApresSuppressionDUnTag() {
		if (indexTagAFocaliser === null) return;
		const boutons = listeTagsRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? [];
		const bouton = boutons[Math.min(indexTagAFocaliser, boutons.length - 1)];
		const champ = conteneurRef.current?.querySelector<HTMLInputElement>('input:not([type="hidden"])');
		(bouton ?? champ)?.focus();
		setIndexTagAFocaliser(null);
	}, [indexTagAFocaliser, valeursCochees]);

	function modifierLaSaisie(nouvelleSaisie: string) {
		setSaisie(nouvelleSaisie);
		chargerSuggestions(nouvelleSaisie);
	}

	function toggle(valeur: string) {
		const estCochee = valeursCochees.includes(valeur);
		setValeursCochees(estCochee
			? valeursCochees.filter((valeurCochee) => valeurCochee !== valeur)
			: [...valeursCochees, valeur]);
		setAnnonceAction(`${valeur} ${estCochee ? 'retiré' : 'ajouté'}`);
	}

	function retirer(valeur: string, index: number) {
		toggle(valeur);
		setIndexTagAFocaliser(index);
	}

	function onBlur(event: FocusEvent<HTMLDivElement>) {
		// NOTE : seul un focus déplacé vers un autre élément efface l‘annonce ; un tag supprimé n‘en fait pas partie
		if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
			setAnnonceAction('');
		}
	}

	return (
		<Champ className="fr-select-group">
			<Champ.Label>
				{label}
				{labelComplement && <Champ.Label.Complement>{labelComplement}</Champ.Label.Complement>}
			</Champ.Label>
			<div ref={conteneurRef} onBlur={onBlur}>
				<Champ.Input
					render={ComboboxMultiple}
					optionsAriaLabel={optionsAriaLabel}
					value={valeursCochees}
					onChange={toggle}
					inputValue={saisie}
					onInputValueChange={modifierLaSaisie}
					nombreSuggestions={isChargement ? undefined : suggestions.length}
					messagePasDeResultat={messagePasDeResultat}>
					{suggestions.map((valeur) => (
						<ComboboxMultiple.Option key={valeur} value={valeur}>{valeur}</ComboboxMultiple.Option>
					))}
				</Champ.Input>
				{valeursCochees.length > 0 && (
					<ul className="fr-tags-group fr-mt-1w" aria-label={`Choix sélectionnés pour ${label}`} ref={listeTagsRef}>
						{valeursCochees.map((valeur, index) => (
							<li key={valeur}>
								<button
									type="button"
									className="fr-tag fr-tag--dismiss"
									aria-label={`Supprimer ${valeur}`}
									onClick={() => retirer(valeur, index)}>
									{valeur}
								</button>
							</li>
						))}
					</ul>
				)}
				<div aria-live="polite" aria-atomic="true" className="fr-sr-only">{annonceAction}</div>
			</div>
			{valeursCochees.map((valeur) => (
				<input key={valeur} type="hidden" name={name} value={valeur} />
			))}
			<Champ.Error />
		</Champ>
	);
}
