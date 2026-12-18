import {
	FallbackTabularOnisepFormationInitialeApiResponse,
	ResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse,
} from '~/server/formations-initiales/infra/fallbackTabularOnisep/fallbackTabularOnisepFormationInitiale';


export function aResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse(override?: Partial<ResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse>): ResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse {
	return {
		data: [aFallbackTabularOnisepFormationInitialeApiResponse()],
		meta: {
			page: 1,
			page_size: 5,
			total: 150,
		},
		...override,
	};
}

export function aFallbackTabularOnisepFormationInitialeApiResponse(override?: Partial<FallbackTabularOnisepFormationInitialeApiResponse>): FallbackTabularOnisepFormationInitialeApiResponse {
	return {
		'URL et ID Onisep': 'http://www.onisep.fr/http/redirection/formation/slug/FOR.1234',
		'code NSF': '110',
		'durée': '1 an',
		'libellé formation principal': 'Classe préparatoire Technologie et sciences industrielles (TSI), 2e année',
		'libellé type formation': 'classe préparatoire scientifique et technologique',
		'niveau de certification': 3,
		'niveau de sortie indicatif': 'Bac + 2',
		'sigle type formation': 'CPGE',
		...override,
	};
}
