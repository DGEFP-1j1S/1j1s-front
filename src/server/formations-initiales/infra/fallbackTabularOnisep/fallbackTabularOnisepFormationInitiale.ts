export interface FallbackTabularOnisepFormationInitialeApiResponse {
	'code NSF': string | null,
	'sigle type formation': string | null,
	'libellé type formation': string,
	'libellé formation principal': string,
	'durée': string,
	'niveau de sortie indicatif': string,
	'niveau de certification': number | null,
	'URL et ID Onisep': string,
}

export interface ResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse {
	data: Array<FallbackTabularOnisepFormationInitialeApiResponse>
	meta: {
		page: number
		page_size: number
		total: number
	}
}
