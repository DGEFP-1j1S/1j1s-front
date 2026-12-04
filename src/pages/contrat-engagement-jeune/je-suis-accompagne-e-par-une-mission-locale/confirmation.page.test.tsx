import "~/test-utils";

import { render, screen } from "@testing-library/react";

import { mockUseRouter } from "~/client/components/useRouter.mock";
import { mockSmallScreen } from "~/client/components/window.mock";
import { DependenciesProvider } from "~/client/context/dependenciesContainer.context";
import { aManualAnalyticsService } from "~/client/services/analytics/analytics.service.fixture";
import PageCEJAccompagneParMissionLocaleConfirmation
	from "~/pages/contrat-engagement-jeune/je-suis-accompagne-e-par-une-mission-locale/confirmation.page";

describe("Page CEJ accompagné par une Mission Locale - confirmation", () => {
	describe("<PageCEJAccompagneParMissionLocaleConfirmation />", () => {
		function renderPage() {
			return render(
				<DependenciesProvider analyticsService={aManualAnalyticsService()}>
					<PageCEJAccompagneParMissionLocaleConfirmation />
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

		it("affiche la confirmation de la demande", () => {
			// GIVEN
			// WHEN
			renderPage();

			// THEN
			expect(screen.getByRole("heading", { level: 2, name: "Confirmation Étape 2 sur 2" })).toBeVisible();
			expect(screen.getByRole("heading", { level: 3, name: "Votre demande a bien été transmise." })).toBeVisible();
			expect(screen.getByText("Un conseiller de la Mission Locale la plus proche de chez vous va vous contacter.")).toBeVisible();
		});

		it("affiche un lien de retour à l’accueil", () => {
			// GIVEN
			// WHEN
			renderPage();

			// THEN
			expect(screen.getByRole("link", { name: "Retour à l’accueil" })).toHaveAttribute("href", "/");
		});
	});
});
