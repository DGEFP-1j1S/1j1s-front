// @vitest-environment node
import { testApiHandler } from 'next-test-api-route-handler';
import nock from 'nock';

import {
	rechercherFormationInitialeHandler,
} from '~/pages/api/formations-initiales/index.controller';
import { ErrorHttpResponse } from '~/pages/api/utils/response/response.type';
import {
	NOMBRE_RÉSULTATS_FORMATIONS_INITIALES_PAR_PAGE,
	ResultatRechercheFormationsInitiales,
} from '~/server/formations-initiales/domain/formationInitiale';
import {
	aFormationInitiale,
	aResultatFormationInitiale,
} from '~/server/formations-initiales/domain/formationInitiale.fixture';
import {
	aResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse,
} from '~/server/formations-initiales/infra/fallbackTabularOnisep/fallbackTabularOnisepFormationInitiale.fixture';

// vi.hoisted : les variables doivent être définies avant la construction du conteneur de dépendances à l'import
vi.hoisted(() => {
	vi.stubEnv('API_ONISEP_IS_FALLBACK_TABULAR_ACTIVE', '1');
	vi.stubEnv('API_ONISEP_FALLBACK_TABULAR_BASE_URL', 'https://tabular-api.data.gouv.fr/api');
});

describe('lorsque je veux faire une recherche de formations initiales avec le fallback tabular Onisep', () => {
	afterAll(() => {
		vi.unstubAllEnvs();
	});

	it('doit récupérer des formations initiales depuis l’API tabulaire de data.gouv.fr', async () => {
		// GIVEN
		const motCle = 'informatique';
		const apiSearchUrl = 'https://tabular-api.data.gouv.fr/api/resources/5d7b76ff-6b46-4a65-9cc6-4ff89e1dc2f7';
		const searchFormationInitialeCall = nock(apiSearchUrl)
			.get('/data/')
			.query({
				'libellé formation principal__contains': motCle,
				page: '1',
				page_size: String(NOMBRE_RÉSULTATS_FORMATIONS_INITIALES_PAR_PAGE),
			})
			.reply(200, aResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse());

		// WHEN
		await testApiHandler<ResultatRechercheFormationsInitiales | ErrorHttpResponse>({
			pagesHandler: (req, res) => rechercherFormationInitialeHandler(req, res),
			test: async ({ fetch }) => {
				const res = await fetch({ method: 'GET' });
				const json = await res.json();
				// THEN
				expect(searchFormationInitialeCall.isDone()).toBe(true);
				expect(json).toEqual(aResultatFormationInitiale({ formationsInitiales: [aFormationInitiale()] }));
			},
			url: `/formations-initiales?motCle=${motCle}&page=1`,
		});
	});
});
