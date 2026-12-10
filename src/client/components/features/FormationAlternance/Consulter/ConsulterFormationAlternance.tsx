import React from "react";
import { ConsulterOffreLayout } from '~/client/components/layouts/ConsulterOffre/ConsulterOffreLayout';
import { DescriptionStructuree } from '~/client/components/ui/DescriptionStructuree/DescriptionStructuree';
import { Link } from '~/client/components/ui/Link/Link';
import { Formation } from '~/server/formations/domain/formation';
import { Statistique } from '~/server/formations/domain/statistique';
import { StatistiquesFormationAlternance } from "./Statistiques/StatistiquesFormationAlternance";
import { BadgeList } from "~/client/components/ui/Badge/BadgeList";

export function ConsulterFormationAlternance({ formation, statistiques }: { formation: Formation, statistiques?: Statistique }) {
	const displayInformationCentreFormation = !!formation.adresse.adresseComplete;
	return (
		<>
			<ConsulterOffreLayout>
				<header className="fr-my-5w">
					<h1 className="fr-my-2w">{formation.titre}</h1>
					{formation.nomEntreprise && <p className="fr-h4">{formation.nomEntreprise}</p>}
					<BadgeList
						list={formation.tags}
						colorClass="fr-badge--blue-cumulus"
						aria-label="Caractéristiques de la formation" />
					{formation.lienDemandeRendezVous && (
						<Link
							href={formation.lienDemandeRendezVous}
							className="fr-btn fr-mt-2w">
							Contacter l’établissement
						</Link>
					)}
				</header>

				<section className="fr-mb-5w">
					{formationDetail("Description de la formation :", formation.description, true)}
					{formationDetail("Objectifs de la formation :", formation.objectif, true)}
					{formationDetail("Durée de la formation :", formation.dureeIndicative)}
					{displayInformationCentreFormation && (formationDetail("Informations sur le centre de formation :", formation.adresse.adresseComplete))}
				</section>
				<StatistiquesFormationAlternance statistiques={statistiques} />
			</ConsulterOffreLayout>
		</>
	);
}

function formationDetail(titre: string, detail?: string, estStructure = false) {
	return detail && (
			<>
				<h2 className="fr-h5">{titre}</h2>
				{estStructure ? <DescriptionStructuree description={detail} /> : <p>{detail}</p>}
			</>
		)
}
