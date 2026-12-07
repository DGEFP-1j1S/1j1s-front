import {
	Mission,
	MissionEngagementRechercheBenevolat,
	MissionEngagementRechercheServiceCivique,
	MissionId,
	ResultatsRechercheMission,
} from '~/server/engagement/domain/engagement';
import { EngagementRepository } from '~/server/engagement/domain/engagement.repository';
import { buildParametresRechercheApiEngagement } from '~/server/engagement/infra/repositories/apiEngagement.builder';
import { mapMission, mapResultatsRechercheMission } from '~/server/engagement/infra/repositories/apiEngagement.mapper';
import {
	ResultatsMissionEngagementResponse,
	ResultatsRechercheMissionEngagementResponse,
} from '~/server/engagement/infra/repositories/apiEngagement.response';
import { createFailure, createSuccess, Either } from '~/server/errors/either';
import { ErreurMetier } from '~/server/errors/erreurMetier.types';
import { ErrorManagementService } from '~/server/services/error/errorManagement.service';
import { PublicHttpClientService } from '~/server/services/http/publicHttpClient.service';

const JE_VEUX_AIDER_PUBLISHER_ID = '5f5931496c7ea514150a818f';
const SERVICE_CIVIQUE_PUBLISHER_ID = '5f99dbe75eb1ad767733b206';

// L'API Engagement identifie ses missions par un ObjectId MongoDB (24 caracteres hexadecimaux)
// ou, depuis sa migration, par un UUID. Tout id d'un autre format ne peut correspondre a aucune
// mission : on court-circuite pour ne pas polluer l'API partenaire avec des requetes vouees au 404.
const FORMAT_ID_MISSION_ENGAGEMENT = /^([a-f\d]{24}|[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12})$/i;

export class ApiEngagementRepository implements EngagementRepository {
	constructor(private readonly httpClientService: PublicHttpClientService, private readonly errorManagementService: ErrorManagementService) {}

	async getMissionEngagement(id: MissionId): Promise<Either<Mission>> {
		if (!FORMAT_ID_MISSION_ENGAGEMENT.test(id)) {
			return createFailure(ErreurMetier.CONTENU_INDISPONIBLE);
		}
		try {
			const response = await this.httpClientService.get<ResultatsMissionEngagementResponse>(
				`mission/${id}`,
			);
			return createSuccess(mapMission(response.data));
		} catch (e) {
			return this.errorManagementService.handleFailureError(e, {
				apiSource: 'API Engagement',
				contexte: 'get détail mission d’engagement',
				message: 'impossible de récupérer le détail d’une mission',
			});
		}
	}

	private async searchMissionEngagement(query: string) {
		try {
			const response = await this.httpClientService.get<ResultatsRechercheMissionEngagementResponse>(
				`mission/search?${query}`,
			);
			return createSuccess(mapResultatsRechercheMission(response.data));
		} catch (e) {
			return this.errorManagementService.handleFailureError(e, {
				apiSource: 'API Engagement',
				contexte: 'search mission d’engagement',
				message: 'impossible d’effectuer une recherche de mission d’engagement',
			});
		}
	}

	async searchMissionServiceCivique(missionEngagementFiltre: MissionEngagementRechercheServiceCivique): Promise<Either<ResultatsRechercheMission>> {
		const parametresRecherche = buildParametresRechercheApiEngagement(missionEngagementFiltre, SERVICE_CIVIQUE_PUBLISHER_ID);
		return this.searchMissionEngagement(parametresRecherche);
	}

	async searchMissionBenevolat(missionEngagementFiltre: MissionEngagementRechercheBenevolat): Promise<Either<ResultatsRechercheMission>> {
		const parametresRecherche = buildParametresRechercheApiEngagement(missionEngagementFiltre, JE_VEUX_AIDER_PUBLISHER_ID);
		return this.searchMissionEngagement(parametresRecherche);
	}
}
