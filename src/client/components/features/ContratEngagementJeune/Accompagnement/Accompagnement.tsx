import React from "react";

import { Accordion } from "~/client/dsfr";
import { Link } from "~/client/components/ui/Link/Link";
import { Routes } from "~/shared/routes";
import { TypeEtablissement } from "~/server/etablissement-accompagnement/domain/etablissementAccompagnement";

const LIEN_CONNEXION_FRANCE_TRAVAIL = 'https://authentification-candidat.francetravail.fr/connexion/XUI/?realm=%2Findividu&goto=https%3A%2F%2Fauthentification-candidat.francetravail.fr%2Fconnexion%2Foauth2%2Frealms%2Froot%2Frealms%2Findividu%2Fauthorize%3Frealm%3D%252Findividu%26response_type%3Did_token%2520token%26scope%3Dopenid%2520compteUsager%2520profile%2520contexteAuthentification%2520email%2520courrier%2520notifications%2520etatcivil%2520logW%2520individu%2520pilote%2520nomenclature%2520coordonnees%2520navigation%2520reclamation%2520prdvl%2520idIdentiteExterne%2520francetravail%2520suggestions%2520actu%2520application_USG_PN073-tdbcandidat_6408B42F17FC872440D4FF01BA6BAB16999CD903772C528808D1E6FA2B585CF2%26client_id%3DUSG_PN073-tdbcandidat_6408B42F17FC872440D4FF01BA6BAB16999CD903772C528808D1E6FA2B585CF2%26state%3DOZ3c4XQiDGwEdFxx%26nonce%3DF54AlR39GLoLCIpT%26redirect_uri%3Dhttps%253A%252F%252Fcandidat.francetravail.fr%252Fespacepersonnel%252F#login/';

const LIEN_ANNUAIRE_MISSION_LOCALE = 'https://www.unml.info/trouver-ml/';
const LIEN_RECHERCHE_FRANCE_TRAVAIL = `${Routes.ACCOMPAGNEMENT}?typeAccompagnement=${TypeEtablissement.FRANCE_TRAVAIL}`;

export default function Accompagnement() {
	return (
		<section className="background--blue-light fr-py-8w">
			<div className="fr-container">
				<h2 id="accompagnement" className="fr-mb-5w">Le Contrat d’Engagement Jeune, je me lance !</h2>
				<p className="fr-text--lg">
					Si vous avez <span className="fr-text--bold">16 à 25 ans révolus</span> (ou <span className="fr-text--bold">jusqu’à 29 ans révolus</span> en cas de <span className="fr-text--bold">reconnaissance de la qualité de travailleur handicapé</span>) vous pouvez bénéficier du contrat d’engagement jeune.
				</p>
				<p className="fr-text--lg fr-mb-4w">
					Pour obtenir des informations à propos du Contrat d’Engagement Jeune, votre interlocuteur est différent selon votre situation :
				</p>
				<div className="fr-accordions-group" data-fr-group="false">
					<Accordion titre="Je suis accompagné-e par France Travail">
						<p className="fr-text--lg fr-mb-0">
							Contactez votre <Link className="fr-text--bold" href={LIEN_CONNEXION_FRANCE_TRAVAIL}>conseiller France Travail</Link> pour obtenir des informations sur le Contrat d’Engagement Jeune.
						</p>
					</Accordion>
					<Accordion titre="Je suis accompagné-e par une Mission Locale">
						<p className="fr-text--lg fr-mb-0">
							Contactez votre agence <Link className="fr-text--bold" href={LIEN_ANNUAIRE_MISSION_LOCALE}>Mission Locale</Link> ou votre conseiller Mission locale.
						</p>
					</Accordion>
					<Accordion titre="Je ne bénéficie d’aucun accompagnement">
						<p className="fr-text--lg fr-mb-0">
							Contactez l’agence <Link className="fr-text--bold" href={LIEN_ANNUAIRE_MISSION_LOCALE}>Mission Locale la plus proche de chez vous</Link> ou <Link className="fr-text--bold" href={LIEN_RECHERCHE_FRANCE_TRAVAIL}>France Travail</Link>.
						</p>
					</Accordion>
				</div>
			</div>
		</section>
	);
}
