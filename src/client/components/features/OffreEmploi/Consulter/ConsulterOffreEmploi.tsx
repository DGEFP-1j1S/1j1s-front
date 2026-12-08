import React from 'react';

import { Link } from '~/client/components/ui/Link/Link';
import { TagList } from '~/client/components/ui/Tag/TagList';
import useSanitize from '~/client/hooks/useSanitize';
import { parseDescriptionToBlocks } from '~/client/utils/parseDescriptionToBlocks';
import { Offre } from '~/server/offres/domain/offre';

const HTML_TAG_REGEX = /<[a-z][^>]*>/i;

interface ConsulterOffreEmploiProps {
	offreEmploi: Offre
}

export function ConsulterOffreEmploi({offreEmploi}: ConsulterOffreEmploiProps) {
	const descriptionOffreEmploi = useSanitize(offreEmploi.description);
	const descriptionContientDuHtml = HTML_TAG_REGEX.test(offreEmploi.description ?? '');
	const salaireOffreEmploi = useSanitize(offreEmploi.salaire);
	return (
		<main id="contenu" className="fr-container">
			<h1 className="fr-my-2w">{offreEmploi.intitulé}</h1>
			{offreEmploi.entreprise.nom && <h2>{offreEmploi.entreprise.nom}</h2>}
			<TagList list={offreEmploi.étiquetteList} aria-label="Caractéristiques de l‘offre d‘emploi"/>
			<Link className='fr-btn fr-btn--lg fr-mb-3w' href={offreEmploi.urlOffreOrigine}>Postuler sur France
				Travail</Link>
			<section>
				{offreEmploi.description && (
					<div>
						<h3>Description du poste</h3>
						{descriptionContientDuHtml
							? <div dangerouslySetInnerHTML={{__html: descriptionOffreEmploi}}/>
							: <DescriptionOffreEmploi description={offreEmploi.description}/>
						}
					</div>
				)}
				{offreEmploi.compétenceList.length > 0 && (
					<div className="fr-mb-2w">
						<h3 className="fr-mb-0">Connaissances et compétences requises :</h3> {' '}
						<ul>
							{offreEmploi.compétenceList.map((compétence, index) => (
								<li key={index}>{compétence}</li>
							))}
						</ul>
					</div>
				)}
				{offreEmploi.qualitéeProfessionnelleList.length > 0 && (
					<div className="fr-mb-2w">
						<h3 className="fr-mb-0">Qualités professionnelles</h3> {' '}
						<ul>
							{offreEmploi.qualitéeProfessionnelleList.map((qualitéeProfessionnelle, index) => (
								<li key={index}>{qualitéeProfessionnelle}</li>
							))}
						</ul>
					</div>
				)}
				{offreEmploi.formationList.length > 0 && (
					<div className="fr-mb-2w">
						<h3 className="fr-mb-0">Formation requise</h3> {' '}
						{offreEmploi.formationList.length === 1
							? <p
								data-testid="FormationParagraph">{offreEmploi.formationList[0].libellé} - {offreEmploi.formationList[0].commentaire}</p>
							: (
								<ul data-testid="FormationList">
									{offreEmploi.formationList.map((formation, index) => (
										<li key={index}>{formation.libellé} - {formation.commentaire}</li>
									))}
								</ul>
							)
						}
					</div>
				)}
				{offreEmploi.salaire && (
					<div className="fr-mb-2w">
						<h3 className="fr-mb-1w">Salaire</h3> {' '}
						<p dangerouslySetInnerHTML={{__html: salaireOffreEmploi}}/>
					</div>
				)}
			</section>
		</main>
	);
}

function DescriptionOffreEmploi({description}: { description?: string }) {
	return (
		<>
			{parseDescriptionToBlocks(description).map((block, index) => block.type === 'list'
				? (
					<ul key={index}>
						{block.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}
					</ul>
				)
				: (
					<p key={index}>
						{block.lines.map((line, lineIndex) => (
							<React.Fragment key={lineIndex}>
								{lineIndex > 0 && <br/>}
								{line}
							</React.Fragment>
						))}
					</p>
				),
			)}
		</>
	);
}
