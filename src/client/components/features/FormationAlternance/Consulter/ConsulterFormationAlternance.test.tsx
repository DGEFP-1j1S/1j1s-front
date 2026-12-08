import { render, screen, within } from '@testing-library/react';

import { ConsulterFormationAlternance } from '~/client/components/features/FormationAlternance/Consulter/ConsulterFormationAlternance';
import { mockUseRouter } from '~/client/components/useRouter.mock';
import { DependenciesProvider } from '~/client/context/dependenciesContainer.context';
import { aStorageService } from '~/client/services/storage/storage.service.fixture';
import { Formation } from '~/server/formations/domain/formation';
import { aFormation } from '~/server/formations/domain/formation.fixture';

describe('ConsulterFormationAlternance', () => {
	beforeEach(() => {
		mockUseRouter({});
	});

	it('affiche la formation', async () => {
		const formation = aFormation({
			adresse: {
				adresseComplete: '1 rue de la République 75001 Paris',
				codePostal: '75001',
			},
			description: 'Description de la formation',
			dureeIndicative: '1 an',
			nomEntreprise: 'La Bonne Alternance',
			objectif: 'Objectifs de la formation',
			tags: ['Paris'],
			titre: 'Développeur web',
		});

		render(<DependenciesProvider sessionStorageService={aStorageService()}><ConsulterFormationAlternance formation={formation} /></DependenciesProvider>);

		const titre = screen.getByRole('heading', { level: 1, name: formation.titre });
		expect(titre).toBeVisible();
		const nomEntreprise = screen.queryByText(formation.nomEntreprise!);
		expect(nomEntreprise).toBeVisible();
		const tags = screen.queryByText(formation.tags[0]);
		expect(tags).toBeVisible();
		const description = screen.queryByText(formation.description!);
		expect(description).toBeVisible();
		const objectif = screen.queryByText(formation.objectif!);
		expect(objectif).toBeVisible();
		const dureeIndicative = screen.queryByText(formation.dureeIndicative!);
		expect(dureeIndicative).toBeVisible();
		const codePostal = screen.queryByText(formation.adresse.codePostal!, { exact: false });
		expect(codePostal).toBeVisible();
		const adresseComplete = screen.queryByText(formation.adresse.adresseComplete!, { exact: false });
		expect(adresseComplete).toBeVisible();
	});
	it('affiche un lien pour envoyer une demande de contact à l’établissement de formation', () => {
		const formation: Formation = aFormation({
			adresse: {
				adresseComplete: '1 rue de la République 75001 Paris',
				codePostal: '75001',
			},
			description: 'Description de la formation',
			lienDemandeRendezVous: 'https://domaine.fr',
			nomEntreprise: 'La Bonne Alternance',
			objectif: 'Objectifs de la formation',
			tags: ['Paris'],
			titre: 'Développeur web',
		});

		render(<DependenciesProvider sessionStorageService={aStorageService()}><ConsulterFormationAlternance formation={formation} /></DependenciesProvider>);

		const link = screen.getByRole('link', { name: 'Contacter l’établissement - nouvelle fenêtre' });
		expect(link).toBeVisible();
		expect(link).toHaveAttribute('href', formation.lienDemandeRendezVous);
	});
	it('n’affiche pas de bouton pour demander un rendez-vous si le lien n’est pas renseigné', () => {
		const formation: Formation = aFormation({
			adresse: {
				adresseComplete: '1 rue de la République 75001 Paris',
				codePostal: '75001',
			},
			description: 'Description de la formation',
			lienDemandeRendezVous: undefined,
			nomEntreprise: 'La Bonne Alternance',
			objectif: 'Objectifs de la formation',
			tags: ['Paris'],
			titre: 'Développeur web',
		});

		render(<DependenciesProvider sessionStorageService={aStorageService()}><ConsulterFormationAlternance formation={formation} /></DependenciesProvider>);

		const link = screen.queryByRole('link', { name: 'Contacter l’établissement - nouvelle fenêtre' });
		expect(link).not.toBeInTheDocument();
	});
	it('affiche les lignes à puces de la description et des objectifs sous forme de listes', () => {
		const formation = aFormation({
			description: 'Programme :\n- Approvisionnement\n- Organisation du travail',
			objectif: '- Façonner des pâtes\n- Réaliser des crèmes',
		});

		render(<DependenciesProvider sessionStorageService={aStorageService()}><ConsulterFormationAlternance formation={formation} /></DependenciesProvider>);

		const listes = screen.getAllByRole('list').filter((liste) => within(liste).queryAllByRole('listitem').length > 0);
		const elements = screen.getAllByRole('listitem').map((item) => item.textContent);
		expect(screen.getByText('Programme :').tagName).toBe('P');
		expect(listes.length).toBeGreaterThanOrEqual(2);
		expect(elements).toEqual(expect.arrayContaining(['Approvisionnement', 'Organisation du travail', 'Façonner des pâtes', 'Réaliser des crèmes']));
	});
});
