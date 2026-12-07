import { ReactNode } from 'react';

import { Routes, RoutesParams } from '~/shared/routes';
import { LBA_CANDIDAT_URL, LBA_RECRUTEUR_URL } from '~/shared/lbaLandingUrls';

export interface NavigationItemWithChildren {
	label: string;
	legend?: string;
	children: Array<NavigationItem | NavigationItemWithChildren>;
}

export interface NavigationItem {
	label: string | ReactNode;
	link: string;
}

export function isNavigationItem(nav: NavigationItem | NavigationItemWithChildren): nav is NavigationItem {
	return 'link' in nav;
}
const accueil = (): NavigationItem => ({ label: 'Accueil', link: '/' });

const offresNav = (): NavigationItemWithChildren => ({
	children: [
		{ label: 'Emplois', link: Routes.EMPLOIS },
		...(process.env.NEXT_PUBLIC_STAGES_SECONDE_RECHERCHE_FEATURE === '1' && process.env.NEXT_PUBLIC_STAGES_SECONDE_URL ? [{
			label: 'Stages d’observation',
			link: process.env.NEXT_PUBLIC_STAGES_SECONDE_URL,
		}] : []),
		{ label: 'Stages d’études', link: Routes.STAGES },
		...(process.env.NEXT_PUBLIC_STAGES_3EME_FEATURE === '1' ? [{
			label: <span>Stages de 3<sup>e</sup> et 2<sup>de</sup></span>,
			link: Routes.STAGES_3E_ET_2DE,
		}] : []),
		{ label: 'Contrats d’alternance', link: LBA_CANDIDAT_URL },
		...(process.env.NEXT_PUBLIC_JOB_ETE_FEATURE === '1' ? [{ label: 'Jobs d‘été ', link: Routes.JOBS_ETE }] : []),
		{ label: 'Immersion professionnelle', link: Routes.IMMERSION_PROFESSIONNELLE},
		{ label: 'Jobs étudiants', link: Routes.JOBS_ETUDIANTS },
		...(process.env.NEXT_PUBLIC_EMPLOIS_EUROPE_FEATURE === '1' ? [{
			label: 'Emplois en Europe ',
			link: Routes.EMPLOIS_EUROPE,
		}] : []),
		...(process.env.NEXT_PUBLIC_OLD_ESPACE_JEUNE_FEATURE === '0' ? [{
			label: 'Découvrir les services jeunes liés aux offres',
			link: Routes.SERVICES_JEUNES + RoutesParams.VIE_PROFESSIONNELLE,
		}]: []),
	],
	label: 'Offres',
});

const orientationNav = (): NavigationItemWithChildren => ({
	children: [
		...(process.env.NEXT_PUBLIC_FORMATIONS_INITIALES_FEATURE === '1' ? [{
			label: 'Formations initiales',
			link: Routes.FORMATIONS_INITIALES,
		}] : []),
		...(process.env.NEXT_PUBLIC_FORMATION_LBA_FEATURE === '1' ? [{
			label: 'Formations en apprentissage',
			link: Routes.FORMATIONS_APPRENTISSAGE,
		}] : []),
		{ label: 'Découvrir les métiers', link: Routes.DECOUVRIR_METIERS },
		{ label: 'Participer à des évènements', link: Routes.EVENEMENTS },
		{ label: 'Découvrir et trouver sa voie avec l’apprentissage', link: LBA_CANDIDAT_URL },
		...(process.env.NEXT_PUBLIC_OLD_ESPACE_JEUNE_FEATURE === '0' ? [{
			label: 'Découvrir les services jeunes liés aux formations et à l’orientation',
			link: Routes.SERVICES_JEUNES + RoutesParams.FORMATION,
		}]: []),
	],
	label: 'Formations et orientation',
});

const accompagnementNav = (): NavigationItemWithChildren => ({
	children: [
		{ label: 'Contrat Engagement Jeune', link: Routes.CONTRAT_ENGAGEMENT_JEUNE },
		{ label: 'Echanger avec un mentor', link: Routes.MENTORAT },
		{ label: 'Trouver une structure d’accompagnement', link: Routes.ACCOMPAGNEMENT },
		{ label: 'Entreprendre : financements, aides et accompagnement', link: Routes.ENTREPRENDRE },
		{ label: 'Expérience en Europe', link: Routes.EXPERIENCE_EUROPE },
		...(process.env.NEXT_PUBLIC_OLD_ESPACE_JEUNE_FEATURE === '0' ? [{
			label: 'Découvrir les services jeunes liés à l’accompagnement',
			link: Routes.SERVICES_JEUNES + RoutesParams.ACCOMPAGNEMENT,
		}]: []),
		...(process.env.NEXT_PUBLIC_MY_JOB_GLASSES_FEATURE === '1' ? [{ label: 'Échanger avec des professionnels', link: '/myjobglasses' }]: []),
	],
	label: 'Accompagnement',
});

const engagementNav = (): NavigationItemWithChildren => ({
	children: [
		{ label: 'Bénévolat', link: Routes.BENEVOLAT },
		{ label: 'Service civique', link: Routes.SERVICE_CIVIQUE },
		...(process.env.NEXT_PUBLIC_OLD_ESPACE_JEUNE_FEATURE === '0' ? [{
			label: 'Découvrir les services jeunes liés à l’engagement civique',
			link: Routes.SERVICES_JEUNES + RoutesParams.ENGAGEMENT,
		}]: []),
	],
	label: 'Engagement',
});

const employeurNav = (): NavigationItemWithChildren => ({
	children: [
		{ label: "Rejoindre la mobilisation", link: Routes.ENTREPRISES_SENGAGENT },
		{ label: "Je recrute", link: Routes.JE_RECRUTE },
		{ label: "Je deviens mentor", link: Routes.JE_DEVIENS_MENTOR },
		{ label: "Je propose des immersions", link: Routes.IMMERSIONS },
		{ label: "Je forme les jeunes grâce à l‘emploi", link: Routes.JE_RECRUTE_AFPR_POEI },
		{ label: "Je recrute un apprenti", link: LBA_RECRUTEUR_URL },
		{ label: "Découvrir les mesures employeurs", link: Routes.MESURES_EMPLOYEURS },
		{ label: "Accéder à mon espace", link: Routes.MON_ESPACE },
		{ label: "FAQ", link: Routes.FAQ },
	],
	label: "Je suis employeur",
	legend: "Découvrez des services faits pour vous !",
});

const logementsNav = (): NavigationItemWithChildren => ({
	children: [
		{ label: 'Annonces', link: Routes.LOGEMENT.ANNONCES },
		{ label: 'Aides financières au logement', link: Routes.LOGEMENT.AIDES_LOGEMENT },
		{ label: 'Découvrir tous nos conseils', link: Routes.LOGEMENT.CONSEILS },
		...(process.env.NEXT_PUBLIC_OLD_ESPACE_JEUNE_FEATURE === '0' ? [{
			label: 'Découvrir les services jeunes liés au logement',
			link: Routes.SERVICES_JEUNES + RoutesParams.LOGEMENT,
		}]: []),
	],
	label: 'Logement',
});

const aidesEtOutilsNav = (): NavigationItemWithChildren => ({
	children: [
		{ label: 'Application mobile', link: Routes.APPLICATION_MOBILE },
		{ label: 'Simulateur d’aides financières', link: Routes.MES_AIDES },
		...(process.env.NEXT_PUBLIC_1JEUNE1PERMIS_FEATURE === '1' ? [{
			label: 'Aides au permis de conduire',
			link: Routes.UN_JEUNE_UN_PERMIS,
		}] : []),
		{ label: 'Créer son CV personnalisé', link: Routes.CREER_MON_CV },
		...(process.env.NEXT_PUBLIC_OLD_ESPACE_JEUNE_FEATURE === '0' ? [{
			label: 'Découvrir les services jeunes liés aux aides financières',
			link: Routes.SERVICES_JEUNES + RoutesParams.AIDES_FINANCIERES,
		}]: []),
		{ label: "FAQ", link: Routes.FAQ },
	],
	label: 'Aides et outils',
});

export type NavigationItemList = Record<string, NavigationItem | NavigationItemWithChildren>;

type SpecificNavigationItemList = {
	accueil: NavigationItem,
	aidesEtOutilsNav: NavigationItemWithChildren,
	offresNav: NavigationItemWithChildren,
	orientationNav: NavigationItemWithChildren,
	accompagnementNav: NavigationItemWithChildren,
	engagementNav: NavigationItemWithChildren,
	logementsNav: NavigationItemWithChildren
	employeurNav: NavigationItemWithChildren,
}

export const navigationItemList = (): SpecificNavigationItemList => ({
	accompagnementNav: accompagnementNav(),
	accueil: accueil(),
	aidesEtOutilsNav: aidesEtOutilsNav(),
	employeurNav: employeurNav(),
	engagementNav: engagementNav(),
	logementsNav: logementsNav(),
	offresNav: offresNav(),
	orientationNav: orientationNav(),
});
