import {
	FormationInitiale,
	ResultatRechercheFormationsInitiales,
} from '~/server/formations-initiales/domain/formationInitiale';
import {
	FallbackTabularOnisepFormationInitialeApiResponse,
	ResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse,
} from '~/server/formations-initiales/infra/fallbackTabularOnisep/fallbackTabularOnisepFormationInitiale';

export function mapRechercheFormationInitialeFromFallbackTabularOnisep(resultatRechercheApiResponse: ResultatRechercheFallbackTabularOnisepFormationInitialeApiResponse): ResultatRechercheFormationsInitiales {
	return {
		formationsInitiales: resultatRechercheApiResponse.data.map((formationInitiale) => mapFormationInitialeDetailFromFallbackTabularOnisep(formationInitiale)),
		nombreDeResultat: resultatRechercheApiResponse.meta.total,
	};
}

export function mapFormationInitialeDetailFromFallbackTabularOnisep(formationInitialeApiResponse: FallbackTabularOnisepFormationInitialeApiResponse): FormationInitiale {
	function getIdentifiant(url: string) {
		const regex = /slug\/([^/]+)/;
		const match = url.match(regex);
		if (match && match.length >= 2) {
			return match[1];
		}
		return undefined;
	}

	const isCertifiante = Boolean(formationInitialeApiResponse['niveau de certification']);
	return {
		duree: formationInitialeApiResponse['durée'],
		identifiant: getIdentifiant(formationInitialeApiResponse['URL et ID Onisep']),
		isCertifiante: isCertifiante,
		libelle: formationInitialeApiResponse['libellé formation principal'],
		niveauDeSortie: formationInitialeApiResponse['niveau de sortie indicatif'],
		url_formation: formationInitialeApiResponse['URL et ID Onisep'],
	};
}
