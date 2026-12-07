import {
	Mission,
	MissionEngagementRechercheBenevolat,
	MissionEngagementRechercheServiceCivique,
	MissionId,
	ResultatsRechercheMission,
} from '~/server/engagement/domain/engagement';
import { Either } from '~/server/errors/either';

export interface EngagementRepository {
  getMissionEngagement(id: MissionId): Promise<Either<Mission>>
  searchMissionBenevolat(missionServiceCiviqueFiltre: MissionEngagementRechercheBenevolat): Promise<Either<ResultatsRechercheMission>>
  searchMissionServiceCivique(missionServiceCiviqueFiltre: MissionEngagementRechercheServiceCivique): Promise<Either<ResultatsRechercheMission>>
}
