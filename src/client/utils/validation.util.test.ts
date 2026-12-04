import {
	MESSAGE_ERREUR_EMAIL,
	MESSAGE_ERREUR_TELEPHONE,
	validerEmail,
	validerTelephone,
} from "~/client/utils/validation.util";

describe("validerEmail", () => {
	it("ne renvoie pas d’erreur pour une adresse e-mail valide", () => {
		expect(validerEmail("jean.dupont@gmail.com")).toBe("");
	});

	it("ne renvoie pas d’erreur pour une valeur vide", () => {
		expect(validerEmail("")).toBe("");
		expect(validerEmail(undefined)).toBe("");
	});

	it("renvoie un message explicite pour une adresse e-mail invalide", () => {
		expect(validerEmail("jean.dupont")).toBe(MESSAGE_ERREUR_EMAIL);
	});
});

describe("validerTelephone", () => {
	it("ne renvoie pas d’erreur pour un numéro de téléphone valide", () => {
		expect(validerTelephone("0606060606")).toBe("");
	});

	it("ne renvoie pas d’erreur pour une valeur vide", () => {
		expect(validerTelephone("")).toBe("");
		expect(validerTelephone(undefined)).toBe("");
	});

	it("renvoie un message explicite pour un numéro de téléphone invalide", () => {
		expect(validerTelephone("abc")).toBe(MESSAGE_ERREUR_TELEPHONE);
	});
});
