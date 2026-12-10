import { type Mock } from "vitest";

import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React from 'react';

import {
	FormulaireRechercheAccompagnement,
} from '~/client/components/features/Accompagnement/FormulaireRecherche/FormulaireRechercheAccompagnement';
import { mockUseRouter } from '~/client/components/useRouter.mock';
import { mockSmallScreen } from '~/client/components/window.mock';
import { DependenciesProvider } from '~/client/context/dependenciesContainer.context';
import { aCommuneQuery } from '~/client/hooks/useCommuneQuery';
import { LocalisationService } from '~/client/services/localisation/localisation.service';
import { aLocalisationService } from '~/client/services/localisation/localisation.service.fixture';

describe('FormulaireRechercheAccompagnement', () => {
	beforeEach(() => {
		mockSmallScreen();
	});

	describe('lorsqu‘on recherche par commune', () => {
		it('les informations de la commune sont ajoutées à l’url',  async() => {
			// GIVEN
			const routerPush = vi.fn();

			mockUseRouter({ push: routerPush, query: {
				typeAccompagnement: 'mission_locale',
			} });
			const localisationServiceMock = aLocalisationService();

			render(
				<DependenciesProvider localisationService={localisationServiceMock}>
					<FormulaireRechercheAccompagnement />
				</DependenciesProvider>,
			);

			const user = userEvent.setup();
			const comboboxCommune = screen.getByRole('combobox', { name: 'Localisation Exemples : Paris, Béziers…' });
			await user.type(comboboxCommune, 'Pari');
			const communeOption = await screen.findByRole('option', { name: 'Paris' });
			await user.click(communeOption);
			const submitButton = screen.getByRole('button', { name: 'Rechercher' });

			// WHEN
			await user.click(submitButton);

			// THEN
			const sansScroll = { scroll: false };
			expect(routerPush).toHaveBeenCalledWith({ query: expect.stringContaining('codeCommune=75056') }, undefined, sansScroll);
			expect(routerPush).toHaveBeenCalledWith({ query: expect.stringContaining('latitudeCommune=48.859') }, undefined, sansScroll);
			expect(routerPush).toHaveBeenCalledWith({ query: expect.stringContaining('longitudeCommune=2.347') }, undefined, sansScroll);
			expect(routerPush).toHaveBeenCalledWith({ query: expect.stringContaining('codePostal=75006') }, undefined, sansScroll);
			expect(routerPush).toHaveBeenCalledWith({ query: expect.stringContaining('ville=Paris') }, undefined, sansScroll);
		});
	});
	describe('lorsqu‘on recherche par type d‘accompagnement', () => {
		let localisationServiceMock: LocalisationService;
		let routerPush: Mock;

		beforeEach(() => {
			routerPush = vi.fn();
			mockUseRouter({ push: routerPush });
			localisationServiceMock = aLocalisationService();
		});
		it('affiche le filtre type d‘accompagnement', () => {
			render(
				<DependenciesProvider localisationService={localisationServiceMock}>
					<FormulaireRechercheAccompagnement />
				</DependenciesProvider>,
			);

			const selectTypeAccompagnement = screen.getByRole('combobox', { name:'Type d‘accompagnement Exemple : Missions locales' });
			expect(selectTypeAccompagnement).toBeVisible();
		});
	});

	it('rempli les champs du formulaire avec les query params', async () => {
		mockUseRouter({ query: {
			typeAccompagnement: 'mission_locale',
			...aCommuneQuery({
				codePostal: '75001',
				ville: 'Paris',
			}),
		} });

		render(
			<DependenciesProvider localisationService={aLocalisationService()}>
				<FormulaireRechercheAccompagnement />
			</DependenciesProvider>,
		);

		const localisation = screen.getByRole('combobox', { name: /Localisation/i });
		expect(localisation).toHaveValue('Paris');
		const selectTypeAccompagnement = screen.getByRole('combobox', { name:'Type d‘accompagnement Exemple : Missions locales' });
		expect(selectTypeAccompagnement).toHaveTextContent('Missions locales');
		expect(screen.getByDisplayValue('Missions locales')).toBeInTheDocument();
	});

	it('vide tous les champs sans relancer la recherche quand on réinitialise le formulaire', async () => {
		// GIVEN
		const routerPush = vi.fn();
		const user = userEvent.setup();
		mockUseRouter({ push: routerPush, query: {
			typeAccompagnement: 'mission_locale',
			...aCommuneQuery({
				codePostal: '75001',
				ville: 'Paris',
			}),
		} });
		render(
			<DependenciesProvider localisationService={aLocalisationService()}>
				<FormulaireRechercheAccompagnement />
			</DependenciesProvider>,
		);

		// WHEN
		await user.click(screen.getByRole('button', { name: 'Réinitialiser' }));

		// THEN
		expect(screen.getByRole('combobox', { name: /Localisation/i })).toHaveValue('');
		expect(screen.queryByDisplayValue('75001')).not.toBeInTheDocument();
		expect(screen.getByRole('combobox', { name: 'Type d‘accompagnement Exemple : Missions locales' })).toHaveDisplayValue('Sélectionnez votre choix');
		expect(screen.queryByDisplayValue('Missions locales')).not.toBeInTheDocument();
		expect(routerPush).not.toHaveBeenCalled();
	});
});
