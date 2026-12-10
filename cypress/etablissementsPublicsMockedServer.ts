/// <reference types="node" />

import { createServer, Server } from 'http';

type ReponseEtablissementsPublics = { results: Array<Record<string, unknown>> };

let reponseEtablissementsPublics: ReponseEtablissementsPublics = { results: [] };

export function choisirReponseEtablissementsPublics(reponse: ReponseEtablissementsPublics) {
	reponseEtablissementsPublics = reponse;
	return null;
}

export function startEtablissementsPublicsMockedServer(url = process.env.API_ETABLISSEMENTS_PUBLICS ?? 'http://localhost:7701/api/explore/v2.1'): Server {
	return createServer((_requete, reponse) => {
		reponse.setHeader('Content-Type', 'application/json');
		reponse.end(JSON.stringify(reponseEtablissementsPublics));
	}).listen(Number(new URL(url).port));
}
