import React, { FormEvent, useState } from "react";

import { Champ } from "~/client/components/ui/Form/Champ/Champ";
import { ComboboxCommune } from "~/client/components/ui/Form/Combobox/ComboboxCommune/ComboboxCommune";
import { Input } from "~/client/components/ui/Form/Input";
import { SelectSimple } from "~/client/components/ui/Form/Select/SelectSimple";
import { Link } from "~/client/components/ui/Link/Link";
import { useDependency } from "~/client/context/dependenciesContainer.context";
import { Button } from "~/client/dsfr";
import { ageOptions } from "~/client/domain/selectAgeData";
import { DemandeDeContactService } from "~/client/services/demandeDeContact/demandeDeContact.service";
import { validerEmail, validerTelephone } from "~/client/utils/validation.util";
import { isSuccess } from "~/server/errors/either";
import { emailRegex } from "~/shared/emailRegex";
import { Routes } from "~/shared/routes";
import { telFrRegex } from "~/shared/telRegex";

interface FormulaireMissionLocaleProps {
	onSuccess: () => void;
}

export function FormulaireMissionLocale({ onSuccess }: FormulaireMissionLocaleProps) {
	const [isLoading, setIsLoading] = useState(false);
	const [isError, setIsError] = useState(false);
	const demandeDeContactService = useDependency<DemandeDeContactService>("demandeDeContactService");

	async function envoyerFormulaire(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const data = new FormData(event.currentTarget);
		setIsLoading(true);
		setIsError(false);
		const response = await demandeDeContactService.envoyerPourLeCEJ({
			age: Number(data.get("age")),
			codePostal: String(data.get("codePostal")),
			email: String(data.get("mail")),
			nom: String(data.get("lastname")),
			prénom: String(data.get("firstname")),
			téléphone: String(data.get("phone")),
			ville: String(data.get("ville")),
		});
		setIsLoading(false);
		if (isSuccess(response)) {
			onSuccess();
		} else {
			setIsError(true);
		}
	}

	return (
		<form onSubmit={envoyerFormulaire} aria-label="Formulaire de contact Mission Locale">
			<div className="fr-grid-row fr-grid-row--gutters fr-mb-3w">
				<div className="fr-col-12 fr-col-md-6">
					<Champ className="fr-input-group">
						<Champ.Label>
							Nom
							<Champ.Label.Complement>Exemple : Dupont</Champ.Label.Complement>
						</Champ.Label>
						<Champ.Input name="lastname" render={Input} required autoComplete="family-name" />
						<Champ.Error />
					</Champ>
				</div>
				<div className="fr-col-12 fr-col-md-6">
					<Champ className="fr-input-group">
						<Champ.Label>
							Prénom
							<Champ.Label.Complement>Exemple : Jean</Champ.Label.Complement>
						</Champ.Label>
						<Champ.Input name="firstname" render={Input} required autoComplete="given-name" />
						<Champ.Error />
					</Champ>
				</div>
				<div className="fr-col-12 fr-col-md-6">
					<Champ className="fr-input-group">
						<Champ.Label>
							Adresse e-mail
							<Champ.Label.Complement>Exemple : jean.dupont@gmail.com</Champ.Label.Complement>
						</Champ.Label>
						<Champ.Input name="mail" render={Input} required pattern={emailRegex} validation={validerEmail} type="email" autoComplete="email" />
						<Champ.Error />
					</Champ>
				</div>
				<div className="fr-col-12 fr-col-md-6">
					<Champ className="fr-input-group">
						<Champ.Label>
							Numéro de téléphone
							<Champ.Label.Complement>Exemple : 0606060606</Champ.Label.Complement>
						</Champ.Label>
						<Champ.Input name="phone" render={Input} required pattern={telFrRegex} validation={validerTelephone} type="tel" autoComplete="tel" />
						<Champ.Error />
					</Champ>
				</div>
				<div className="fr-col-12 fr-col-md-6">
					<Champ className="fr-select-group">
						<Champ.Label>
							Âge
							<Champ.Label.Complement>Exemple : 18 ans</Champ.Label.Complement>
						</Champ.Label>
						<Champ.Input render={SelectSimple} required optionsList={ageOptions} name="age" />
						<Champ.Error />
					</Champ>
				</div>
				<div className="fr-col-12 fr-col-md-6">
					<ComboboxCommune required label="Ville" name="commune" />
				</div>
			</div>

			<div className="fr-callout fr-mb-5w">
				<p className="fr-callout__title">Informations</p>
				<p className="fr-callout__text fr-text--sm">
					Vous êtes informé que vos données à caractère personnel sont collectées et traitées par la DGEFP afin de les
					transférer à France Travail. Pour en savoir plus vous pouvez consulter la <Link href={Routes.CONFIDENTIALITE}>politique de
					confidentialité</Link> et les <Link href={Routes.CGU}>CGU</Link> de la DGEFP.
				</p>
			</div>

			{isError && (
				<div className="fr-alert fr-alert--error fr-alert--sm fr-mb-3w" role="alert">
					<p>Une erreur est survenue lors de l’envoi de votre demande. Veuillez réessayer plus tard.</p>
				</div>
			)}

			<ul className="fr-btns-group fr-btns-group--inline-md">
				<li>
					<Link className="fr-btn fr-btn--secondary" href={Routes.CONTRAT_ENGAGEMENT_JEUNE}>Retour</Link>
				</li>
				<li>
					<Button type="submit" disabled={isLoading} label={isLoading ? "Envoi en cours" : "Envoyer la demande"} />
				</li>
			</ul>
		</form>
	);
}
