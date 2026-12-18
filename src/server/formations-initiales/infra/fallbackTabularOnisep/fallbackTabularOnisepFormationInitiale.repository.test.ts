import { aStrapiService } from '~/server/cms/infra/repositories/strapi.service.fixture';
import { createFailure, createSuccess } from '~/server/errors/either';
import { ErreurMetier } from '~/server/errors/erreurMetier.types';
import { NOMBRE_RÉSULTATS_FORMATIONS_INITIALES_PAR_PAGE } from '~/server/formations-initiales/domain/formationInitiale';
import {
	aFormationInitiale,
	aFormationInitialeDetailCMS,
	aFormationInitialeDetailComplete,
	aFormationInitialeFiltre,
	aResultatFormationInitiale,
} from '~/server/formations-initiales/domain/formationInitiale.fixture';
import {
	aFallbackTabularOnisepFormationInitialeApiResponse,
	aResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse,
} from '~/server/formations-initiales/infra/fallbackTabularOnisep/fallbackTabularOnisepFormationInitiale.fixture';
import {
	FallbackTabularOnisepFormationInitialeRepository,
} from '~/server/formations-initiales/infra/fallbackTabularOnisep/fallbackTabularOnisepFormationInitiale.repository';
import { aCacheService } from '~/server/services/cache/cache.service.fixture';
import { aLogInformation, anErrorManagementService } from '~/server/services/error/errorManagement.fixture';
import { anHttpError } from '~/server/services/http/httpError.fixture';
import {
	aPublicHttpClientService,
	anAxiosResponse,
} from '~/server/services/http/publicHttpClient.service.fixture';

import { aStrapiFormationInitialeDetail } from '../strapiFormationIntialeDetail.fixture';

describe('fallback tabular onisep formation initiale repository', () => {
	describe('search', () => {
		it('lorsqu‘il y a un filtre, doit appeler l’api tabulaire de data.gouv.fr avec les bons paramètres', async () => {
			// GIVEN
			const httpClient = aPublicHttpClientService();
			const formationInitialeRepository = new FallbackTabularOnisepFormationInitialeRepository(httpClient, aCacheService(), anErrorManagementService(), aStrapiService());
			const filtre = aFormationInitialeFiltre({ motCle: 'informatique', page: 1 });

			// WHEN
			await formationInitialeRepository.search(filtre);

			// THEN
			expect(httpClient.get).toHaveBeenCalledWith(`/resources/5d7b76ff-6b46-4a65-9cc6-4ff89e1dc2f7/data/?page=1&page_size=${NOMBRE_RÉSULTATS_FORMATIONS_INITIALES_PAR_PAGE}&libell%C3%A9+formation+principal__contains=informatique`);
		});

		it('lorsqu‘il n‘y a pas de filtre et que la recherche est demandée, doit appeler l’api tabulaire de data.gouv.fr', async () => {
			// GIVEN
			const httpClient = aPublicHttpClientService();
			const formationInitialeRepository = new FallbackTabularOnisepFormationInitialeRepository(httpClient, aCacheService(), anErrorManagementService(), aStrapiService());
			const filtre = aFormationInitialeFiltre({ motCle: undefined });

			// WHEN
			await formationInitialeRepository.search(filtre);

			// THEN
			expect(httpClient.get).toHaveBeenCalledWith(`/resources/5d7b76ff-6b46-4a65-9cc6-4ff89e1dc2f7/data/?page=1&page_size=${NOMBRE_RÉSULTATS_FORMATIONS_INITIALES_PAR_PAGE}`);
		});

		it('gère la pagination', async () => {
			// GIVEN
			const httpClient = aPublicHttpClientService();
			const formationInitialeRepository = new FallbackTabularOnisepFormationInitialeRepository(httpClient, aCacheService(), anErrorManagementService(), aStrapiService());
			const filtre = aFormationInitialeFiltre({ motCle: undefined, page: 3 });

			// WHEN
			await formationInitialeRepository.search(filtre);

			// THEN
			expect(httpClient.get).toHaveBeenCalledWith(`/resources/5d7b76ff-6b46-4a65-9cc6-4ff89e1dc2f7/data/?page=3&page_size=${NOMBRE_RÉSULTATS_FORMATIONS_INITIALES_PAR_PAGE}`);
		});

		it('doit retourner les formations initiales', async () => {
			// GIVEN
			const httpClient = aPublicHttpClientService();
			const formationInitialeRepository = new FallbackTabularOnisepFormationInitialeRepository(httpClient, aCacheService(), anErrorManagementService(), aStrapiService());
			const responseFromApi = anAxiosResponse(aResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse());
			const formationsInitiales = [aFormationInitiale()];
			const expectedFormationsInitiales = createSuccess(aResultatFormationInitiale({ formationsInitiales: formationsInitiales }));
			const filtre = aFormationInitialeFiltre();
			vi.spyOn(httpClient, 'get').mockResolvedValueOnce(responseFromApi);

			// WHEN
			const resultRecherche = await formationInitialeRepository.search(filtre);

			// THEN
			expect(resultRecherche).toStrictEqual(expectedFormationsInitiales);
		});

		describe('en cas d’erreur', () => {
			it('doit logguer les informations de l’erreur', async () => {
				// GIVEN
				const httpClient = aPublicHttpClientService();
				const errorManagementService = anErrorManagementService();
				const formationInitialeRepository = new FallbackTabularOnisepFormationInitialeRepository(httpClient, aCacheService(), errorManagementService, aStrapiService());
				const httpError = anHttpError(500);
				const filtre = aFormationInitialeFiltre();
				vi.spyOn(httpClient, 'get').mockRejectedValueOnce(httpError);

				// WHEN
				await formationInitialeRepository.search(filtre);

				// THEN
				expect(errorManagementService.handleFailureError).toHaveBeenCalledWith(httpError, aLogInformation({
					apiSource: '[API Tabulaire data.gouv.fr - Onisep]',
					contexte: 'recherche de formation initiale',
					message: 'impossible d’effectuer une recherche de formation initiale',
				}));
			});

			it('doit retourner une erreur métier correspondante', async () => {
				// GIVEN
				const httpClient = aPublicHttpClientService();
				const errorManagementService = anErrorManagementService();
				const formationInitialeRepository = new FallbackTabularOnisepFormationInitialeRepository(httpClient, aCacheService(), errorManagementService, aStrapiService());
				const httpError = anHttpError(500);
				const expectedErrorFromErromManagement = createFailure(ErreurMetier.SERVICE_INDISPONIBLE);
				const filtre = aFormationInitialeFiltre();
				vi.spyOn(httpClient, 'get').mockRejectedValueOnce(httpError);
				vi.spyOn(errorManagementService, 'handleFailureError').mockReturnValueOnce(expectedErrorFromErromManagement);

				// WHEN
				const businessError = await formationInitialeRepository.search(filtre);

				// THEN
				expect(businessError).toStrictEqual(expectedErrorFromErromManagement);
			});
		});
	});

	describe('cache', () => {
		const RESSOURCE_URL = '/resources/5d7b76ff-6b46-4a65-9cc6-4ff89e1dc2f7/data/';

		it('lorsque la recherche est en cache, ne doit pas appeler l’api tabulaire de data.gouv.fr', async () => {
			// GIVEN
			const httpClient = aPublicHttpClientService();
			const cacheService = aCacheService();
			vi.spyOn(cacheService, 'get').mockResolvedValueOnce(aResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse());
			const formationInitialeRepository = new FallbackTabularOnisepFormationInitialeRepository(httpClient, cacheService, anErrorManagementService(), aStrapiService());
			const filtre = aFormationInitialeFiltre({ motCle: 'informatique', page: 2 });

			// WHEN
			const resultRecherche = await formationInitialeRepository.search(filtre);

			// THEN
			expect(cacheService.get).toHaveBeenCalledWith('FALLBACK_TABULAR_ONISEP_FORMATION_INITIALE:recherche:2:informatique');
			expect(httpClient.get).not.toHaveBeenCalled();
			expect(resultRecherche).toStrictEqual(createSuccess(aResultatFormationInitiale({ formationsInitiales: [aFormationInitiale()] })));
		});

		it('lorsque la recherche n’est pas en cache, doit mettre la réponse de l’api en cache pour 24 heures', async () => {
			// GIVEN
			const httpClient = aPublicHttpClientService();
			const apiResponse = aResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse();
			vi.spyOn(httpClient, 'get').mockResolvedValueOnce(anAxiosResponse(apiResponse));
			const cacheService = aCacheService();
			vi.spyOn(cacheService, 'get').mockResolvedValueOnce(null);
			const formationInitialeRepository = new FallbackTabularOnisepFormationInitialeRepository(httpClient, cacheService, anErrorManagementService(), aStrapiService());
			const filtre = aFormationInitialeFiltre({ motCle: 'informatique', page: 2 });

			// WHEN
			await formationInitialeRepository.search(filtre);

			// THEN
			expect(cacheService.set).toHaveBeenCalledWith('FALLBACK_TABULAR_ONISEP_FORMATION_INITIALE:recherche:2:informatique', apiResponse, 24);
		});

		it('normalise le mot-clé pour la clé de cache et l’appel à l’api', async () => {
			// GIVEN
			const httpClient = aPublicHttpClientService();
			const cacheService = aCacheService();
			const formationInitialeRepository = new FallbackTabularOnisepFormationInitialeRepository(httpClient, cacheService, anErrorManagementService(), aStrapiService());
			const filtre = aFormationInitialeFiltre({ motCle: '  Informatique ', page: 1 });

			// WHEN
			await formationInitialeRepository.search(filtre);

			// THEN
			expect(cacheService.get).toHaveBeenCalledWith('FALLBACK_TABULAR_ONISEP_FORMATION_INITIALE:recherche:1:informatique');
			expect(httpClient.get).toHaveBeenCalledWith(`${RESSOURCE_URL}?page=1&page_size=${NOMBRE_RÉSULTATS_FORMATIONS_INITIALES_PAR_PAGE}&libell%C3%A9+formation+principal__contains=informatique`);
		});

		it('lorsque le cache est indisponible, doit quand même appeler l’api tabulaire de data.gouv.fr', async () => {
			// GIVEN
			const httpClient = aPublicHttpClientService();
			vi.spyOn(httpClient, 'get').mockResolvedValueOnce(anAxiosResponse(aResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse()));
			const cacheService = aCacheService();
			vi.spyOn(cacheService, 'get').mockRejectedValueOnce(undefined);
			const formationInitialeRepository = new FallbackTabularOnisepFormationInitialeRepository(httpClient, cacheService, anErrorManagementService(), aStrapiService());

			// WHEN
			const resultRecherche = await formationInitialeRepository.search(aFormationInitialeFiltre());

			// THEN
			expect(httpClient.get).toHaveBeenCalledTimes(1);
			expect(resultRecherche).toStrictEqual(createSuccess(aResultatFormationInitiale({ formationsInitiales: [aFormationInitiale()] })));
		});

		it('lorsque l’api est en erreur, ne doit rien mettre en cache', async () => {
			// GIVEN
			const httpClient = aPublicHttpClientService();
			vi.spyOn(httpClient, 'get').mockRejectedValueOnce(anHttpError(500));
			const cacheService = aCacheService();
			const formationInitialeRepository = new FallbackTabularOnisepFormationInitialeRepository(httpClient, cacheService, anErrorManagementService(), aStrapiService());

			// WHEN
			await formationInitialeRepository.search(aFormationInitialeFiltre());

			// THEN
			expect(cacheService.set).not.toHaveBeenCalled();
		});

		it('lorsque le détail est en cache, ne doit pas appeler l’api tabulaire de data.gouv.fr', async () => {
			// GIVEN
			const httpClient = aPublicHttpClientService();
			const cacheService = aCacheService();
			vi.spyOn(cacheService, 'get').mockResolvedValueOnce(aResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse());
			const strapiService = aStrapiService();
			vi.spyOn(strapiService, 'getFirstFromCollectionType').mockResolvedValueOnce(createFailure(ErreurMetier.CONTENU_INDISPONIBLE));
			const formationInitialeRepository = new FallbackTabularOnisepFormationInitialeRepository(httpClient, cacheService, anErrorManagementService(), strapiService);

			// WHEN
			await formationInitialeRepository.getFormationInitialeDetail('FOR.1234');

			// THEN
			expect(cacheService.get).toHaveBeenCalledWith('FALLBACK_TABULAR_ONISEP_FORMATION_INITIALE:detail:FOR.1234');
			expect(httpClient.get).not.toHaveBeenCalled();
		});
	});

	describe('getFormationInitialeDetail', () => {
		it('appelle l’api tabulaire de data.gouv.fr avec l‘identifiant', async () => {
			// GIVEN
			const httpClient = aPublicHttpClientService();
			const formationInitialeRepository = new FallbackTabularOnisepFormationInitialeRepository(httpClient, aCacheService(), anErrorManagementService(), aStrapiService());
			const identifiant = 'FOR.1234';

			// WHEN
			await formationInitialeRepository.getFormationInitialeDetail(identifiant);

			// THEN
			expect(httpClient.get).toHaveBeenCalledWith(`/resources/5d7b76ff-6b46-4a65-9cc6-4ff89e1dc2f7/data/?URL+et+ID+Onisep__exact=https%3A%2F%2Fwww.onisep.fr%2Fhttp%2Fredirection%2Fformation%2Fslug%2F${identifiant}`);
		});

		describe('succès lors de l‘apel à l‘Onisep', () => {
			it('appelle Strapi pour récupérer les informations supplémentaires sur la formation initiale', async () => {
				const httpClient = aPublicHttpClientService();
				const resultFormationInitiale = aResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse();
				vi.spyOn(httpClient, 'get').mockResolvedValueOnce(anAxiosResponse(resultFormationInitiale));
				const strapiService = aStrapiService();
				vi.spyOn(strapiService, 'getFirstFromCollectionType').mockResolvedValueOnce(createSuccess(aStrapiFormationInitialeDetail()));
				const formationInitialeRepository = new FallbackTabularOnisepFormationInitialeRepository(httpClient, aCacheService(), anErrorManagementService(), strapiService);

				const identifiant = 'FOR.1234';
				await formationInitialeRepository.getFormationInitialeDetail(identifiant);

				const formationInitialeDetailResourceName = 'formation-initiale-details';
				const strapiQuery = 'filters[identifiant][$eq]=FOR.1234';
				expect(strapiService.getFirstFromCollectionType).toHaveBeenCalledTimes(1);
				expect(strapiService.getFirstFromCollectionType).toHaveBeenCalledWith(formationInitialeDetailResourceName, strapiQuery);
			});

			it('succès lors de la récupération des informations supplémentaires dans Strapi, renvoie la concaténation des deux résultats', async () => {
				const httpClient = aPublicHttpClientService();
				const resultFormationInitiale = aResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse({
					data: [aFallbackTabularOnisepFormationInitialeApiResponse({
						'URL et ID Onisep': 'http://www.onisep.fr/http/redirection/formation/slug/FOR.1234',
						'code NSF': '110',
						'durée': '1 an',
						'libellé formation principal': 'Classe préparatoire Technologie et sciences industrielles (TSI), 2e année',
						'libellé type formation': 'classe préparatoire scientifique et technologique',
						'niveau de certification': 3,
						'niveau de sortie indicatif': 'Bac + 2',
						'sigle type formation': 'CPGE',
					})],
				});
				vi.spyOn(httpClient, 'get').mockResolvedValueOnce(anAxiosResponse(resultFormationInitiale));
				const strapiService = aStrapiService();
				const resultFromStrapi = aStrapiFormationInitialeDetail({
					attendusParcoursup: 'L‘option managament d‘unité de production culinaire vise à maîtriser des techniques culinaires propres aux différents types de restauration',
					conditionsAcces: 'Le diplomé peut débuter comme chef de partie, second de cuisine, avant d‘accéder à des postes d‘encadrement ou de direction.',
					description: 'Je suis une description de formation initiale',
					poursuiteEtudes: 'Le BTS est un diplôme conçu pour une insertion professionnelle',
					updatedAt: '2023-05-15T09:37:44.283Z',
				});
				vi.spyOn(strapiService, 'getFirstFromCollectionType').mockResolvedValueOnce(createSuccess(resultFromStrapi));
				const formationInitialeRepository = new FallbackTabularOnisepFormationInitialeRepository(httpClient, aCacheService(), anErrorManagementService(), strapiService);

				const identifiant = 'FOR.1234';
				const result = await formationInitialeRepository.getFormationInitialeDetail(identifiant);

				expect(result).toStrictEqual(createSuccess(aFormationInitialeDetailComplete({
					...aFormationInitialeDetailCMS({
						attendusParcoursup: 'L‘option managament d‘unité de production culinaire vise à maîtriser des techniques culinaires propres aux différents types de restauration',
						conditionsAcces: 'Le diplomé peut débuter comme chef de partie, second de cuisine, avant d‘accéder à des postes d‘encadrement ou de direction.',
						dateDeMiseAJour: new Date('2023-05-15T09:37:44.283Z'),
						description: 'Je suis une description de formation initiale',
						poursuiteEtudes: 'Le BTS est un diplôme conçu pour une insertion professionnelle',
					}),
					...aFormationInitiale({
						identifiant: 'FOR.1234',
						libelle: 'Classe préparatoire Technologie et sciences industrielles (TSI), 2e année',
						url_formation: 'http://www.onisep.fr/http/redirection/formation/slug/FOR.1234',
					}),
				})));
			});

			it('erreur lors de la récupération des informations supplémentaires dans Strapi, renvoie le résultat de l‘onisep uniquement', async () => {
				const httpClient = aPublicHttpClientService();
				const resultFormationInitiale = aResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse({
					data: [aFallbackTabularOnisepFormationInitialeApiResponse({
						'URL et ID Onisep': 'http://www.onisep.fr/http/redirection/formation/slug/FOR.1234',
						'code NSF': '110',
						'durée': '1 an',
						'libellé formation principal': 'Classe préparatoire Technologie et sciences industrielles (TSI), 2e année',
						'libellé type formation': 'classe préparatoire scientifique et technologique',
						'niveau de certification': 3,
						'niveau de sortie indicatif': 'Bac + 2',
						'sigle type formation': 'CPGE',
					})],
				});
				vi.spyOn(httpClient, 'get').mockResolvedValueOnce(anAxiosResponse(resultFormationInitiale));
				const strapiService = aStrapiService();
				vi.spyOn(strapiService, 'getFirstFromCollectionType').mockResolvedValue(createFailure(ErreurMetier.SERVICE_INDISPONIBLE));
				const formationInitialeRepository = new FallbackTabularOnisepFormationInitialeRepository(httpClient, aCacheService(), anErrorManagementService(), strapiService);

				const identifiant = 'FOR.1234';
				const result = await formationInitialeRepository.getFormationInitialeDetail(identifiant);

				expect(result).toEqual(createSuccess(aFormationInitialeDetailComplete({
					...aFormationInitialeDetailCMS({
						attendusParcoursup: undefined,
						conditionsAcces: undefined,
						dateDeMiseAJour: undefined,
						description: undefined,
						poursuiteEtudes: undefined,
					}),
					...aFormationInitiale({
						identifiant: 'FOR.1234',
						libelle: 'Classe préparatoire Technologie et sciences industrielles (TSI), 2e année',
						url_formation: 'http://www.onisep.fr/http/redirection/formation/slug/FOR.1234',
					}),
				})));
			});
		});

		describe('erreur lors de l‘apel à l‘Onisep', () => {
			it('doit logguer les informations de l’erreur', async () => {
				// GIVEN
				const httpClient = aPublicHttpClientService();
				const errorManagementService = anErrorManagementService();
				const formationInitialeRepository = new FallbackTabularOnisepFormationInitialeRepository(httpClient, aCacheService(), errorManagementService, aStrapiService());
				const httpError = anHttpError(500);
				vi.spyOn(httpClient, 'get').mockRejectedValueOnce(httpError);
				const identifiant = 'FOR.1234';

				// WHEN
				await formationInitialeRepository.getFormationInitialeDetail(identifiant);

				// THEN
				expect(errorManagementService.handleFailureError).toHaveBeenCalledWith(httpError, aLogInformation({
					apiSource: '[API Tabulaire data.gouv.fr - Onisep]',
					contexte: 'détail d‘une formation initiale',
					message: 'impossible de récupérer le détail d‘une formation initiale',
				}));
			});

			it('doit retourner une erreur métier correspondante', async () => {
				// GIVEN
				const httpClient = aPublicHttpClientService();
				const errorManagementService = anErrorManagementService();
				const formationInitialeRepository = new FallbackTabularOnisepFormationInitialeRepository(httpClient, aCacheService(), errorManagementService, aStrapiService());
				const httpError = anHttpError(500);
				const expectedErrorFromErromManagement = createFailure(ErreurMetier.SERVICE_INDISPONIBLE);
				vi.spyOn(httpClient, 'get').mockRejectedValueOnce(httpError);
				vi.spyOn(errorManagementService, 'handleFailureError').mockReturnValueOnce(expectedErrorFromErromManagement);
				const identifiant = 'FOR.1234';

				// WHEN
				const businessError = await formationInitialeRepository.getFormationInitialeDetail(identifiant);

				// THEN
				expect(businessError).toStrictEqual(expectedErrorFromErromManagement);
			});
		});
	});
});
