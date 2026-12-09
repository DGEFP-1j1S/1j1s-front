import {
	EtablissementAccompagnementService,
} from '~/client/services/etablissementAccompagnement/etablissementAccompagnement.service';
import { HttpClientService } from '~/client/services/httpClient.service';
import { DemandeDeContactAccompagnement } from '~/server/demande-de-contact/domain/demandeDeContact';
import { Either } from '~/server/errors/either';

export class BffEtablissementAccompagnementService implements EtablissementAccompagnementService{
	constructor(private httpClientService: HttpClientService) {
	}

	async envoyerDemandeContact(demandeDeContactAccompagnement: DemandeDeContactAccompagnement): Promise<Either<void>> {
		return this.httpClientService.post('etablissements-accompagnement/contact', demandeDeContactAccompagnement);
	}
}
