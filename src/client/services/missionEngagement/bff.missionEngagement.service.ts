import { stringify } from 'querystring';

import { MissionEngagementQueryParams } from '~/client/hooks/useMissionEngagementQuery';
import { HttpClientService } from '~/client/services/httpClient.service';
import { MissionEngagementService } from '~/client/services/missionEngagement/missionEngagement.service';
import { ResultatsRechercheMission } from '~/server/engagement/domain/engagement';
import { Either } from '~/server/errors/either';
import { removeUndefinedKeys } from '~/server/removeUndefinedKeys.utils';

export class BffMissionEngagementService implements MissionEngagementService {
	constructor(private httpClientService: HttpClientService) {
	}

	async rechercherMission(query: MissionEngagementQueryParams, category: string): Promise<Either<ResultatsRechercheMission>> {
		const sanitizedQuery = removeUndefinedKeys(query);

		const queryString = stringify(sanitizedQuery);
		return this.httpClientService.get<ResultatsRechercheMission>(`${category === 'service-civique' ? 'services-civique' : 'benevolats'}?${queryString}`);
	}
}
