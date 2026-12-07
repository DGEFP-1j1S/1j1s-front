import {
	MissionEngagementRechercheBenevolat,
	ResultatsRechercheMission,
} from '~/server/engagement/domain/engagement';
import { EngagementRepository } from '~/server/engagement/domain/engagement.repository';
import { Either } from '~/server/errors/either';

export class RechercherMissionBenevolatUseCase {
	constructor(private engagementRepository: EngagementRepository) {
	}

	async handle(rechercheBenevolat: MissionEngagementRechercheBenevolat): Promise<Either<ResultatsRechercheMission>> {
		return this.engagementRepository.searchMissionBenevolat(rechercheBenevolat);
	}
}
