import Joi from 'joi';
import { GetServerSidePropsContext, GetServerSidePropsResult } from 'next';
import React from 'react';

import {
	RechercherAccompagnement,
} from '~/client/components/features/Accompagnement/Rechercher/RechercherAccompagnement';
import { Head } from '~/client/components/head/Head';
import { useAccompagnementQuery } from '~/client/hooks/useAccompagnementQuery';
import useAnalytics from '~/client/hooks/useAnalytics';
import empty from '~/client/utils/empty';
import { formatRechercherSolutionDocumentTitle } from '~/client/utils/formatRechercherSolutionDocumentTitle.util';
import analytics from '~/pages/accompagnement/index.analytics';
import { isFailure } from '~/server/errors/either';
import { Erreur } from '~/server/errors/erreur.types';
import { ErreurMetier } from '~/server/errors/erreurMetier.types';
import { changeStatusCodeWhenErrorOcurred } from '~/server/errors/handleGetServerSidePropsError';
import {
	EtablissementAccompagnement,
	TypeEtablissement,
} from '~/server/etablissement-accompagnement/domain/etablissementAccompagnement';
import { dependencies } from '~/server/start';

interface AccompagnementPageProps {
	erreurRecherche?: Erreur
	etablissements?: Array<EtablissementAccompagnement>
}

const TITRE_PAR_DEFAUT = 'Trouver un accompagnement';
const INTITULES_RESULTATS = {
	aucun: 'Aucun établissement d’accompagnement',
	pluriel: 'établissements d’accompagnement',
	singulier: 'établissement d’accompagnement',
};
const STRUCTURES_PAR_TYPE_ACCOMPAGNEMENT: Record<string, string> = {
	[TypeEtablissement.FRANCE_TRAVAIL]: 'les Agences France Travail',
	[TypeEtablissement.INFO_JEUNE]: 'les structures Infos Jeunes',
	[TypeEtablissement.MISSION_LOCALE]: 'les structures Missions Locales',
};

export default function Accompagnement(props: AccompagnementPageProps) {
	useAnalytics(analytics);
	const query = useAccompagnementQuery();
	const title = formatRechercherSolutionDocumentTitle({
		criteres: [
			query.typeAccompagnement && STRUCTURES_PAR_TYPE_ACCOMPAGNEMENT[query.typeAccompagnement],
			query.ville,
		],
		erreur: props.erreurRecherche,
		intitules: INTITULES_RESULTATS,
		nombreResultats: empty(query) ? undefined : props.etablissements?.length,
		titreParDefaut: TITRE_PAR_DEFAUT,
	});

	return (
		<>
			<Head
				title={title}
				description="Trouver un accompagnement"
				robots="index,follow" />
			<RechercherAccompagnement etablissements={props.etablissements} erreurRecherche={props.erreurRecherche} />
		</>
	);
}

const PARAMETRES_DE_RECHERCHE = ['codeCommune', 'codePostal', 'latitudeCommune', 'longitudeCommune', 'typeAccompagnement', 'ville'];

const accompagnementQuerySchema = Joi.object({
	codeCommune: Joi.string().alphanum().max(5).required(),
	typeAccompagnement: Joi.string().valid(...Object.values(TypeEtablissement)).required(),
}).options({ allowUnknown: true });

export async function getServerSideProps(context: GetServerSidePropsContext): Promise<GetServerSidePropsResult<AccompagnementPageProps>> {
	const aucuneRecherche = PARAMETRES_DE_RECHERCHE.every((parametre) => context.query[parametre] === undefined);
	if (aucuneRecherche) {
		return { props: {} };
	}

	if (accompagnementQuerySchema.validate(context.query).error) {
		changeStatusCodeWhenErrorOcurred(context, ErreurMetier.DEMANDE_INCORRECTE);
		return { props: { erreurRecherche: ErreurMetier.DEMANDE_INCORRECTE } };
	}

	const resultats = await dependencies.établissementAccompagnementDependencies
		.rechercherEtablissementAccompagnementUseCase
		.handle({
			codeCommune: String(context.query.codeCommune),
			typeAccompagnement: String(context.query.typeAccompagnement),
		});

	if (isFailure(resultats)) {
		changeStatusCodeWhenErrorOcurred(context, resultats.errorType);
		return { props: { erreurRecherche: resultats.errorType } };
	}

	return { props: { etablissements: JSON.parse(JSON.stringify(resultats.result)) } };
}
