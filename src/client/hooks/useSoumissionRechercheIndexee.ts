import { useRouter } from 'next/router';
import { FormEvent } from 'react';

import { getFormAsQueryAvecValeursRepetees, Whitelist } from '~/client/utils/form.util';

export function useSoumissionRechercheIndexee(parametresAcceptes: Whitelist) {
	const router = useRouter();

	return async function rechercher(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const formulaire = event.currentTarget;
		const query = getFormAsQueryAvecValeursRepetees(formulaire, parametresAcceptes);
		const positionElementFocalise = Array.from(formulaire.elements).indexOf(document.activeElement as Element);
		await router.push({ query }, undefined, { scroll: false });
		// NOTE : le formulaire est recréé quand l‘URL change, on redonne le focus à l‘élément équivalent du nouveau formulaire
		if (positionElementFocalise >= 0) {
			const nouveauFormulaire = document.querySelector<HTMLFormElement>('form[role="search"]');
			(nouveauFormulaire?.elements[positionElementFocalise] as HTMLElement | undefined)?.focus();
		}
	};
}
