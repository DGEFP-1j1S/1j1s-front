import React from "react";

import { Head } from "~/client/components/head/Head";
import useAnalytics from "~/client/hooks/useAnalytics";
import analyticsPageFTConfig from "~/pages/contrat-engagement-jeune/je-suis-accompagne-e-par-france-travail.analytics";
import { Link } from "~/client/components/ui/Link/Link";
import { Carte } from "~/client/dsfr";
import { Routes } from '~/shared/routes';

export default function PageCEJAccompagneParFranceTravail() {
	useAnalytics(analyticsPageFTConfig);
	const lienFranceTravail = 'https://authentification-candidat.francetravail.fr/connexion/XUI/?realm=%2Findividu&goto=https%3A%2F%2Fauthentification-candidat.francetravail.fr%2Fconnexion%2Foauth2%2Frealms%2Froot%2Frealms%2Findividu%2Fauthorize%3Frealm%3D%252Findividu%26response_type%3Did_token%2520token%26scope%3Dopenid%2520compteUsager%2520profile%2520contexteAuthentification%2520email%2520courrier%2520notifications%2520etatcivil%2520logW%2520individu%2520pilote%2520nomenclature%2520coordonnees%2520navigation%2520reclamation%2520prdvl%2520idIdentiteExterne%2520francetravail%2520suggestions%2520actu%2520application_USG_PN073-tdbcandidat_6408B42F17FC872440D4FF01BA6BAB16999CD903772C528808D1E6FA2B585CF2%26client_id%3DUSG_PN073-tdbcandidat_6408B42F17FC872440D4FF01BA6BAB16999CD903772C528808D1E6FA2B585CF2%26state%3DOZ3c4XQiDGwEdFxx%26nonce%3DF54AlR39GLoLCIpT%26redirect_uri%3Dhttps%253A%252F%252Fcandidat.francetravail.fr%252Fespacepersonnel%252F#login/';

	return (
		<>
			<Head
				title="Je suis accompagné(e) par France Travail - Contrat d’engagement jeune | 1jeune1solution"
				description="Vous bénéficiez déjà d’un accompagnement par France Travail : vous pouvez obtenir des informations sur le Contrat d’Engagement Jeune auprès de votre conseiller France Travail."
				robots="index,follow"
			/>
			<main id="contenu">
				<div className="fr-container fr-grid fr-mb-9w">
					<h1 className="fr-col-lg-6 fr-mb-5w">Le Contrat d’Engagement Jeune, je me lance !</h1>
					<Carte
						titre="Vous bénéficiez déjà d’un accompagnement par France Travail"
						titreAs="h2"
						footer={<Liens lienFranceTravail={lienFranceTravail} />}
					>
						Vous pouvez obtenir des informations sur le Contrat d’Engagement Jeune auprès de votre conseiller France Travail.
					</Carte>
				</div>
			</main>
		</>
	);
}

function Liens({ lienFranceTravail }: { lienFranceTravail: string}) {
	return (<ul className="fr-btns-group fr-btns-group--inline-lg">
		<li>
			<Link className="fr-btn fr-btn--secondary" href={Routes.CONTRAT_ENGAGEMENT_JEUNE}>Retour</Link>
		</li>
		<li>
			<Link className="fr-btn" href={lienFranceTravail}>Contacter mon conseiller</Link>
		</li>
	</ul>)
}
