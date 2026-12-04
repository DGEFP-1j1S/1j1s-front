import React from "react";

import { Head } from "~/client/components/head/Head";
import { FormulaireEtapeLayout } from "~/client/components/layouts/FormulaireEtape/FormulaireEtapeLayout";
import { Link } from "~/client/components/ui/Link/Link";
import { Carte } from "~/client/dsfr";
import useAnalytics from "~/client/hooks/useAnalytics";
import analyticsPageMLConfirmationConfig
	from "~/pages/contrat-engagement-jeune/je-suis-accompagne-e-par-une-mission-locale/confirmation.analytics";

export default function PageCEJAccompagneParMissionLocaleConfirmation() {
	useAnalytics(analyticsPageMLConfirmationConfig);

	return (
		<>
			<Head
				title="Confirmation de votre demande Mission Locale - Contrat d’engagement jeune | 1jeune1solution"
				description="Votre demande a bien été transmise : un conseiller de la Mission Locale la plus proche de chez vous va vous contacter."
				robots="noindex"
			/>
			<main id="contenu">
				<div className="fr-container">
					<h1 className="fr-col-lg-6 fr-mb-5w">Le Contrat d’Engagement Jeune, je me lance !</h1>
				</div>
				<FormulaireEtapeLayout
					etapeCourante={2}
					nombreEtapes={2}
					titre="Confirmation"
				>
					<div className="fr-mb-9w">
						<Carte
							titre="Votre demande a bien été transmise."
							titreAs="h3"
							footer={<Link className="fr-btn" href="/">Retour à l’accueil</Link>}
						>
							Un conseiller de la Mission Locale la plus proche de chez vous va vous contacter.
						</Carte>
					</div>
				</FormulaireEtapeLayout>
			</main>
		</>
	);
}
