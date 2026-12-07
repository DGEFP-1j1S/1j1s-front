import { MissionEngagementRechercheServiceCivique, ResultatsRechercheMission } from '~/server/engagement/domain/engagement';
import { EngagementRepository } from '~/server/engagement/domain/engagement.repository';
import { Either } from '~/server/errors/either';

export class RechercherMissionServiceCiviqueUseCase {
	constructor(private engagementRepository: EngagementRepository) {
	}

	async handle(rechercheServiceCivique: MissionEngagementRechercheServiceCivique): Promise<Either<ResultatsRechercheMission>> {
		return this.engagementRepository.searchMissionServiceCivique(rechercheServiceCivique);
	}
}
