import React from 'react';

import { ROUTES } from '~/pages/routes';
import { Link } from '../../../../ui/Link/Link';
import styles from './DechargeRGPD.module.scss';

export function DéchargeRGPD() {
	return (
		<p className={styles.décharge}>
      Vous êtes informé que vos données à caractère personnel sont collectées et traitées par la DGEFP afin de les
      transférer à France Travail. Pour en savoir plus vous pouvez consulter la <Link href={ROUTES.CONFIDENTIALITE}>politique de
      confidentialité</Link> et les <Link href={ROUTES.CGU}>CGU</Link> de la DGEFP.
		</p>
	);
}
