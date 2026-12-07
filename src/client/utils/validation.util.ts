import { ComponentPropsWithoutRef } from "react";

import { emailRegex } from "~/shared/emailRegex";
import { telFrRegex } from "~/shared/telRegex";

type InputValue = ComponentPropsWithoutRef<"input">["value"];

export const MESSAGE_ERREUR_EMAIL = "Veuillez saisir une adresse e-mail valide, au format bernard@email.fr";
export const MESSAGE_ERREUR_TELEPHONE = "Veuillez saisir un numéro de téléphone valide, au format 0606060606";

export function validerEmail(value: InputValue): string {
	const email = String(value ?? "").trim();
	if (email === "" || new RegExp(emailRegex).test(email)) return "";
	return MESSAGE_ERREUR_EMAIL;
}

export function validerTelephone(value: InputValue): string {
	const telephone = String(value ?? "").trim();
	if (telephone === "" || new RegExp(telFrRegex).test(telephone)) return "";
	return MESSAGE_ERREUR_TELEPHONE;
}
