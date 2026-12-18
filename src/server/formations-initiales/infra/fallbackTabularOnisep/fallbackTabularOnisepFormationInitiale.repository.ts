import { CmsService } from '~/server/cms/domain/cmsService';
import { createSuccess, Either, isFailure } from '~/server/errors/either';
import {
	FormationInitiale,
	FormationInitialeDetailAvecInformationsComplementaires,
	FormationInitialeFiltre,
	NOMBRE_RÉSULTATS_FORMATIONS_INITIALES_PAR_PAGE,
	ResultatRechercheFormationsInitiales,
} from '~/server/formations-initiales/domain/formationInitiale';
import { FormationInitialeRepository } from '~/server/formations-initiales/domain/formationInitiale.repository';
import {
	ResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse,
} from '~/server/formations-initiales/infra/fallbackTabularOnisep/fallbackTabularOnisepFormationInitiale';
import {
	mapFormationInitialeDetailFromFallbackTabularOnisep,
	mapRechercheFormationInitialeFromFallbackTabularOnisep,
} from '~/server/formations-initiales/infra/fallbackTabularOnisep/fallbackTabularOnisepFormationInitiale.mapper';
import { mapFormationInitialeDetailFromStrapi } from '~/server/formations-initiales/infra/formationInitiale.mapper';
import { RESSOURCE_FORMATION_INITIALE } from '~/server/formations-initiales/infra/onisepFormationInitiale.repository';
import { StrapiFormationInitialeDetail } from '~/server/formations-initiales/infra/strapiFormationInitialeDetail';
import { CacheService } from '~/server/services/cache/cache.service';
import { ErrorManagementService } from '~/server/services/error/errorManagement.service';
import { PublicHttpClientService } from '~/server/services/http/publicHttpClient.service';

// Solution de repli tant que nous n'avons pas d'identifiants pour l'API Onisep (data.onisep.fr/api/v1) :
// interroge, via l'API tabulaire de data.gouv.fr, la ressource CSV du jeu de données Onisep « Idéo-Formations initiales en France »
// Le jeu de données n'est mis à jour qu'une fois par mois environ
const ONISEP_FORMATIONS_INITIALES_RESOURCE_ID = '5d7b76ff-6b46-4a65-9cc6-4ff89e1dc2f7';
const ONISEP_URL_FORMATION = 'https://www.onisep.fr/http/redirection/formation/slug/';
const CACHE_KEY_PREFIX = 'FALLBACK_TABULAR_ONISEP_FORMATION_INITIALE';
const NOMBRE_HEURES_EXPIRATION_CACHE = 24;

export class FallbackTabularOnisepFormationInitialeRepository implements FormationInitialeRepository {
	constructor(private readonly httpClient: PublicHttpClientService, private readonly cacheService: CacheService, private readonly errorManagementService: ErrorManagementService, private readonly strapiService: CmsService) {
	}

	private async getFromCacheOrApi(cacheKey: string, apiQueryParams: URLSearchParams): Promise<ResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse> {
		try {
			const responseInCache = await this.cacheService.get<ResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse>(cacheKey);
			if (responseInCache) {
				return responseInCache;
			}
		} catch {
			// une indisponibilité du cache (déjà logguée par le service de cache) ne doit pas empêcher d'interroger l'API
		}
		const apiResponse = await this.httpClient.get<ResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse>(`/resources/${ONISEP_FORMATIONS_INITIALES_RESOURCE_ID}/data/?${apiQueryParams}`);
		this.cacheService.set(cacheKey, apiResponse.data, NOMBRE_HEURES_EXPIRATION_CACHE);
		return apiResponse.data;
	}

	async search(filtre: FormationInitialeFiltre): Promise<Either<ResultatRechercheFormationsInitiales>> {
		try {
			const motCle = filtre.motCle?.trim().toLowerCase() ?? '';
			const apiQueryParams = this.createApiQueryParams(filtre.page, motCle);
			const apiResponse = await this.getFromCacheOrApi(`${CACHE_KEY_PREFIX}:recherche:${filtre.page}:${motCle}`, apiQueryParams);
			const formationsInitialesMapped = mapRechercheFormationInitialeFromFallbackTabularOnisep(apiResponse);
			return createSuccess(formationsInitialesMapped);
		} catch (error) {
			return this.errorManagementService.handleFailureError(error, {
				apiSource: '[API Tabulaire data.gouv.fr - Onisep]',
				contexte: 'recherche de formation initiale',
				message: 'impossible d’effectuer une recherche de formation initiale',
			});
		}
	}

	private createApiQueryParams(page: number, motCle: string) {
		const queryParams = new URLSearchParams({
			page: String(page),
			page_size: String(NOMBRE_RÉSULTATS_FORMATIONS_INITIALES_PAR_PAGE),
		});
		if (motCle) {
			queryParams.append('libellé formation principal__contains', motCle);
		}
		return queryParams;
	}

	async getFormationInitialeDetail(id: string): Promise<Either<FormationInitialeDetailAvecInformationsComplementaires>> {
		const formationInitialeFromOnisep = await this.getFormationInitialeDetailFromOnisep(id);
		if (isFailure(formationInitialeFromOnisep)) return formationInitialeFromOnisep;

		const query = `filters[identifiant][$eq]=${id}`;
		const additionalInformationFormationInitialFromStrapi = await this.strapiService.getFirstFromCollectionType<StrapiFormationInitialeDetail>(RESSOURCE_FORMATION_INITIALE, query);
		if (isFailure(additionalInformationFormationInitialFromStrapi)) {
			return formationInitialeFromOnisep;
		}

		return createSuccess({ ...formationInitialeFromOnisep.result, ...mapFormationInitialeDetailFromStrapi(additionalInformationFormationInitialFromStrapi.result) });
	}

	private async getFormationInitialeDetailFromOnisep(id: string): Promise<Either<FormationInitiale>> {
		try {
			const apiQueryParams = new URLSearchParams({ 'URL et ID Onisep__exact': `${ONISEP_URL_FORMATION}${id}` });
			const apiResponse = await this.getFromCacheOrApi(`${CACHE_KEY_PREFIX}:detail:${id}`, apiQueryParams);
			const formationInitialeApiResponse = apiResponse.data[0];
			const formationsInitiales = mapFormationInitialeDetailFromFallbackTabularOnisep(formationInitialeApiResponse);
			return createSuccess(formationsInitiales);
		} catch (error) {
			return this.errorManagementService.handleFailureError(error, {
				apiSource: '[API Tabulaire data.gouv.fr - Onisep]',
				contexte: 'détail d‘une formation initiale',
				message: 'impossible de récupérer le détail d‘une formation initiale',
			});
		}
	}
}
