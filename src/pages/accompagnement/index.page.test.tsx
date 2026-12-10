import '~/test-utils';

import { render, screen, waitFor } from '@testing-library/react';

import { HeadMock } from '~/client/components/head.mock';
import { mockUseRouter } from '~/client/components/useRouter.mock';
import { mockLargeScreen, mockSmallScreen } from '~/client/components/window.mock';
import { DependenciesProvider } from '~/client/context/dependenciesContainer.context';
import { aManualAnalyticsService } from '~/client/services/analytics/analytics.service.fixture';
import {
	anEtablissementAccompagnementService,
} from '~/client/services/etablissementAccompagnement/etablissementAccompagnement.fixture';
import { aLocalisationService } from '~/client/services/localisation/localisation.service.fixture';
import Accompagnement, { getServerSideProps } from '~/pages/accompagnement/index.page';
import { aGetServerSidePropsContext } from '~/server/aGetServerSidePropsContext.fixture';
import { createFailure, createSuccess } from '~/server/errors/either';
import { Erreur } from '~/server/errors/erreur.types';
import { ErreurMetier } from '~/server/errors/erreurMetier.types';
import { TypeEtablissement } from '~/server/etablissement-accompagnement/domain/etablissementAccompagnement';
import {
	anEtablissementAccompagnement,
} from '~/server/etablissement-accompagnement/domain/etablissementAccompagnement.fixture';
import { dependencies } from '~/server/start';

vi.mock('next/head', () => ({ default: HeadMock }));

vi.mock('~/server/start', () => ({
	dependencies: {
		établissementAccompagnementDependencies: {
			rechercherEtablissementAccompagnementUseCase: {
				handle: vi.fn(),
			},
		},
	},
}));

const queryParis = {
	codeCommune: '75056',
	codePostal: '75006',
	latitudeCommune: '48.859',
	longitudeCommune: '2.347',
	typeAccompagnement: TypeEtablissement.INFO_JEUNE,
	ville: 'Paris',
};

function renderPage(props: React.ComponentProps<typeof Accompagnement> = {}) {
	return render(
		<DependenciesProvider
			analyticsService={aManualAnalyticsService()}
			établissementAccompagnementService={anEtablissementAccompagnementService()}
			localisationService={aLocalisationService()}>
			<Accompagnement {...props} />
		</DependenciesProvider>,
	);
}

describe('<Accompagnement />', () => {
	it('n‘a pas de défaut d‘accessibilité', async () => {
		mockUseRouter({});
		mockLargeScreen();

		const { container } = renderPage();

		await expect(container).toBeAccessible();
	});

	describe('titre du document', () => {
		beforeEach(() => {
			mockSmallScreen();
			mockUseRouter({ query: queryParis });
		});

		it('est le titre par défaut quand aucune recherche n‘est lancée', async () => {
			mockUseRouter({});

			renderPage();

			await waitFor(() => expect(document.title).toBe('Trouver un accompagnement | 1jeune1solution'));
		});

		it('reprend le nombre de résultats, le type d’accompagnement et la ville', async () => {
			renderPage({
				etablissements: [anEtablissementAccompagnement({ id: '1' }), anEtablissementAccompagnement({ id: '2' })],
			});

			await waitFor(() => expect(document.title).toBe('2 établissements d’accompagnement pour les structures Infos Jeunes, Paris | 1jeune1solution'));
		});

		it('indique qu’il n’y a aucun résultat', async () => {
			renderPage({ etablissements: [] });

			await waitFor(() => expect(document.title).toBe('Aucun établissement d’accompagnement pour les structures Infos Jeunes, Paris | 1jeune1solution'));
		});

		it('indique une erreur quand la demande est incorrecte', async () => {
			renderPage({ erreurRecherche: ErreurMetier.DEMANDE_INCORRECTE });

			await waitFor(() => expect(document.title).toBe('Erreur : Trouver un accompagnement | 1jeune1solution'));
		});
	});

	describe('annonces aux lecteurs d‘écran', () => {
		beforeEach(() => {
			mockSmallScreen();
			mockUseRouter({ query: queryParis });
		});

		it('n‘affiche ni chargement ni alerte avant d‘avoir les résultats', () => {
			renderPage({ etablissements: [anEtablissementAccompagnement()] });

			expect(screen.queryByRole('alert')).not.toBeInTheDocument();
			expect(screen.getAllByRole('status')).toHaveLength(1);
			expect(screen.getByRole('status')).toHaveTextContent('1 établissement d‘accompagnement pour les structures Infos Jeunes');
		});
	});
});

describe('getServerSideProps', () => {
	const handle = vi.mocked(dependencies.établissementAccompagnementDependencies.rechercherEtablissementAccompagnementUseCase.handle);

	beforeEach(() => {
		handle.mockReset();
	});

	it('ne lance pas de recherche quand aucun critère n‘est renseigné', async () => {
		const resultat = await getServerSideProps(aGetServerSidePropsContext({ query: {} }));

		expect(handle).not.toHaveBeenCalled();
		expect(resultat).toEqual({ props: {} });
	});

	it('recherche les établissements de la commune et du type d‘accompagnement', async () => {
		const etablissements = [anEtablissementAccompagnement({ id: '1' })];
		handle.mockResolvedValue(createSuccess(etablissements));

		const resultat = await getServerSideProps(aGetServerSidePropsContext({ query: queryParis }));

		expect(handle).toHaveBeenCalledWith({ codeCommune: '75056', typeAccompagnement: TypeEtablissement.INFO_JEUNE });
		expect(resultat).toEqual({ props: { etablissements: JSON.parse(JSON.stringify(etablissements)) } });
	});

	it('retourne une demande incorrecte, sans appeler l‘API, quand le type d‘accompagnement manque', async () => {
		const context = aGetServerSidePropsContext({ query: { codeCommune: '46102' } });

		const resultat = await getServerSideProps(context);

		expect(handle).not.toHaveBeenCalled();
		expect(context.res.statusCode).toBe(400);
		expect(resultat).toEqual({ props: { erreurRecherche: ErreurMetier.DEMANDE_INCORRECTE } });
	});

	it('retourne une demande incorrecte quand le type d‘accompagnement est inconnu', async () => {
		const resultat = await getServerSideProps(aGetServerSidePropsContext({
			query: { ...queryParis, typeAccompagnement: 'inconnu' },
		}));

		expect(handle).not.toHaveBeenCalled();
		expect(resultat).toEqual({ props: { erreurRecherche: ErreurMetier.DEMANDE_INCORRECTE } });
	});

	it('retourne l‘erreur du service avec le code HTTP correspondant', async () => {
		handle.mockResolvedValue(createFailure(ErreurMetier.SERVICE_INDISPONIBLE as Erreur));
		const context = aGetServerSidePropsContext({ query: queryParis });

		const resultat = await getServerSideProps(context);

		expect(context.res.statusCode).toBe(500);
		expect(resultat).toEqual({ props: { erreurRecherche: ErreurMetier.SERVICE_INDISPONIBLE } });
	});
});
