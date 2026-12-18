import { ConfigurationService } from '../../../services/configuration.service';
import { PublicHttpClientConfig } from '../../../services/http/publicHttpClient.service';

export function getApiFallbackTabularOnisepPublicConfig(configurationService: ConfigurationService): PublicHttpClientConfig {
	return {
		apiName: 'API_ONISEP_FALLBACK_TABULAR',
		apiUrl: configurationService.getConfiguration().API_ONISEP_FALLBACK_TABULAR_BASE_URL,
	};
}
