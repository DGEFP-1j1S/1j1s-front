import { render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React from 'react';

import { KeyBoard } from '~/client/components/keyboard/keyboard.enum';
import { ChampSuggestionsMultiples } from '~/client/components/ui/Form/ChampSuggestionsMultiples/ChampSuggestionsMultiples';
import { createSuccess } from '~/server/errors/either';

async function afficherChamp(rechercher = vi.fn().mockResolvedValue(createSuccess(['Paris', 'Lyon'])), valeursInitiales: Array<string> = []) {
	render(
		<form aria-label="formulaire">
			<ChampSuggestionsMultiples
				label="Localisation"
				name="localisations"
				optionsAriaLabel="villes"
				valeursInitiales={valeursInitiales}
				rechercher={rechercher}
				messagePasDeResultat="Aucune localisation" />
		</form>,
	);
	await waitFor(() => expect(rechercher).toHaveBeenCalledWith(''));
	return rechercher;
}

function valeursDuFormulaire() {
	return new FormData(screen.getByRole('form', { name: 'formulaire' }) as HTMLFormElement).getAll('localisations');
}

describe('<ChampSuggestionsMultiples />', () => {
	it('propose les valeurs les plus fréquentes dès l‘ouverture', async () => {
		const user = userEvent.setup();
		await afficherChamp();

		await user.click(screen.getByRole('textbox', { name: 'Localisation' }));

		expect(screen.getAllByRole('option').map((option) => option.textContent)).toStrictEqual(['Paris', 'Lyon']);
	});

	it('cherche les suggestions correspondant à la saisie', async () => {
		const user = userEvent.setup();
		const rechercher = await afficherChamp();

		await user.type(screen.getByRole('textbox', { name: 'Localisation' }), 'ly');

		expect(rechercher).toHaveBeenLastCalledWith('ly');
	});

	it('envoie les valeurs cochées dans le formulaire', async () => {
		const user = userEvent.setup();
		await afficherChamp(vi.fn().mockResolvedValue(createSuccess(['Paris', 'Lyon'])), ['Marseille']);

		await user.click(screen.getByRole('textbox', { name: 'Localisation' }));
		await user.click(screen.getByRole('option', { name: 'Lyon' }));

		expect(valeursDuFormulaire()).toStrictEqual(['Marseille', 'Lyon']);
	});

	describe('annonces au lecteur d‘écran', () => {
		it('annonce le nombre de suggestions une fois chargées', async () => {
			const user = userEvent.setup();
			await afficherChamp();

			await user.click(screen.getByRole('textbox', { name: 'Localisation' }));

			expect(await screen.findByText('2 suggestions disponibles')).toBeInTheDocument();
		});

		it('confirme chaque ajout et chaque retrait dans une zone aria-live polite', async () => {
			const user = userEvent.setup();
			await afficherChamp();

			await user.click(screen.getByRole('textbox', { name: 'Localisation' }));
			await user.click(screen.getByRole('option', { name: 'Paris' }));

			const annonceAjout = screen.getByText('Paris ajouté');
			expect(annonceAjout).toHaveAttribute('aria-live', 'polite');

			await user.click(screen.getByRole('option', { name: 'Paris' }));

			expect(screen.getByText('Paris retiré')).toHaveAttribute('aria-live', 'polite');
			expect(screen.queryByText('Paris ajouté')).not.toBeInTheDocument();
		});

		it('confirme le retrait d‘une valeur supprimée depuis son tag', async () => {
			const user = userEvent.setup();
			await afficherChamp(undefined, ['Paris']);

			await user.click(screen.getByRole('button', { name: 'Supprimer Paris' }));

			expect(screen.getByText('Paris retiré')).toHaveAttribute('aria-live', 'polite');
		});

		it('efface la dernière annonce quand le focus quitte le champ', async () => {
			const user = userEvent.setup();
			await afficherChamp();
			render(<button>ailleurs</button>);

			await user.click(screen.getByRole('textbox', { name: 'Localisation' }));
			await user.click(screen.getByRole('option', { name: 'Paris' }));
			expect(screen.getByText('Paris ajouté')).toBeInTheDocument();

			await user.click(screen.getByRole('button', { name: 'ailleurs' }));

			expect(screen.queryByText('Paris ajouté')).not.toBeInTheDocument();
		});
	});

	describe('choix sélectionnés', () => {
		it('n‘affiche aucune liste de choix sélectionnés quand rien n‘est coché', async () => {
			await afficherChamp();

			expect(screen.queryByRole('list', { name: 'Choix sélectionnés pour Localisation' })).not.toBeInTheDocument();
		});

		it('affiche les valeurs initiales sous forme de tags supprimables au nom explicite', async () => {
			await afficherChamp(undefined, ['Paris', 'Marseille']);

			const choix = screen.getByRole('list', { name: 'Choix sélectionnés pour Localisation' });

			expect(within(choix).getAllByRole('button').map((bouton) => bouton.textContent)).toStrictEqual(['Paris', 'Marseille']);
			expect(within(choix).getByRole('button', { name: 'Supprimer Paris' })).toBeVisible();
			expect(within(choix).getByRole('button', { name: 'Supprimer Marseille' })).toBeVisible();
		});

		it('ajoute un tag à chaque valeur cochée', async () => {
			const user = userEvent.setup();
			await afficherChamp();

			await user.click(screen.getByRole('textbox', { name: 'Localisation' }));
			await user.click(screen.getByRole('option', { name: 'Lyon' }));

			expect(screen.getByRole('button', { name: 'Supprimer Lyon' })).toBeVisible();
		});

		it('retire la valeur du formulaire, du tag et de la liste quand on supprime un tag', async () => {
			const user = userEvent.setup();
			await afficherChamp(undefined, ['Paris', 'Lyon']);

			await user.click(screen.getByRole('button', { name: 'Supprimer Paris' }));

			expect(valeursDuFormulaire()).toStrictEqual(['Lyon']);
			expect(screen.queryByRole('button', { name: 'Supprimer Paris' })).not.toBeInTheDocument();
			expect(screen.getByRole('option', { hidden: true, name: 'Paris' })).toHaveAttribute('aria-selected', 'false');
		});

		it('donne le focus au tag suivant après une suppression', async () => {
			const user = userEvent.setup();
			await afficherChamp(undefined, ['Paris', 'Lyon', 'Lille']);

			await user.click(screen.getByRole('button', { name: 'Supprimer Paris' }));

			expect(screen.getByRole('button', { name: 'Supprimer Lyon' })).toHaveFocus();
		});

		it('donne le focus au tag précédent quand on supprime le dernier', async () => {
			const user = userEvent.setup();
			await afficherChamp(undefined, ['Paris', 'Lyon']);

			await user.click(screen.getByRole('button', { name: 'Supprimer Lyon' }));

			expect(screen.getByRole('button', { name: 'Supprimer Paris' })).toHaveFocus();
		});

		it('donne le focus au champ quand on supprime le dernier tag', async () => {
			const user = userEvent.setup();
			await afficherChamp(undefined, ['Paris']);

			await user.click(screen.getByRole('button', { name: 'Supprimer Paris' }));

			expect(screen.getByRole('textbox', { name: 'Localisation' })).toHaveFocus();
		});
	});

	describe('au clavier', () => {
		it('coche et décoche l‘option qui a le focus sans quitter la liste ni la réordonner', async () => {
			const user = userEvent.setup();
			await afficherChamp();

			await user.click(screen.getByRole('textbox', { name: 'Localisation' }));
			await user.keyboard(`{${KeyBoard.ARROW_DOWN}}{${KeyBoard.ARROW_DOWN}}{${KeyBoard.ENTER}}`);

			const lyon = screen.getByRole('option', { name: 'Lyon' });
			expect(lyon).toHaveAttribute('aria-selected', 'true');
			expect(lyon).toHaveFocus();
			expect(valeursDuFormulaire()).toStrictEqual(['Lyon']);

			await user.keyboard(`{${KeyBoard.ENTER}}`);

			expect(screen.getByRole('option', { name: 'Lyon' })).toHaveAttribute('aria-selected', 'false');
			expect(valeursDuFormulaire()).toStrictEqual([]);
			expect(screen.getAllByRole('option').map((option) => option.textContent)).toStrictEqual(['Paris', 'Lyon']);
		});
	});

	describe('quand aucune suggestion ne correspond à la saisie', () => {
		it('affiche un message annoncé dans une zone aria-live polite', async () => {
			const user = userEvent.setup();
			await afficherChamp(vi.fn().mockResolvedValue(createSuccess([])));

			await user.type(screen.getByRole('textbox', { name: 'Localisation' }), 'zz');

			const message = await screen.findByText('Aucune localisation');
			expect(message).toBeVisible();
			expect(screen.getByRole('status')).toHaveTextContent('Aucune localisation');
		});
	});
});
