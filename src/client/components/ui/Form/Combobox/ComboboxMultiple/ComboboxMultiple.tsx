import classNames from 'classnames';
import React, {
	createContext,
	FocusEvent,
	KeyboardEvent,
	ReactNode,
	useContext,
	useId,
	useRef,
	useState,
} from 'react';

import { KeyBoard } from '~/client/components/keyboard/keyboard.enum';
import styles from '~/client/components/ui/Form/Select/Select.module.scss';
import { useIsomorphicLayoutEffect } from '~/client/hooks/useIsomorphicLayoutEffect';

export type ComboboxMultipleProps = Omit<React.ComponentPropsWithoutRef<'input'>, 'value' | 'onChange'> & {
	optionsAriaLabel: string
	value: Array<string>
	onChange: (optionValue: string) => void
	inputValue: string
	onInputValueChange: (inputValue: string) => void
	onTouch?: (touched: boolean) => void
	nombreSuggestions?: number
	messagePasDeResultat?: string
};

type ComboboxMultipleContextValue = {
	valeursCochees: Array<string>
	valeurTabulable?: string
	basculer: (optionValue: string) => void
	memoriserOptionActive: (optionValue: string) => void
};

const ComboboxMultipleContext = createContext<ComboboxMultipleContextValue | undefined>(undefined);

const AIDE_NAVIGATION = 'Utilisez la tabulation ou les touches flèches pour naviguer dans la liste des suggestions';

export function ComboboxMultiple({
	optionsAriaLabel,
	value,
	onChange,
	inputValue,
	onInputValueChange,
	onTouch,
	nombreSuggestions,
	messagePasDeResultat,
	onKeyDown: onKeyDownProps,
	'aria-describedby': ariaDescribedby,
	className,
	children,
	...inputProps
}: ComboboxMultipleProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const listboxRef = useRef<HTMLUListElement>(null);
	const listboxId = useId();
	const aideId = useId();
	const [isListOpen, setIsListOpen] = useState(false);
	const [isFocusDansLeChamp, setIsFocusDansLeChamp] = useState(false);
	const [valeurActive, setValeurActive] = useState<string | undefined>(undefined);
	const [focusPremiereOptionDemande, setFocusPremiereOptionDemande] = useState(false);

	const valeursDesOptions = React.Children.toArray(children)
		.filter((enfant): enfant is React.ReactElement<{ value: string }> => React.isValidElement(enfant))
		.map((option) => option.props.value);
	const valeurTabulable = valeurActive && valeursDesOptions.includes(valeurActive) ? valeurActive : valeursDesOptions[0];
	const isListVisible = isListOpen && valeursDesOptions.length > 0;

	function getOptions() {
		return Array.from(listboxRef.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? []);
	}

	useIsomorphicLayoutEffect(function donnerLeFocusALaPremiereOption() {
		if (focusPremiereOptionDemande && isListVisible) {
			getOptions()[0]?.focus();
			setFocusPremiereOptionDemande(false);
		}
	}, [focusPremiereOptionDemande, isListVisible]);

	function fermerLaListe() {
		setIsListOpen(false);
		setFocusPremiereOptionDemande(false);
	}

	function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
		switch (event.key) {
			case KeyBoard.ARROW_DOWN:
			case KeyBoard.IE_ARROW_DOWN:
				event.preventDefault();
				setIsListOpen(true);
				setFocusPremiereOptionDemande(true);
				break;
			case KeyBoard.ESCAPE:
			case KeyBoard.IE_ESCAPE:
				if (isListOpen) event.preventDefault();
				fermerLaListe();
				break;
			default:
				break;
		}
		onKeyDownProps?.(event);
	}

	function onKeyDownListe(event: KeyboardEvent<HTMLUListElement>) {
		const options = getOptions();
		const indexCourant = options.indexOf(event.target as HTMLElement);
		const derniereOption = options.length - 1;

		switch (event.key) {
			case KeyBoard.ARROW_DOWN:
			case KeyBoard.IE_ARROW_DOWN:
				event.preventDefault();
				options[Math.min(indexCourant + 1, derniereOption)]?.focus();
				break;
			case KeyBoard.ARROW_UP:
			case KeyBoard.IE_ARROW_UP:
				event.preventDefault();
				if (indexCourant <= 0) {
					inputRef.current?.focus();
				} else {
					options[indexCourant - 1].focus();
				}
				break;
			case KeyBoard.HOME:
				event.preventDefault();
				options[0]?.focus();
				break;
			case KeyBoard.END:
				event.preventDefault();
				options[derniereOption]?.focus();
				break;
			case KeyBoard.ENTER:
			case KeyBoard.SPACE: {
				event.preventDefault();
				const optionValue = options[indexCourant]?.getAttribute('data-value');
				if (optionValue) onChange(optionValue);
				break;
			}
			case KeyBoard.ESCAPE:
			case KeyBoard.IE_ESCAPE:
				event.preventDefault();
				inputRef.current?.focus();
				fermerLaListe();
				break;
			default:
				break;
		}
	}

	function onBlur(event: FocusEvent<HTMLDivElement>) {
		if (!event.currentTarget.contains(event.relatedTarget)) {
			setIsFocusDansLeChamp(false);
			fermerLaListe();
			if (inputValue) onInputValueChange('');
			onTouch?.(true);
		}
	}

	const aucunResultat = isListOpen && nombreSuggestions === 0 && inputValue !== '';
	const annonceSuggestions = getAnnonceSuggestions();

	function getAnnonceSuggestions() {
		if (!(isListOpen || isFocusDansLeChamp) || nombreSuggestions === undefined) return '';
		if (nombreSuggestions === 0) return aucunResultat ? (messagePasDeResultat ?? '') : '';
		const pluriel = nombreSuggestions > 1 ? 's' : '';
		return `${nombreSuggestions} suggestion${pluriel} disponible${pluriel}`;
	}

	return (
		<ComboboxMultipleContext.Provider value={{
			basculer: onChange,
			memoriserOptionActive: setValeurActive,
			valeurTabulable,
			valeursCochees: value,
		}}>
			<div className={classNames(styles.container, className)} onFocus={() => setIsFocusDansLeChamp(true)} onBlur={onBlur}>
				<input
					type="text"
					className="fr-input text--ellipsis"
					autoComplete="off"
					aria-controls={listboxId}
					aria-describedby={[ariaDescribedby, aideId].filter(Boolean).join(' ')}
					ref={inputRef}
					value={inputValue}
					onChange={(event) => {
						onInputValueChange(event.currentTarget.value);
						setIsListOpen(true);
					}}
					onClick={() => setIsListOpen(true)}
					onKeyDown={onKeyDown}
					{...inputProps} />
				<p id={aideId} hidden>{AIDE_NAVIGATION}</p>
				<ul
					className="fr-pl-0"
					role="listbox"
					aria-multiselectable="true"
					aria-label={optionsAriaLabel}
					id={listboxId}
					ref={listboxRef}
					tabIndex={-1}
					onKeyDown={onKeyDownListe}
					hidden={!isListVisible}>
					{children}
				</ul>
				<div role="status" aria-live="polite" aria-atomic="true">
					{annonceSuggestions && <p className={aucunResultat ? 'fr-mt-1w fr-mb-0' : 'fr-sr-only'}>{annonceSuggestions}</p>}
				</div>
			</div>
		</ComboboxMultipleContext.Provider>
	);
}

type ComboboxMultipleOptionProps = {
	value: string
	children: ReactNode
};

function ComboboxMultipleOption({ value, children }: ComboboxMultipleOptionProps) {
	const contexte = useContext(ComboboxMultipleContext);
	if (!contexte) throw new Error('ComboboxMultiple.Option doit être utilisé dans un ComboboxMultiple');

	return (
		<li
			className="fr-m-1v"
			role="option"
			aria-selected={contexte.valeursCochees.includes(value)}
			data-value={value}
			tabIndex={contexte.valeurTabulable === value ? 0 : -1}
			onFocus={() => contexte.memoriserOptionActive(value)}
			onClick={() => contexte.basculer(value)}>
			{children}
		</li>
	);
}

ComboboxMultiple.Option = ComboboxMultipleOption;
