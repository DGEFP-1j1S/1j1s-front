import {
	BffEtablissementAccompagnementService,
} from '~/client/services/etablissementAccompagnement/bff.etablissementAccompagnement.service';
import { anHttpClientService } from '~/client/services/httpClientService.fixture';
import { aDemandeDeContactAccompagnement } from '~/server/demande-de-contact/domain/demandeDeContact.fixture';
import { createSuccess } from '~/server/errors/either';

describe('établissementAccompagnementService', () => {
	describe('envoyerDemandeContact', () => {
		it('envoie la demande de contact', async () => {
			const httpClient = anHttpClientService();
			vi.spyOn(httpClient, 'post').mockResolvedValue(createSuccess(undefined));
			const établissementAccompagnementService = new BffEtablissementAccompagnementService(httpClient);
			const demandeDeContact = aDemandeDeContactAccompagnement();

			const actual = await établissementAccompagnementService.envoyerDemandeContact(demandeDeContact);

			expect(httpClient.post).toHaveBeenCalledWith('etablissements-accompagnement/contact', demandeDeContact);
			expect(actual).toEqual(createSuccess(undefined));
		});
	});
});
