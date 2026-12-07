import { MissionEngagementQueryParams } from '~/client/hooks/useMissionEngagementQuery';
import { ResultatsRechercheMission } from '~/server/engagement/domain/engagement';
import { Either } from '~/server/errors/either';

export interface MissionEngagementService {
	rechercherMission(query: MissionEngagementQueryParams, category: string): Promise<Either<ResultatsRechercheMission>>
}
