import { aResultatFormationInitiale } from '~/client/services/formationInitiale/formationInitiale.service.fixture';
import { aFormationInitiale } from '~/server/formations-initiales/domain/formationInitiale.fixture';
import {
	aFallbackTabularOnisepFormationInitialeApiResponse,
	aResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse,
} from '~/server/formations-initiales/infra/fallbackTabularOnisep/fallbackTabularOnisepFormationInitiale.fixture';
import {
	mapFormationInitialeDetailFromFallbackTabularOnisep,
	mapRechercheFormationInitialeFromFallbackTabularOnisep,
} from '~/server/formations-initiales/infra/fallbackTabularOnisep/fallbackTabularOnisepFormationInitiale.mapper';

describe('mapRechercheFormationInitialeFromFallbackTabularOnisep', () => {
	it('l‘identifiant ne peut pas être récupéré', () => {
		const formationsInitialesMapped = mapRechercheFormationInitialeFromFallbackTabularOnisep(aResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse({
			data: [aFallbackTabularOnisepFormationInitialeApiResponse({
				'URL et ID Onisep': 'http://www.onisep.fr/http/redirection/formation/pasUnSlug/FOR.3311',
			})],
		}));

		expect(formationsInitialesMapped.formationsInitiales[0].identifiant).toEqual(undefined);
	});

	it('l‘identifiant est récupéré', () => {
		const formationsInitialesMapped = mapRechercheFormationInitialeFromFallbackTabularOnisep(aResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse({
			data: [aFallbackTabularOnisepFormationInitialeApiResponse({
				'URL et ID Onisep': 'http://www.onisep.fr/http/redirection/formation/slug/FOR.3311',
			})],
		}));

		expect(formationsInitialesMapped.formationsInitiales[0].identifiant).toEqual('FOR.3311');
	});

	it('map les formations initiales', () => {
		const apiResponse = aResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse({
			data: [aFallbackTabularOnisepFormationInitialeApiResponse({
				'durée': '1 an',
				'libellé formation principal': 'Classe préparatoire Technologie et sciences industrielles (TSI), 2e année',
				'niveau de certification': 3,
				'niveau de sortie indicatif': 'Bac + 2',
				'URL et ID Onisep': 'http://www.onisep.fr/http/redirection/formation/slug/FOR.1234',
			})],
			meta: { page: 1, page_size: 5, total: 150 },
		});

		const formationInitialeAttendue = aResultatFormationInitiale({
			formationsInitiales: [
				aFormationInitiale({
					duree: '1 an',
					identifiant: 'FOR.1234',
					isCertifiante: true,
					libelle: 'Classe préparatoire Technologie et sciences industrielles (TSI), 2e année',
					niveauDeSortie: 'Bac + 2',
					url_formation: 'http://www.onisep.fr/http/redirection/formation/slug/FOR.1234',
				}),
			],
			nombreDeResultat: 150,
		});

		expect(mapRechercheFormationInitialeFromFallbackTabularOnisep(apiResponse)).toEqual(formationInitialeAttendue);
	});

	describe('formation certifiante', () => {
		it('lorsque le niveau de certification est 0, la formation n‘est pas certifiante', () => {
			const formationInitialeApiResponse = aFallbackTabularOnisepFormationInitialeApiResponse({ 'niveau de certification': 0 });
			const apiResponse = aResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse({ data: [formationInitialeApiResponse] });
			const formationInitialeMapped = mapRechercheFormationInitialeFromFallbackTabularOnisep(apiResponse);
			expect(formationInitialeMapped.formationsInitiales[0].isCertifiante).toBe(false);
		});

		it('lorsque le niveau de certification n‘est pas renseigné, la formation n‘est pas certifiante', () => {
			const formationInitialeApiResponse = aFallbackTabularOnisepFormationInitialeApiResponse({ 'niveau de certification': null });
			const apiResponse = aResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse({ data: [formationInitialeApiResponse] });
			const formationInitialeMapped = mapRechercheFormationInitialeFromFallbackTabularOnisep(apiResponse);
			expect(formationInitialeMapped.formationsInitiales[0].isCertifiante).toBe(false);
		});

		it('lorsque le niveau de certification est fourni, la formation est certifiante', () => {
			const formationInitialeApiResponse = aFallbackTabularOnisepFormationInitialeApiResponse({ 'niveau de certification': 3 });
			const formationInitialeListApiResponse = aResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse({ data: [formationInitialeApiResponse] });
			const formationInitialeMapped = mapRechercheFormationInitialeFromFallbackTabularOnisep(formationInitialeListApiResponse);
			expect(formationInitialeMapped.formationsInitiales[0].isCertifiante).toBe(true);
		});
	});
});

describe('mapFormationInitialeDetailFromFallbackTabularOnisep', () => {
	it('map une formation initiale pour afficher le détail', () => {
		const formationInitialeResultExpected = aFormationInitiale({
			identifiant: 'FOR.1234',
			isCertifiante: true,
			libelle: 'Classe préparatoire Technologie et sciences industrielles (TSI), 2e année',
			niveauDeSortie: 'Bac + 2',
			url_formation: 'http://www.onisep.fr/http/redirection/formation/slug/FOR.1234',
		});

		const formationInitialeMapped = mapFormationInitialeDetailFromFallbackTabularOnisep(aFallbackTabularOnisepFormationInitialeApiResponse({
			'durée': '1 an',
			'libellé formation principal': 'Classe préparatoire Technologie et sciences industrielles (TSI), 2e année',
			'niveau de certification': 3,
			'niveau de sortie indicatif': 'Bac + 2',
			'URL et ID Onisep': 'http://www.onisep.fr/http/redirection/formation/slug/FOR.1234',
		}));

		expect(formationInitialeMapped).toEqual(formationInitialeResultExpected);
	});
});
