import {
	EtablissementAccompagnementService,
} from './etablissementAccompagnement.service';
import { createSuccess } from '~/server/errors/either';

export function anEtablissementAccompagnementService(overrides?: Partial<EtablissementAccompagnementService> ): EtablissementAccompagnementService {
	return {
		envoyerDemandeContact: async () => createSuccess(undefined),
		...overrides,
	};
}
