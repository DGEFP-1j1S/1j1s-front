import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React, { useState } from 'react';

import { KeyBoard } from '~/client/components/keyboard/keyboard.enum';
import { ComboboxMultiple } from '~/client/components/ui/Form/Combobox/ComboboxMultiple/ComboboxMultiple';

function ComboboxMultipleAvecEtat({ onChange = vi.fn(), valeursInitiales = [] as Array<string>, nombreSuggestions = undefined as number | undefined }) {
	const [value, setValue] = useState(valeursInitiales);
	const [inputValue, setInputValue] = useState('');
	return (
		<>
			<label htmlFor="ville">Ville</label>
			<ComboboxMultiple
				id="ville"
				optionsAriaLabel="villes"
				value={value}
				onChange={(optionValue) => {
					onChange(optionValue);
					setValue((precedent) => precedent.includes(optionValue)
						? precedent.filter((valeur) => valeur !== optionValue)
						: [...precedent, optionValue]);
				}}
				inputValue={inputValue}
				onInputValueChange={setInputValue}
				nombreSuggestions={nombreSuggestions}
				messagePasDeResultat="Aucune ville trouvée">
				<ComboboxMultiple.Option value="paris">Paris</ComboboxMultiple.Option>
				<ComboboxMultiple.Option value="lyon">Lyon</ComboboxMultiple.Option>
				<ComboboxMultiple.Option value="lille">Lille</ComboboxMultiple.Option>
			</ComboboxMultiple>
		</>
	);
}

describe('<ComboboxMultiple />', () => {
	describe('champ de recherche', () => {
		it('est décrit par l‘aide à la navigation', () => {
			render(<ComboboxMultipleAvecEtat />);

			expect(screen.getByRole('textbox', { name: 'Ville' })).toHaveAccessibleDescription('Utilisez la tabulation ou les touches flèches pour naviguer dans la liste des suggestions');
		});
	});

	describe('liste des suggestions', () => {
		it('est fermée par défaut', () => {
			render(<ComboboxMultipleAvecEtat />);

			const listbox = screen.getByRole('listbox', { hidden: true });

			expect(listbox).toHaveAttribute('aria-multiselectable', 'true');
			expect(listbox).not.toBeVisible();
		});

		it('s‘ouvre quand l‘utilisateur tape, en gardant le focus dans le champ', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat />);

			const champ = screen.getByRole('textbox', { name: 'Ville' });
			await user.type(champ, 'pa');

			expect(champ).toHaveValue('pa');
			expect(champ).toHaveFocus();
			expect(screen.getByRole('listbox', { name: 'villes' })).toBeVisible();
		});

		it('s‘ouvre au clic sur le champ', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat />);

			await user.click(screen.getByRole('textbox', { name: 'Ville' }));

			expect(screen.getByRole('listbox', { name: 'villes' })).toBeVisible();
		});

		it('s‘ouvre avec la flèche bas et donne le focus à la première option', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat />);

			await user.tab();
			await user.keyboard(`{${KeyBoard.ARROW_DOWN}}`);

			expect(screen.getByRole('listbox', { name: 'villes' })).toBeVisible();
			expect(screen.getByRole('option', { name: 'Paris' })).toHaveFocus();
		});

		it('se ferme avec Échap, sans toucher au focus quand il est dans le champ', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat />);

			const champ = screen.getByRole('textbox', { name: 'Ville' });
			await user.type(champ, 'pa');
			await user.keyboard(`{${KeyBoard.ESCAPE}}`);

			expect(screen.getByRole('listbox', { hidden: true })).not.toBeVisible();
			expect(champ).toHaveFocus();
		});

		it('se ferme avec Échap depuis une option et redonne le focus au champ', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat />);

			await user.type(screen.getByRole('textbox', { name: 'Ville' }), 'pa');
			await user.keyboard(`{${KeyBoard.ARROW_DOWN}}{${KeyBoard.ESCAPE}}`);

			expect(screen.getByRole('listbox', { hidden: true })).not.toBeVisible();
			expect(screen.getByRole('textbox', { name: 'Ville' })).toHaveFocus();
		});

		it('se ferme quand le focus quitte le champ', async () => {
			const user = userEvent.setup();
			render(<><ComboboxMultipleAvecEtat /><button>ailleurs</button></>);

			await user.type(screen.getByRole('textbox', { name: 'Ville' }), 'pa');
			await user.click(screen.getByRole('button', { name: 'ailleurs' }));

			expect(screen.getByRole('listbox', { hidden: true })).not.toBeVisible();
		});

		it('vide la saisie quand le focus quitte le champ, sans toucher aux options cochées', async () => {
			const user = userEvent.setup();
			render(<><ComboboxMultipleAvecEtat valeursInitiales={['lyon']} /><button>ailleurs</button></>);

			const champ = screen.getByRole('textbox', { name: 'Ville' });
			await user.type(champ, 'pa');
			await user.click(screen.getByRole('button', { name: 'ailleurs' }));

			expect(champ).toHaveValue('');
			expect(screen.getByRole('option', { hidden: true, name: 'Lyon' })).toHaveAttribute('aria-selected', 'true');
		});

		it('reste ouverte quand le focus passe du champ à une option', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat />);

			await user.type(screen.getByRole('textbox', { name: 'Ville' }), 'pa');
			await user.tab();

			expect(screen.getByRole('option', { name: 'Paris' })).toHaveFocus();
			expect(screen.getByRole('listbox', { name: 'villes' })).toBeVisible();
		});
	});

	describe('options', () => {
		it('indiquent explicitement si elles sont cochées ou non', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat valeursInitiales={['lyon']} />);

			await user.click(screen.getByRole('textbox', { name: 'Ville' }));

			expect(screen.getByRole('option', { name: 'Lyon' })).toHaveAttribute('aria-selected', 'true');
			expect(screen.getByRole('option', { name: 'Paris' })).toHaveAttribute('aria-selected', 'false');
		});

		it('gardent leur ordre quand on en coche une', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat />);

			await user.click(screen.getByRole('textbox', { name: 'Ville' }));
			await user.click(screen.getByRole('option', { name: 'Lille' }));

			expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Paris', 'Lyon', 'Lille']);
		});

		it('au clic, transmettent leur valeur et laissent la liste ouverte ainsi que la saisie', async () => {
			const user = userEvent.setup();
			const onChange = vi.fn();
			render(<ComboboxMultipleAvecEtat onChange={onChange} />);

			const champ = screen.getByRole('textbox', { name: 'Ville' });
			await user.type(champ, 'pa');
			await user.click(screen.getByRole('option', { name: 'Paris' }));

			expect(onChange).toHaveBeenCalledWith('paris');
			expect(screen.getByRole('option', { name: 'Paris' })).toHaveAttribute('aria-selected', 'true');
			expect(screen.getByRole('listbox', { name: 'villes' })).toBeVisible();
			expect(champ).toHaveValue('pa');
		});

		it('se décochent au clic quand elles sont cochées', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat valeursInitiales={['paris']} />);

			await user.click(screen.getByRole('textbox', { name: 'Ville' }));
			await user.click(screen.getByRole('option', { name: 'Paris' }));

			expect(screen.getByRole('option', { name: 'Paris' })).toHaveAttribute('aria-selected', 'false');
		});
	});

	describe('navigation au clavier dans la liste', () => {
		it('ne place qu‘une seule option dans l‘ordre de tabulation, la première par défaut', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat />);

			await user.click(screen.getByRole('textbox', { name: 'Ville' }));

			expect(screen.getByRole('option', { name: 'Paris' })).toHaveAttribute('tabindex', '0');
			expect(screen.getByRole('option', { name: 'Lyon' })).toHaveAttribute('tabindex', '-1');
			expect(screen.getByRole('option', { name: 'Lille' })).toHaveAttribute('tabindex', '-1');
		});

		it('la touche Tab depuis le champ donne le focus à l‘option tabulable', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat />);

			await user.type(screen.getByRole('textbox', { name: 'Ville' }), 'l');
			await user.tab();

			expect(screen.getByRole('option', { name: 'Paris' })).toHaveFocus();
		});

		it('la flèche bas donne le focus à l‘option suivante et lui transfère l‘ordre de tabulation', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat />);

			await user.type(screen.getByRole('textbox', { name: 'Ville' }), 'l');
			await user.keyboard(`{${KeyBoard.ARROW_DOWN}}{${KeyBoard.ARROW_DOWN}}`);

			expect(screen.getByRole('option', { name: 'Lyon' })).toHaveFocus();
			expect(screen.getByRole('option', { name: 'Lyon' })).toHaveAttribute('tabindex', '0');
			expect(screen.getByRole('option', { name: 'Paris' })).toHaveAttribute('tabindex', '-1');
		});

		it('la flèche bas reste sur la dernière option', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat />);

			await user.type(screen.getByRole('textbox', { name: 'Ville' }), 'l');
			await user.keyboard(`{${KeyBoard.ARROW_DOWN}}{${KeyBoard.END}}{${KeyBoard.ARROW_DOWN}}`);

			expect(screen.getByRole('option', { name: 'Lille' })).toHaveFocus();
		});

		it('la flèche haut donne le focus à l‘option précédente, puis au champ depuis la première option', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat />);

			const champ = screen.getByRole('textbox', { name: 'Ville' });
			await user.type(champ, 'l');
			await user.keyboard(`{${KeyBoard.ARROW_DOWN}}{${KeyBoard.ARROW_DOWN}}{${KeyBoard.ARROW_UP}}`);

			expect(screen.getByRole('option', { name: 'Paris' })).toHaveFocus();

			await user.keyboard(`{${KeyBoard.ARROW_UP}}`);

			expect(champ).toHaveFocus();
		});

		it('Début et Fin donnent le focus à la première et à la dernière option', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat />);

			await user.type(screen.getByRole('textbox', { name: 'Ville' }), 'l');
			await user.keyboard(`{${KeyBoard.ARROW_DOWN}}{${KeyBoard.END}}`);

			expect(screen.getByRole('option', { name: 'Lille' })).toHaveFocus();

			await user.keyboard(`{${KeyBoard.HOME}}`);

			expect(screen.getByRole('option', { name: 'Paris' })).toHaveFocus();
		});

		it('Entrée coche l‘option qui a le focus sans soumettre le formulaire', async () => {
			const user = userEvent.setup();
			const onSubmit = vi.fn((event) => event.preventDefault());
			render(<form onSubmit={onSubmit}><ComboboxMultipleAvecEtat /></form>);

			await user.type(screen.getByRole('textbox', { name: 'Ville' }), 'l');
			await user.keyboard(`{${KeyBoard.ARROW_DOWN}}{${KeyBoard.ARROW_DOWN}}{${KeyBoard.ENTER}}`);

			expect(screen.getByRole('option', { name: 'Lyon' })).toHaveAttribute('aria-selected', 'true');
			expect(screen.getByRole('option', { name: 'Lyon' })).toHaveFocus();
			expect(onSubmit).not.toHaveBeenCalled();
		});

		it('Espace coche puis décoche l‘option qui a le focus', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat />);

			await user.type(screen.getByRole('textbox', { name: 'Ville' }), 'l');
			await user.keyboard(`{${KeyBoard.ARROW_DOWN}}{${KeyBoard.SPACE}}`);

			expect(screen.getByRole('option', { name: 'Paris' })).toHaveAttribute('aria-selected', 'true');

			await user.keyboard(`{${KeyBoard.SPACE}}`);

			expect(screen.getByRole('option', { name: 'Paris' })).toHaveAttribute('aria-selected', 'false');
		});

		it('Tab depuis une option sort de la liste et la ferme', async () => {
			const user = userEvent.setup();
			render(<><ComboboxMultipleAvecEtat /><button>ailleurs</button></>);

			await user.type(screen.getByRole('textbox', { name: 'Ville' }), 'l');
			await user.keyboard(`{${KeyBoard.ARROW_DOWN}}{${KeyBoard.ARROW_DOWN}}`);
			await user.tab();

			expect(screen.getByRole('button', { name: 'ailleurs' })).toHaveFocus();
			expect(screen.getByRole('listbox', { hidden: true })).not.toBeVisible();
		});

		it('sans option qui a le focus, Entrée dans le champ soumet le formulaire', async () => {
			const user = userEvent.setup();
			const onSubmit = vi.fn((event) => event.preventDefault());
			render(<form onSubmit={onSubmit}><ComboboxMultipleAvecEtat /></form>);

			await user.type(screen.getByRole('textbox', { name: 'Ville' }), 'pa');
			await user.keyboard(`{${KeyBoard.ENTER}}`);

			expect(onSubmit).toHaveBeenCalledTimes(1);
		});
	});

	describe('annonce du nombre de suggestions', () => {
		it('annonce le nombre de suggestions quand la liste est ouverte', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat nombreSuggestions={3} />);

			await user.click(screen.getByRole('textbox', { name: 'Ville' }));

			expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
			expect(screen.getByRole('status')).toHaveTextContent('3 suggestions disponibles');
		});

		it('n‘annonce rien tant que le nombre de suggestions est inconnu', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat nombreSuggestions={undefined} />);

			await user.click(screen.getByRole('textbox', { name: 'Ville' }));

			expect(screen.queryByText(/suggestions? disponibles?/)).not.toBeInTheDocument();
		});

		it('annonce le nombre de suggestions dès l‘arrivée dans le champ, liste fermée', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat nombreSuggestions={3} />);

			await user.tab();

			expect(screen.getByRole('listbox', { hidden: true })).not.toBeVisible();
			expect(screen.getByRole('status')).toHaveTextContent('3 suggestions disponibles');
		});

		it('n‘annonce rien tant que le champ n‘a pas le focus', () => {
			render(<ComboboxMultipleAvecEtat nombreSuggestions={3} />);

			expect(screen.queryByText(/suggestions? disponibles?/)).not.toBeInTheDocument();
		});

		it('affiche le message d‘absence de résultat quand une saisie ne donne aucune suggestion', async () => {
			const user = userEvent.setup();
			render(<ComboboxMultipleAvecEtat nombreSuggestions={0} />);

			await user.type(screen.getByRole('textbox', { name: 'Ville' }), 'zzz');

			expect(screen.getByText('Aucune ville trouvée')).toBeVisible();
			expect(screen.getByRole('status')).toHaveTextContent('Aucune ville trouvée');
		});
	});
});
