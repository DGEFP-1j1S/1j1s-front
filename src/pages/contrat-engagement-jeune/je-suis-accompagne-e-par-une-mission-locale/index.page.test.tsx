import "~/test-utils";

import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";

import { mockUseRouter } from "~/client/components/useRouter.mock";
import { mockScrollIntoView, mockSmallScreen } from "~/client/components/window.mock";
import { DependenciesProvider } from "~/client/context/dependenciesContainer.context";
import { aManualAnalyticsService } from "~/client/services/analytics/analytics.service.fixture";
import { aDemandeDeContactService } from "~/client/services/demandeDeContact/demandeDeContact.service.fixture";
import { aLocalisationService } from "~/client/services/localisation/localisation.service.fixture";
import PageCEJAccompagneParMissionLocale from "~/pages/contrat-engagement-jeune/je-suis-accompagne-e-par-une-mission-locale/index.page";
import { createFailure } from "~/server/errors/either";
import { ErreurMetier } from "~/server/errors/erreurMetier.types";

describe("Page CEJ accompagné par une Mission Locale", () => {
	describe("<PageCEJAccompagneParMissionLocale />", () => {
		beforeAll(() => {
			mockScrollIntoView();
		});

		function renderPage(demandeDeContactService = aDemandeDeContactService()) {
			return render(
				<DependenciesProvider
					analyticsService={aManualAnalyticsService()}
					demandeDeContactService={demandeDeContactService}
					localisationService={aLocalisationService()}
				>
					<PageCEJAccompagneParMissionLocale />
				</DependenciesProvider>,
			);
		}

		it("doit rendre du HTML respectant la spécification", () => {
			mockUseRouter({});
			mockSmallScreen();

			const { container } = renderPage();

			expect(container.outerHTML).toHTMLValidate();
		});

		it("doit être accessible", async () => {
			mockUseRouter({});
			mockSmallScreen();

			const { container } = renderPage();

			await expect(container).toBeAccessible();
		});

		it("affiche le titre de la page et l’étape courante", () => {
			// GIVEN
			mockUseRouter({});

			// WHEN
			renderPage();

			// THEN
			expect(screen.getByRole("heading", { level: 1, name: "Le Contrat d’Engagement Jeune, je me lance !" })).toBeVisible();
			expect(screen.getByRole("heading", { level: 2, name: "Formulaire de contact Étape 1 sur 2" })).toBeVisible();
		});

		it("affiche un lien de retour vers la page CEJ", () => {
			// GIVEN
			mockUseRouter({});

			// WHEN
			renderPage();

			// THEN
			expect(screen.getByRole("link", { name: "Retour" })).toHaveAttribute("href", "/contrat-engagement-jeune");
		});

		describe("lorsque le formulaire est envoyé avec succès", () => {
			it("envoie la demande et redirige vers la confirmation", async () => {
				// GIVEN
				const push = vi.fn();
				mockUseRouter({ push });
				const demandeDeContactService = aDemandeDeContactService();
				renderPage(demandeDeContactService);

				// WHEN
				await remplirEtEnvoyerFormulaire();

				// THEN
				expect(demandeDeContactService.envoyerPourLeCEJ).toHaveBeenCalledWith({
					age: 19,
					codePostal: "75015",
					email: "toto@msn.fr",
					nom: "Dupont",
					prénom: "Jean",
					téléphone: "0606060606",
					ville: "Paris 15e Arrondissement",
				});
				expect(push).toHaveBeenCalledWith("/contrat-engagement-jeune/je-suis-accompagne-e-par-une-mission-locale/confirmation");
			});
		});

		describe("lorsque l’envoi du formulaire échoue", () => {
			it("affiche un message d’erreur et ne redirige pas", async () => {
				// GIVEN
				const push = vi.fn();
				mockUseRouter({ push });
				const demandeDeContactService = aDemandeDeContactService({
					envoyerPourLeCEJ: vi.fn().mockResolvedValue(createFailure(ErreurMetier.DEMANDE_INCORRECTE)),
				});
				renderPage(demandeDeContactService);

				// WHEN
				await remplirEtEnvoyerFormulaire();

				// THEN
				expect(await screen.findByRole("alert")).toHaveTextContent("Une erreur est survenue lors de l’envoi de votre demande.");
				expect(push).not.toHaveBeenCalled();
			});
		});
	});
});

async function remplirEtEnvoyerFormulaire() {
	const user = userEvent.setup();
	await user.type(screen.getByRole("textbox", { name: "Nom Exemple : Dupont" }), "Dupont");
	await user.type(screen.getByRole("textbox", { name: "Prénom Exemple : Jean" }), "Jean");
	await user.type(screen.getByRole("textbox", { name: "Adresse e-mail Exemple : jean.dupont@gmail.com" }), "toto@msn.fr");
	await user.type(screen.getByRole("textbox", { name: "Numéro de téléphone Exemple : 0606060606" }), "0606060606");
	await user.selectOptions(screen.getByRole("combobox", { name: "Âge Exemple : 18 ans" }), "19 ans");
	await user.type(screen.getByRole("combobox", { name: "Ville Exemples : Paris, Béziers…" }), "Paris");
	await user.click(await screen.findByText("Paris 15e Arrondissement (75015)"));
	await user.click(screen.getByRole("button", { name: "Envoyer la demande" }));
}
