import { ReactNode } from 'react';

import { ROUTES } from '~/pages/routes';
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
		{ label: 'Emplois', link: ROUTES.EMPLOIS },
		...(process.env.NEXT_PUBLIC_STAGES_SECONDE_RECHERCHE_FEATURE === '1' && process.env.NEXT_PUBLIC_STAGES_SECONDE_URL ? [{
			label: 'Stages d’observation',
			link: process.env.NEXT_PUBLIC_STAGES_SECONDE_URL,
		}] : []),
		{ label: 'Stages d’études', link: ROUTES.STAGES },
		...(process.env.NEXT_PUBLIC_STAGES_3EME_FEATURE === '1' ? [{
			label: <span>Stages de 3<sup>e</sup> et 2<sup>de</sup></span>,
			link: ROUTES.STAGES_3E_ET_2DE,
		}] : []),
		{ label: 'Contrats d’alternance', link: LBA_CANDIDAT_URL },
		...(process.env.NEXT_PUBLIC_JOB_ETE_FEATURE === '1' ? [{ label: 'Jobs d‘été ', link: ROUTES.JOBS_ETE }] : []),
		{ label: 'Immersion professionnelle', link: ROUTES.IMMERSION_PROFESSIONNELLE},
		{ label: 'Jobs étudiants', link: ROUTES.JOBS_ETUDIANTS },
		...(process.env.NEXT_PUBLIC_EMPLOIS_EUROPE_FEATURE === '1' ? [{
			label: 'Emplois en Europe ',
			link: ROUTES.EMPLOIS_EUROPE,
		}] : []),
		...(process.env.NEXT_PUBLIC_OLD_ESPACE_JEUNE_FEATURE === '0' ? [{
			label: 'Découvrir les services jeunes liés aux offres',
			link: ROUTES.SERVICES_JEUNES_VIE_PROFESSIONNELLE,
		}]: []),
	],
	label: 'Offres',
});

const orientationNav = (): NavigationItemWithChildren => ({
	children: [
		...(process.env.NEXT_PUBLIC_FORMATIONS_INITIALES_FEATURE === '1' ? [{
			label: 'Formations initiales',
			link: ROUTES.FORMATIONS_INITIALES,
		}] : []),
		...(process.env.NEXT_PUBLIC_FORMATION_LBA_FEATURE === '1' ? [{
			label: 'Formations en apprentissage',
			link: ROUTES.FORMATIONS_APPRENTISSAGE,
		}] : []),
		{ label: 'Découvrir les métiers', link: ROUTES.DECOUVRIR_METIERS },
		{ label: 'Participer à des évènements', link: ROUTES.EVENEMENTS },
		{ label: 'Découvrir et trouver sa voie avec l’apprentissage', link: LBA_CANDIDAT_URL },
		...(process.env.NEXT_PUBLIC_OLD_ESPACE_JEUNE_FEATURE === '0' ? [{
			label: 'Découvrir les services jeunes liés aux formations et à l’orientation',
			link: ROUTES.SERVICES_JEUNES_FORMATION,
		}]: []),
	],
	label: 'Formations et orientation',
});

const accompagnementNav = (): NavigationItemWithChildren => ({
	children: [
		{ label: 'Contrat Engagement Jeune', link: ROUTES.CONTRAT_ENGAGEMENT_JEUNE },
		{ label: 'Echanger avec un mentor', link: ROUTES.MENTORAT },
		{ label: 'Trouver une structure d’accompagnement', link: ROUTES.ACCOMPAGNEMENT },
		{ label: 'Entreprendre : financements, aides et accompagnement', link: ROUTES.ENTREPRENDRE },
		{ label: 'Expérience en Europe', link: ROUTES.EUROPE },
		...(process.env.NEXT_PUBLIC_OLD_ESPACE_JEUNE_FEATURE === '0' ? [{
			label: 'Découvrir les services jeunes liés à l’accompagnement',
			link: ROUTES.SERVICES_JEUNES_ACCOMPAGNEMENT,
		}]: []),
		...(process.env.NEXT_PUBLIC_MY_JOB_GLASSES_FEATURE === '1' ? [{ label: 'Échanger avec des professionnels', link: '/myjobglasses' }]: []),
	],
	label: 'Accompagnement',
});

const engagementNav = (): NavigationItemWithChildren => ({
	children: [
		{ label: 'Bénévolat', link: ROUTES.BENEVOLAT },
		{ label: 'Service civique', link: ROUTES.SERVICE_CIVIQUE },
		...(process.env.NEXT_PUBLIC_OLD_ESPACE_JEUNE_FEATURE === '0' ? [{
			label: 'Découvrir les services jeunes liés à l’engagement civique',
			link: ROUTES.SERVICES_JEUNES_ENGAGEMENT,
		}]: []),
	],
	label: 'Engagement',
});

const employeurNav = (): NavigationItemWithChildren => ({
	children: [
		{ label: "Rejoindre la mobilisation", link: ROUTES.ENTREPRISES_SENGAGENT },
		{ label: "Je recrute", link: ROUTES.JE_RECRUTE },
		{ label: "Je deviens mentor", link: ROUTES.JE_DEVIENS_MENTOR },
		{ label: "Je propose des immersions", link: ROUTES.IMMERSIONS },
		{ label: "Je forme les jeunes grâce à l‘emploi", link: ROUTES.JE_RECRUTE_AFPR_POEI },
		{ label: "Je recrute un apprenti", link: LBA_RECRUTEUR_URL },
		{ label: "Découvrir les mesures employeurs", link: ROUTES.MESURES_EMPLOYEURS },
		{ label: "Accéder à mon espace", link: ROUTES.MON_ESPACE },
		{ label: "FAQ", link: ROUTES.FAQ },
	],
	label: "Je suis employeur",
	legend: "Découvrez des services faits pour vous !",
});

const logementsNav = (): NavigationItemWithChildren => ({
	children: [
		{ label: 'Annonces', link: ROUTES.LOGEMENT.ANNONCES },
		{ label: 'Aides financières au logement', link: ROUTES.LOGEMENT.AIDES_LOGEMENT },
		{ label: 'Découvrir tous nos conseils', link: ROUTES.LOGEMENT.CONSEILS },
		...(process.env.NEXT_PUBLIC_OLD_ESPACE_JEUNE_FEATURE === '0' ? [{
			label: 'Découvrir les services jeunes liés au logement',
			link: ROUTES.SERVICES_JEUNES_LOGEMENT,
		}]: []),
	],
	label: 'Logement',
});

const aidesEtOutilsNav = (): NavigationItemWithChildren => ({
	children: [
		{ label: 'Application mobile', link: ROUTES.APPLICATION_MOBILE },
		{ label: 'Simulateur d’aides financières', link: ROUTES.MES_AIDES },
		...(process.env.NEXT_PUBLIC_1JEUNE1PERMIS_FEATURE === '1' ? [{
			label: 'Aides au permis de conduire',
			link: ROUTES.UN_JEUNE_UN_PERMIS,
		}] : []),
		{ label: 'Créer son CV personnalisé', link: ROUTES.CREER_MON_CV },
		...(process.env.NEXT_PUBLIC_OLD_ESPACE_JEUNE_FEATURE === '0' ? [{
			label: 'Découvrir les services jeunes liés aux aides financières',
			link: ROUTES.SERVICES_JEUNES_AIDES_FINANCIERES,
		}]: []),
		{ label: "FAQ", link: ROUTES.FAQ },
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
