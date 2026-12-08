import { render, screen, within } from '@testing-library/react';

import { ConsulterOffreEmploi } from '~/client/components/features/OffreEmploi/Consulter/ConsulterOffreEmploi';
import { mockUseRouter } from '~/client/components/useRouter.mock';
import { DependenciesProvider } from '~/client/context/dependenciesContainer.context';
import { aStorageService } from '~/client/services/storage/storage.service.fixture';
import { aMaçonOffre, anOffreEmploi, aValetOffre } from '~/server/offres/domain/offre.fixture';

vi.mock('dompurify', () => {
	return {
		default: {
			sanitize: vi.fn().mockImplementation(() => 'sanitized'),
		},
	};
});

describe('ConsulterOffreEmploi', () => {
	beforeEach(() => {
		mockUseRouter({});
	});

	it('affiche l‘offre d‘emploi', () => {
		const offreEmploi = aMaçonOffre();

		render(<DependenciesProvider sessionStorageService={aStorageService()}><ConsulterOffreEmploi offreEmploi={offreEmploi} /></DependenciesProvider>);

		const nomEntreprise = screen.getByText('RAS 1040');
		const intituléOffreEmploi = screen.getByText('Maçon / Maçonne');
		const étiquettesOffreEmploiList = screen.getByRole('list', { name: 'Caractéristiques de l‘offre d‘emploi' });


		expect(nomEntreprise).toBeInTheDocument();
		expect(intituléOffreEmploi).toBeInTheDocument();
		expect(within(étiquettesOffreEmploiList).queryAllByRole('listitem')).toHaveLength(3);
	});

	it('permet de postuler à l‘offre d‘emploi', () => {
		const offreEmploi = aValetOffre();

		render(<DependenciesProvider sessionStorageService={aStorageService()}><ConsulterOffreEmploi offreEmploi={offreEmploi} /></DependenciesProvider>);

		const linkPostulerOffreEmploi = screen.getByRole('link', { name: 'Postuler sur France Travail - nouvelle fenêtre' });

		expect(linkPostulerOffreEmploi).toHaveAttribute('href', offreEmploi.urlOffreOrigine);
		expect(linkPostulerOffreEmploi).toHaveAttribute('target', '_blank');
	});

	it('affiche la formation requise dans un paragraphe', () => {
		const offreEmploi = aMaçonOffre();

		render(<DependenciesProvider sessionStorageService={aStorageService()}><ConsulterOffreEmploi offreEmploi={offreEmploi} /></DependenciesProvider>);

		const formationParagraph = screen.getByTestId('FormationParagraph');
		const formationList = screen.queryByTestId('FormationList');

		expect(formationList).not.toBeInTheDocument();
		expect(formationParagraph).toBeInTheDocument();
	});

	it('affiche les formations requises dans une liste', () => {
		const offreEmploi = anOffreEmploi();

		render(<DependenciesProvider sessionStorageService={aStorageService()}><ConsulterOffreEmploi offreEmploi={offreEmploi} /></DependenciesProvider>);

		const formationParagraph = screen.queryByTestId('FormationParagraph');
		const formationList = screen.getByTestId('FormationList');

		expect(formationParagraph).not.toBeInTheDocument();
		expect(formationList).toBeInTheDocument();
	});

	describe('description du poste', () => {
		it('affiche les lignes à puces de la description sous forme de liste', () => {
			const offreEmploi = {
				...anOffreEmploi(),
				description: 'Vos missions principales: \n- Service au comptoir\n- Entretien de la verrerie\n\nVous travaillez le weekend.',
			};

			render(<DependenciesProvider sessionStorageService={aStorageService()}><ConsulterOffreEmploi offreEmploi={offreEmploi} /></DependenciesProvider>);

			const missions = screen.getByText('Vos missions principales:');
			const éléments = screen.getAllByRole('listitem').map((item) => item.textContent);
			expect(missions.tagName).toBe('P');
			expect(éléments).toEqual(expect.arrayContaining(['Service au comptoir', 'Entretien de la verrerie']));
			expect(screen.getByText('Vous travaillez le weekend.')).toBeVisible();
		});

		it('conserve le rendu HTML quand la description contient déjà des balises', () => {
			const offreEmploi = { ...anOffreEmploi(), description: '<p>Description en HTML</p>', salaire: undefined };

			render(<DependenciesProvider sessionStorageService={aStorageService()}><ConsulterOffreEmploi offreEmploi={offreEmploi} /></DependenciesProvider>);

			expect(screen.getByText('sanitized')).toBeVisible();
		});
	});
});
