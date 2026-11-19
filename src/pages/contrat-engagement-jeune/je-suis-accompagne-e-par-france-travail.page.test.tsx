import '~/test-utils';

import { render, screen } from '@testing-library/react';

import { mockUseRouter } from '~/client/components/useRouter.mock';
import { mockSmallScreen } from '~/client/components/window.mock';
import { DependenciesProvider } from '~/client/context/dependenciesContainer.context';
import { aManualAnalyticsService } from '~/client/services/analytics/analytics.service.fixture';
import PageCEJAccompagneParFranceTravail from "~/pages/contrat-engagement-jeune/je-suis-accompagne-e-par-france-travail.page";

describe("<PageCEJAccompagneParFranceTravail />", () => {
	it("doit rendre du HTML respectant la specification", () => {
		mockUseRouter({});
		mockSmallScreen();

		const { container } = render(
			<DependenciesProvider analyticsService={aManualAnalyticsService()}>
				<PageCEJAccompagneParFranceTravail />
			</DependenciesProvider>,
		);

		expect(container.outerHTML).toHTMLValidate();
	});

	it("doit être accessible", async () => {
		mockUseRouter({});
		mockSmallScreen();

		const { container } = render(
			<DependenciesProvider analyticsService={aManualAnalyticsService()}>
				<PageCEJAccompagneParFranceTravail />);
			</DependenciesProvider>);

		await expect(container).toBeAccessible();
	});

	it("affiche le titre de la page", () => {
		// GIVEN
		// WHEN
		render(
			<DependenciesProvider analyticsService={aManualAnalyticsService()}>
				<PageCEJAccompagneParFranceTravail />
			</DependenciesProvider>,
		);

		// THEN
		expect(screen.getByRole("heading", { level: 1, name: "Le Contrat d’Engagement Jeune, je me lance !" })).toBeVisible();
	});
});
