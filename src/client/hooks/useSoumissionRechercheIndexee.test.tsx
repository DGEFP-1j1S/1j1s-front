import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React, { useState } from 'react';

import { mockUseRouter } from '~/client/components/useRouter.mock';
import { useSoumissionRechercheIndexee } from '~/client/hooks/useSoumissionRechercheIndexee';

function Formulaire() {
	const rechercher = useSoumissionRechercheIndexee({ motCle: true, page: true });
	return (
		<form role="search" onSubmit={rechercher}>
			<input name="motCle" aria-label="Mot clé" />
			<button type="submit">Rechercher</button>
		</form>
	);
}

function PageAvecFormulaireRecreeALaNavigation() {
	const [cle, setCle] = useState(0);
	mockUseRouter({
		push: vi.fn().mockImplementation(async () => {
			setCle((precedente) => precedente + 1);
		}),
	});
	return <React.Fragment key={cle}><Formulaire /></React.Fragment>;
}

describe('useSoumissionRechercheIndexee', () => {
	it('lance la recherche avec les valeurs du formulaire', async () => {
		const user = userEvent.setup();
		const push = vi.fn().mockResolvedValue(true);
		mockUseRouter({ push });
		render(<Formulaire />);

		await user.type(screen.getByRole('textbox', { name: 'Mot clé' }), 'boulanger');
		await user.click(screen.getByRole('button', { name: 'Rechercher' }));

		expect(push).toHaveBeenCalledWith({ query: 'motCle=boulanger&page=1' }, undefined, { scroll: false });
	});

	it('quand la recherche est lancée avec le bouton, le focus reste sur le bouton Rechercher une fois le formulaire recréé', async () => {
		const user = userEvent.setup();
		render(<PageAvecFormulaireRecreeALaNavigation />);
		const boutonAvantRecherche = screen.getByRole('button', { name: 'Rechercher' });

		await user.click(boutonAvantRecherche);

		const boutonApresRecherche = await screen.findByRole('button', { name: 'Rechercher' });
		expect(boutonApresRecherche).not.toBe(boutonAvantRecherche);
		expect(boutonApresRecherche).toHaveFocus();
	});

	it('quand la recherche est lancée avec la touche Entrée dans un champ, le focus reste sur ce champ une fois le formulaire recréé', async () => {
		const user = userEvent.setup();
		render(<PageAvecFormulaireRecreeALaNavigation />);
		const champAvantRecherche = screen.getByRole('textbox', { name: 'Mot clé' });

		await user.type(champAvantRecherche, 'boulanger{Enter}');

		const champApresRecherche = await screen.findByRole('textbox', { name: 'Mot clé' });
		await waitFor(() => expect(champApresRecherche).not.toBe(champAvantRecherche));
		expect(champApresRecherche).toHaveFocus();
	});
});
