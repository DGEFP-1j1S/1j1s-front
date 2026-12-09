import React, { useMemo } from 'react';

import {
	FormulaireRechercheAccompagnement,
} from '~/client/components/features/Accompagnement/FormulaireRecherche/FormulaireRechercheAccompagnement';
import {
	ResultatRechercherAccompagnement,
} from '~/client/components/features/Accompagnement/Rechercher/Resultat/ResultatRechercherAccompagnement';
import { ServiceCardList } from '~/client/components/features/ServiceCard/Card/ServiceCard';
import { FranceTravailPartner } from '~/client/components/features/ServiceCard/FranceTravailPartner';
import { InfoJeunesPartner } from '~/client/components/features/ServiceCard/InfoJeunesPartner';
import { MissionsLocalesPartner } from '~/client/components/features/ServiceCard/MissionsLocalesPartner';
import { RechercherSolutionLayout } from '~/client/components/layouts/RechercherSolution/RechercherSolutionLayout';
import { TagList } from '~/client/components/ui/Tag/TagList';
import { useAccompagnementQuery } from '~/client/hooks/useAccompagnementQuery';
import empty from '~/client/utils/empty';
import { Erreur } from '~/server/errors/erreur.types';
import {
	EtablissementAccompagnement,
	TypeEtablissement,
} from '~/server/etablissement-accompagnement/domain/etablissementAccompagnement';
import { Banner } from "~/client/components/ui/Hero/Hero";
import {
	useAccompagnementLogo,
} from '~/client/components/features/Accompagnement/Rechercher/Resultat/useAccompagnementLogo';

interface RechercherAccompagnementProps {
	erreurRecherche?: Erreur
	etablissements?: Array<EtablissementAccompagnement>
}

export function RechercherAccompagnement({ erreurRecherche, etablissements = [] }: RechercherAccompagnementProps) {
	const accompagnementQuery = useAccompagnementQuery();

	const messageResultatRecherche: string = useMemo(() => {
		const messageResultatRechercheSplit: string[] = [`${etablissements.length}`];
		if (etablissements.length > 1) {
			messageResultatRechercheSplit.push('établissements');
		} else {
			messageResultatRechercheSplit.push('établissement');
		}

		switch (accompagnementQuery.typeAccompagnement) {
			case TypeEtablissement.FRANCE_TRAVAIL:
				messageResultatRechercheSplit.push('d‘accompagnement pour les Agences France Travail');
				break;
			case TypeEtablissement.INFO_JEUNE:
				messageResultatRechercheSplit.push('d‘accompagnement pour les structures Infos Jeunes');
				break;
			case TypeEtablissement.MISSION_LOCALE:
				messageResultatRechercheSplit.push('d‘accompagnement pour les structures Missions Locales');
				break;
		}

		return messageResultatRechercheSplit.join(' ');
	}, [accompagnementQuery.typeAccompagnement, etablissements.length]);

	const getTypeAccompagnementTag: string = useMemo(() => {
		switch (accompagnementQuery.typeAccompagnement) {
			case TypeEtablissement.FRANCE_TRAVAIL:
				return "France Travail";
			case TypeEtablissement.INFO_JEUNE:
				return "Infos jeunes";
			case TypeEtablissement.MISSION_LOCALE:
				return "Missions locales";
			default:
				return "";
		}
	}, [accompagnementQuery.typeAccompagnement]);

	const etiquettesRecherche = useMemo(() => {
		if (accompagnementQuery.ville && accompagnementQuery.codePostal) {
			return <TagList
				list={[`${accompagnementQuery.ville} (${accompagnementQuery.codePostal})`, getTypeAccompagnementTag]}
				aria-label="Filtres de la recherche"/>;
		} else {
			return undefined;
		}
	}, [accompagnementQuery.ville, accompagnementQuery.codePostal, getTypeAccompagnementTag]);

	const logoEtablissement = useAccompagnementLogo(accompagnementQuery.typeAccompagnement);

	return (
		<>
			<main id="contenu">
				<RechercherSolutionLayout
					banniere={<BanniereAccompagnement/>}
					erreurRecherche={erreurRecherche}
					etiquettesRecherche={etiquettesRecherche}
					formulaireRecherche={<FormulaireRechercheAccompagnement/>}
					isChargement={false}
					isEtatInitial={empty(accompagnementQuery)}
					messageResultatRecherche={messageResultatRecherche}
					imageUrl={logoEtablissement}
					nombreTotalSolutions={etablissements.length}
					listeSolutionElement={<ListeEtablissementAccompagnement resultatList={etablissements}/>}
				/>
				<ServiceCardList heading="Découvrez d’autres services faits pour vous">
					<MissionsLocalesPartner/>
					<InfoJeunesPartner/>
					<FranceTravailPartner/>
				</ServiceCardList>
			</main>
		</>
	);
}

function BanniereAccompagnement() {
	return (
		<Banner>
			<h1 className="fr-h1 fr-mb-0">
				Je recherche un accompagnement proche de chez moi pour être aidé dans mes démarches et mon parcours
			</h1>
		</Banner>
	);
}

interface ListeResultatProps {
	resultatList: EtablissementAccompagnement[]
}

function ListeEtablissementAccompagnement({resultatList: resultatList}: ListeResultatProps) {
	if (!resultatList.length) return null;

	return (
		<ul className="fr-grid-row fr-grid-row--gutters" aria-label="Établissements d’accompagnement">
			{resultatList.map((etablissementAccompagnement: EtablissementAccompagnement) => (
				<li key={etablissementAccompagnement.id} className="fr-col-12 fr-col-lg-6">
					<ResultatRechercherAccompagnement etablissement={etablissementAccompagnement}/>
				</li>
			))}
		</ul>
	);
}
