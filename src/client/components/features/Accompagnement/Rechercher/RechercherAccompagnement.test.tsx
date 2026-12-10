import { render, screen, within } from '@testing-library/react';
import React from 'react';

import {
	RechercherAccompagnement,
} from '~/client/components/features/Accompagnement/Rechercher/RechercherAccompagnement';
import { mockUseRouter } from '~/client/components/useRouter.mock';
import { mockSmallScreen } from '~/client/components/window.mock';
import { DependenciesProvider } from '~/client/context/dependenciesContainer.context';
import {
	anEtablissementAccompagnementService,
} from '~/client/services/etablissementAccompagnement/etablissementAccompagnement.fixture';
import { aLocalisationService } from '~/client/services/localisation/localisation.service.fixture';
import { ErreurMetier } from '~/server/errors/erreurMetier.types';
import {
	EtablissementAccompagnement,
	TypeEtablissement,
} from '~/server/etablissement-accompagnement/domain/etablissementAccompagnement';
import {
	anEtablissementAccompagnement,
	anEtablissementAccompagnementList,
} from '~/server/etablissement-accompagnement/domain/etablissementAccompagnement.fixture';

const queryParis = {
	codeCommune: '75056',
	codePostal: '75006',
	typeAccompagnement: TypeEtablissement.INFO_JEUNE,
	ville: 'Paris',
};

function renderRechercherAccompagnement(props: React.ComponentProps<typeof RechercherAccompagnement> = {}) {
	return render(
		<DependenciesProvider
			localisationService={aLocalisationService()}
			établissementAccompagnementService={anEtablissementAccompagnementService()}>
			<RechercherAccompagnement {...props} />
		</DependenciesProvider>,
	);
}

describe('RechercherAccompagnement', () => {
	beforeEach(() => {
		mockSmallScreen();
	});

	afterEach(() => {
		vi.clearAllMocks();
	});

	describe('quand aucune recherche n‘est lancée', () => {
		it('affiche un formulaire de recherche, sans résultat ou message d‘erreur', () => {
			mockUseRouter({});

			renderRechercherAccompagnement();

			const formulaireRechercheEtablissementAccompagnement = screen.getByRole('form');
			const resultatRechercheEtablissementAccompagnementList = screen.queryByRole('list', { name: 'Établissements d‘accompagnement' });
			const rechercheEtablissementAccompagnementNombreResultats = screen.queryByRole('heading', {
				level: 2,
				name: /établissement/,
			});
			const zeroResultsMessage = screen.queryByText('0 résultat');
			const errorMessage = screen.queryByText('Erreur - Demande incorrecte');

			expect(formulaireRechercheEtablissementAccompagnement).toBeInTheDocument();
			expect(resultatRechercheEtablissementAccompagnementList).not.toBeInTheDocument();
			expect(rechercheEtablissementAccompagnementNombreResultats).not.toBeInTheDocument();
			expect(zeroResultsMessage).not.toBeInTheDocument();
			expect(errorMessage).not.toBeInTheDocument();
		});
	});

	describe('quand on recherche un établissement d‘accompagnement', () => {
		beforeEach(() => {
			mockUseRouter({ query: queryParis });
		});

		describe('quand aucun résultat ne correspond à la recherche', () => {
			it('affiche un message aucun résultat', () => {
				renderRechercherAccompagnement({ etablissements: [] });

				expect(screen.getByText('0 résultat')).toBeInTheDocument();
			});

			it('n‘affiche pas de chargement', () => {
				renderRechercherAccompagnement({ etablissements: [] });

				expect(screen.queryByText('Chargement des résultats en cours')).not.toBeInTheDocument();
				expect(screen.queryByLabelText('...En cours de chargement')).not.toBeInTheDocument();
			});
		});

		describe('quand la recherche a échoué', () => {
			it('affiche un message d‘erreur', () => {
				renderRechercherAccompagnement({ erreurRecherche: ErreurMetier.DEMANDE_INCORRECTE });

				expect(screen.getByText('Erreur - Demande incorrecte')).toBeInTheDocument();
			});
		});

		describe('quand des établissements correspondent à la localisation et au type d‘accompagnement', () => {
			it('affiche le nombre de résultats dans une région de statut', () => {
				const etablissements: Array<EtablissementAccompagnement> = [
					anEtablissementAccompagnement({ id: '1', nom: 'Point information jeunesse - Saint-Céré' }),
					anEtablissementAccompagnement({ id: '2', nom: 'Point information jeunesse - Figeac' }),
					anEtablissementAccompagnement({ id: '3', nom: 'Point information jeunesse - Saint-Jacques' }),
				];

				renderRechercherAccompagnement({ etablissements });

				const statut = screen.getByRole('status');
				expect(statut).toHaveTextContent('3 établissements d‘accompagnement pour les structures Infos Jeunes');
			});

			it('affiche les établissements', () => {
				const etablissements: Array<EtablissementAccompagnement> = [
					anEtablissementAccompagnement({ id: '1', nom: 'Point information jeunesse - Saint-Céré' }),
					anEtablissementAccompagnement({ id: '2', nom: 'Point information jeunesse - Figeac' }),
					anEtablissementAccompagnement({ id: '3', nom: 'Point information jeunesse - Saint-Jacques' }),
				];

				renderRechercherAccompagnement({ etablissements });

				expect(screen.getByRole('heading', { level: 3, name: 'Point information jeunesse - Saint-Céré' })).toBeInTheDocument();
				expect(screen.getByRole('heading', { level: 3, name: 'Point information jeunesse - Figeac' })).toBeInTheDocument();
				expect(screen.getByRole('heading', { level: 3, name: 'Point information jeunesse - Saint-Jacques' })).toBeInTheDocument();
			});
		});

		it('affiche les informations des cards', () => {
			renderRechercherAccompagnement({ etablissements: [] });

			const partenaireList = screen.getByRole('list', { name: 'Liste des partenaires et des services' });
			const partenaireListItemList = within(partenaireList).getAllByRole('listitem');

			expect(partenaireList).toBeInTheDocument();
			expect(partenaireListItemList).toHaveLength(3);
			partenaireListItemList.forEach((partenaireListItem) => {
				expect(within(partenaireListItem).getByRole('link')).toBeInTheDocument();
			});
		});
	});

	describe('quand le type d‘accompagnement est Mission Locale', () => {
		it('affiche le bouton "Être contacté.e"', () => {
			mockUseRouter({ query: { ...queryParis, typeAccompagnement: TypeEtablissement.MISSION_LOCALE } });

			renderRechercherAccompagnement({ etablissements: anEtablissementAccompagnementList({ type: TypeEtablissement.MISSION_LOCALE }) });

			const boutonsContact = screen.getAllByRole('button', { name: 'Être contacté.e' });

			expect(boutonsContact[0]).toBeVisible();
		});
	});
});
