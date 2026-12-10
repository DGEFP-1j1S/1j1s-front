import classNames from 'classnames';
import React, { ReactElement } from 'react';

import { Container } from '~/client/components/layouts/Container/Container';
import styles from '~/client/components/layouts/RechercherSolution/RechercherSolutionLayout.module.scss';
import { ErrorComponent } from '~/client/components/ui/ErrorMessage/ErrorComponent';
import { NoResultErrorMessage } from '~/client/components/ui/ErrorMessage/NoResultErrorMessage';
import { Skeleton } from '~/client/components/ui/Loader/Skeleton/Skeleton';
import { Pagination } from '~/client/components/ui/Pagination/Pagination';
import { Erreur } from '~/server/errors/erreur.types';
import { Image } from "~/client/components/ui/Img";

interface RechercherSolutionLayoutProps {
	banniere: React.ReactElement;
	erreurRecherche?: Erreur;
	etiquettesRecherche?: React.ReactElement;
	formulaireRecherche: React.ReactElement;
	isChargement: boolean;
	isEtatInitial: boolean;
	messageResultatRecherche: string | ReactElement;
	imageUrl?: string,
	nombreTotalSolutions: number;
	paginationOffset?: number;
	maxPage?: number;
	listeSolutionElement: React.ReactElement;
	footnote?: ReactElement;
}

export function RechercherSolutionLayout(props: RechercherSolutionLayoutProps) {
	const {
		banniere,
		erreurRecherche,
		etiquettesRecherche,
		formulaireRecherche,
		messageResultatRecherche,
		imageUrl,
		nombreTotalSolutions,
		paginationOffset,
		maxPage,
		isChargement,
		isEtatInitial,
		listeSolutionElement,
		footnote,
	} = props;

	const isEnChargement = !isEtatInitial && !erreurRecherche && isChargement;
	const isResultats = !isEtatInitial && !erreurRecherche && !isChargement && nombreTotalSolutions > 0;

	function getResultatsDeRecherche() {
		if (isEtatInitial) {
			return null;
		}
		if (erreurRecherche) {
			return <div role={'alert'}><ErrorComponent errorType={erreurRecherche} /></div>;
		}
		if (isChargement) {
			return (
				<>
					<div>
						<Container className={styles.informationResultat}>
							<Skeleton type="line" isLoading={true} className={styles.nombreResultats}>
							</Skeleton>
						</Container>
					</div>

					<div className={classNames(styles.listeSolutionsWrapper, 'background-white-lilac')}>
						<Container>
							<Skeleton type="card"
								isLoading={true}
								repeat={2}
								className={styles.listeSolutions}>
							</Skeleton>
						</Container>
					</div>
				</>
			);
		}

		if (nombreTotalSolutions === 0) {
			return (
				<div role={'alert'}>
					<NoResultErrorMessage />
				</div>
			);
		}

		if (isResultats) {
			return (
				<div className="fr-container fr-pb-5w">
					{listeSolutionElement}
					{footnote && <div className={styles.footnote}>{footnote}</div>}
					{paginationOffset && nombreTotalSolutions && nombreTotalSolutions > paginationOffset && (
						<div className="fr-grid-row fr-mt-3w">
							<div className="fr-m-auto">
								<Pagination
									numberOfResult={nombreTotalSolutions}
									numberOfResultPerPage={paginationOffset}
									maxPage={maxPage} />
							</div>
						</div>
					)}
				</div>
			);
		}
	}

	return (
		<>
			{banniere}
			<div className="fr-pb-5w">
				<div className="fr-container ">
					{formulaireRecherche}
				</div>
				{isResultats && <div className="fr-container fr-pt-5w">{etiquettesRecherche}</div>}
				<div role="status">
					{isEnChargement && <p className="fr-sr-only">Chargement des résultats en cours</p>}
					{isResultats && (
						<div className="fr-container fr-pb-5w">
							<div className="flex align-items--center">
								{ imageUrl && (<Image className="fr-mr-2w" src={imageUrl} height={108} width={108} alt=""/>) }
								<h2 className="fr-mb-0">{messageResultatRecherche}</h2>
							</div>
						</div>
					)}
				</div>
				{getResultatsDeRecherche()}
			</div>
		</>
	);
}
