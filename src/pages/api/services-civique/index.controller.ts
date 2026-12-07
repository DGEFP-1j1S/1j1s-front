import Joi from 'joi';
import { NextApiRequest, NextApiResponse } from 'next';

import { withMonitoring } from '~/pages/api/middlewares/monitoring/monitoring.middleware';
import { withValidation } from '~/pages/api/middlewares/validation/validation.middleware';
import { ErrorHttpResponse } from '~/pages/api/utils/response/response.type';
import { handleResponse } from '~/pages/api/utils/response/response.util';
import {
	MissionEngagementRechercheServiceCivique,
	MissionEngagementServiceCiviqueDomaine,
	ResultatsRechercheMission,
} from '~/server/engagement/domain/engagement';
import { dependencies } from '~/server/start';

export const missionServiceCiviqueQuerySchema = Joi.object({
	codeCommune: Joi.number().optional(),
	distanceCommune: Joi.number().optional(),
	domain: Joi.string().optional().valid('culture-loisirs', 'education', 'environnement', 'humanitaire', 'sante', 'solidarite-insertion', 'sport', 'vivre-ensemble', 'autre'),
	latitudeCommune: Joi.number().optional(),
	longitudeCommune: Joi.number().optional(),
	ouvertsAuxMineurs: Joi.boolean().optional(),
	page: Joi.number().min(1).required(),
}).options({ allowUnknown: true });

export async function rechercherMissionHandler(req: NextApiRequest, res: NextApiResponse<ResultatsRechercheMission | ErrorHttpResponse>) {
	const resultatRechercherMission = await dependencies.engagementDependencies.rechercherMissionServiceCivique.handle(missionRequestMapper(req));
	return handleResponse(resultatRechercherMission, res);
}

export default withMonitoring(withValidation({ query: missionServiceCiviqueQuerySchema }, rechercherMissionHandler));

function missionRequestMapper(request: NextApiRequest): MissionEngagementRechercheServiceCivique {
	const { query } = request;

	const missionEngagementFiltre: MissionEngagementRechercheServiceCivique = {
		domaine: query.domain ? query.domain as MissionEngagementServiceCiviqueDomaine : undefined,
		ouvertAuxMineurs: query.ouvertsAuxMineurs ? true : undefined,
		page: Number(query.page),
	};

	if(query.latitudeCommune && query.longitudeCommune && query.distanceCommune) {
		missionEngagementFiltre.localisation = {
			distance: Number(query.distanceCommune),
			latitude: Number(query.latitudeCommune),
			longitude: Number(query.longitudeCommune),
		};
	}

	return missionEngagementFiltre;
}
