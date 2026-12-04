import React from "react";

import { Link } from "~/client/components/ui/Link/Link";

interface Situation {
	href: string;
	title: string;
}

const situations: Situation[] = [
	{ href: "/contrat-engagement-jeune/je-suis-accompagne-e-par-france-travail", title: "Je suis accompagné(e) par France Travail" },
	{ href: "/contrat-engagement-jeune/je-suis-accompagne-e-par-une-mission-locale", title: "Je suis accompagné(e) par une Mission Locale" },
	{ href: "#", title: "Je ne bénéficie d’aucun accompagnement" },
];

export default function Accompagnement() {
	return (
		<section className="background--blue-light fr-py-8w">
			<div className="fr-container">
				<h2 id="accompagnement" className="fr-mb-5w">Le Contrat d’Engagement Jeune, je me lance !</h2>
				<div className="fr-grid-row fr-grid-row--gutters">
					<div className="fr-col-12 fr-col-lg-6">
						<p className="fr-text--lg">
							Pour entrer en Contrat d’Engagement Jeune, vous devez vous rapprocher d’un professionnel de l’accompagnement chez France Travail ou en Mission Locale.
						</p>
						<p className="fr-text--lg fr-mb-0">
							Pour vous aider à identifier le bon interlocuteur, répondez à quelques questions.
						</p>
					</div>
					<div className="fr-col-12 fr-col-lg-6">
						<p className="fr-text--lg">
							Je souhaite obtenir des informations et être contacté(e) par le bon interlocuteur dans le cadre du Contrat d’Engagement Jeune.
						</p>
						<p className="fr-text--lg fr-mb-2w">Quelle est ma situation ?</p>
						<ul className="fr-raw-list">
							{situations.map(({ href, title}) => (
								<li key={title} className="fr-mb-2w">
									<Link className="fr-link fr-link--lg" href={href}>{title}</Link>
								</li>
							))}
						</ul>
					</div>
				</div>
			</div>
		</section>
	);
}
