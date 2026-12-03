import React from "react";

import { ROUTES } from '~/pages/routes';
import { Head } from '~/client/components/head/Head';
import {
	isNavigationItem,
	NavigationItem,
	navigationItemList,
	NavigationItemWithChildren,
} from '~/client/components/layouts/Header/Navigation/NavigationStructure';
import { Link } from '~/client/components/ui/Link/Link';
import useAnalytics from '~/client/hooks/useAnalytics';
import analytics from '~/pages/plan-du-site/index.analytics';

export default function PagePlanDuSite() {
	useAnalytics(analytics);
	const isServicesJeunesVisibles = process.env.NEXT_PUBLIC_OLD_ESPACE_JEUNE_FEATURE === '0';

	function displayNavigationTree(item: NavigationItem | NavigationItemWithChildren) {

		if (isNavigationItem(item)) {
			return (
				<li key={item.link}><Link href={item.link}>{item.label}</Link></li>
			);
		} else {
			return (
				<li key={item.label}>
					<span className="fr-text--bold">{item.label}</span>
					<ul>
						{item.children.map((sub) => displayNavigationTree(sub))}
					</ul>
				</li>
			);
		}
	}

	return (
		<>
			<Head
				title="Plan du site | 1jeune1solution"
				description="Plan du site"
				robots="index,follow" />
			<main id="contenu">
				<div className="fr-container fr-pb-6w">
					<h1>Plan du site</h1>
					<ul>
						<li>
							<Link href={navigationItemList().accueil.link}>{navigationItemList().accueil.label}</Link>
						</li>

						{displayNavigationTree(navigationItemList().offresNav)}
						{displayNavigationTree(navigationItemList().orientationNav)}
						{displayNavigationTree(navigationItemList().engagementNav)}
						{displayNavigationTree(navigationItemList().logementsNav)}
						{displayNavigationTree(navigationItemList().accompagnementNav)}
						{displayNavigationTree(navigationItemList().aidesEtOutilsNav)}
						{displayNavigationTree(navigationItemList().employeurNav)}

						<li>
							{isServicesJeunesVisibles ?
								<Link href={ROUTES.SERVICES_JEUNES}>Services Jeunes</Link> :
								<Link href={ROUTES.ESPACE_JEUNE}>Espace Jeune</Link>
							}
						</li>
						<li><Link href={ROUTES.FAQ}>Foire aux questions</Link></li>
						<li><Link href={ROUTES.CGU}>Conditions Générales d’utilisation</Link></li>
						<li><Link href={ROUTES.ACCESSIBILITE}>Accessibilité : Partiellement conforme</Link></li>
						<li><Link href={ROUTES.MENTIONS_LEGALES}>Mentions légales</Link></li>
						<li><Link href={ROUTES.CONFIDENTIALITE}>Politique de confidentialité</Link></li>
					</ul>
				</div>
			</main>
		</>
	);
}
