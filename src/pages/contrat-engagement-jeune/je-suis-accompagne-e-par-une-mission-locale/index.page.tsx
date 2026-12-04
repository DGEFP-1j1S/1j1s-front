import { useRouter } from "next/router";
import React from "react";

import {
	FormulaireMissionLocale,
} from "~/client/components/features/ContratEngagementJeune/FormulaireMissionLocale/FormulaireMissionLocale";
import { Head } from "~/client/components/head/Head";
import { FormulaireEtapeLayout } from "~/client/components/layouts/FormulaireEtape/FormulaireEtapeLayout";
import useAnalytics from "~/client/hooks/useAnalytics";
import analyticsPageMLConfig from "~/pages/contrat-engagement-jeune/je-suis-accompagne-e-par-une-mission-locale/index.analytics";
import { Routes } from "~/shared/routes";

export default function PageCEJAccompagneParMissionLocale() {
	useAnalytics(analyticsPageMLConfig);
	const router = useRouter();

	return (
		<>
			<Head
				title="Formulaire de contact Mission Locale - Contrat d’engagement jeune | 1jeune1solution"
				description="Renseignez vos informations pour qu’un conseiller de la Mission Locale la plus proche de chez vous vous contacte à propos du Contrat d’Engagement Jeune."
				robots="index,follow"
			/>
			<main id="contenu">
				<div className="fr-container">
					<h1 className="fr-col-lg-6 fr-mb-5w">Le Contrat d’Engagement Jeune, je me lance !</h1>
				</div>
				<FormulaireEtapeLayout
					etapeCourante={1}
					nombreEtapes={2}
					titre="Formulaire de contact"
					titreEtapeSuivante="Confirmation"
				>
					<div className="fr-card fr-p-3w fr-p-md-5w fr-mb-9w">
						<p className="fr-text--lg fr-text--bold">
							Vous pouvez bénéficier du Contrat d’Engagement Jeune.
						</p>
						<p className="fr-text--lg fr-text--bold">
							Renseignez les informations suivantes pour qu’un conseiller de la Mission Locale la plus proche de chez vous vous contacte à propos du Contrat d’Engagement Jeune.
						</p>
						<p>Sauf mention contraire (optionnel), tous les champs sont obligatoires</p>
						<FormulaireMissionLocale
							onSuccess={() => router.push(Routes.CONTRAT_ENGAGEMENT_JEUNE_MISSION_LOCALE_CONFIRMATION)}
						/>
					</div>
				</FormulaireEtapeLayout>
			</main>
		</>
	);
}
