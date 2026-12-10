import { render, screen, within } from '@testing-library/react';

import { DescriptionStructuree } from '~/client/components/ui/DescriptionStructuree/DescriptionStructuree';

describe('DescriptionStructuree', () => {
	it('n‘affiche rien quand la description est vide', () => {
		const { container } = render(<DescriptionStructuree description="" />);

		expect(container).toBeEmptyDOMElement();
	});

	it('affiche les lignes à puces sous forme de liste', () => {
		render(<DescriptionStructuree description={'Missions :\n- Premier\n- Second\n\nFin'} />);

		const liste = screen.getByRole('list');
		expect(within(liste).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Premier', 'Second']);
		expect(screen.getByText('Missions :').tagName).toBe('P');
		expect(screen.getByText('Fin').tagName).toBe('P');
	});

	it('conserve les retours à la ligne des lignes sans puce dans un même paragraphe', () => {
		render(<DescriptionStructuree description={'Normes d‘hygiène\nPrévention Sécurité - SST'} />);

		const paragraphe = screen.getByText('Normes d‘hygiène', { exact: false });
		expect(paragraphe).toContainHTML('Normes d‘hygiène<br>Prévention Sécurité - SST');
	});

	it('conserve le rendu HTML nettoyé quand la description contient des balises', () => {
		render(<DescriptionStructuree description="<p>Description en HTML</p>" />);

		expect(screen.getByText('Description en HTML')).toBeVisible();
		expect(screen.queryByRole('list')).not.toBeInTheDocument();
	});

	it('affiche les lignes numérotées sous forme de liste ordonnée', () => {
		render(<DescriptionStructuree description={'Le message :\n1. Premier.\n2. Second.'} />);

		const liste = screen.getByRole('list');
		expect(liste.tagName).toBe('OL');
		expect(within(liste).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Premier.', 'Second.']);
	});
});
