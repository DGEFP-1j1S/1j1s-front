import { parseDescriptionToBlocks } from '~/client/utils/parseDescriptionToBlocks';

describe('parseDescriptionToBlocks', () => {
	it('retourne une liste vide quand la description est absente ou vide', () => {
		expect(parseDescriptionToBlocks(undefined)).toEqual([]);
		expect(parseDescriptionToBlocks('')).toEqual([]);
		expect(parseDescriptionToBlocks('  \n \n')).toEqual([]);
	});

	it('regroupe les lignes consécutives en un paragraphe', () => {
		const blocks = parseDescriptionToBlocks('Première ligne\nDeuxième ligne');

		expect(blocks).toEqual([{ lines: ['Première ligne', 'Deuxième ligne'], type: 'paragraph' }]);
	});

	it('sépare les paragraphes par une ligne vide', () => {
		const blocks = parseDescriptionToBlocks('Premier paragraphe\n\n\nSecond paragraphe');

		expect(blocks).toEqual([
			{ lines: ['Premier paragraphe'], type: 'paragraph' },
			{ lines: ['Second paragraphe'], type: 'paragraph' },
		]);
	});

	it('transforme les lignes à puces en liste, à la suite du paragraphe qui les introduit', () => {
		const blocks = parseDescriptionToBlocks('Vos missions principales: \n- Service au comptoir \n- Entretien de la verrerie\n \nVous travaillez le weekend.');

		expect(blocks).toEqual([
			{ lines: ['Vos missions principales:'], type: 'paragraph' },
			{ items: ['Service au comptoir', 'Entretien de la verrerie'], type: 'list' },
			{ lines: ['Vous travaillez le weekend.'], type: 'paragraph' },
		]);
	});

	it.each(['-', '•', '*', '–'])('reconnaît la puce « %s »', (puce) => {
		const blocks = parseDescriptionToBlocks(`${puce} Premier élément\n${puce} Second élément`);

		expect(blocks).toEqual([{ items: ['Premier élément', 'Second élément'], type: 'list' }]);
	});

	it('ne considère pas un tiret collé au mot comme une puce', () => {
		const blocks = parseDescriptionToBlocks('-5 degrés\nPeut-être');

		expect(blocks).toEqual([{ lines: ['-5 degrés', 'Peut-être'], type: 'paragraph' }]);
	});

	it('termine la liste dès qu‘une ligne sans puce apparaît', () => {
		const blocks = parseDescriptionToBlocks('- Un\nSuite\n- Deux');

		expect(blocks).toEqual([
			{ items: ['Un'], type: 'list' },
			{ lines: ['Suite'], type: 'paragraph' },
			{ items: ['Deux'], type: 'list' },
		]);
	});

	it('rattache une ligne indentée à la puce qui la précède', () => {
		const blocks = parseDescriptionToBlocks(' • Faire connaître les activités dans\n   votre quartier \n • Sensibiliser vos voisins\n\nFin');

		expect(blocks).toEqual([
			{ items: ['Faire connaître les activités dans votre quartier', 'Sensibiliser vos voisins'], type: 'list' },
			{ lines: ['Fin'], type: 'paragraph' },
		]);
	});

	it('ne rattache pas une ligne indentée à un paragraphe', () => {
		const blocks = parseDescriptionToBlocks('Introduction\n   suite');

		expect(blocks).toEqual([{ lines: ['Introduction', 'suite'], type: 'paragraph' }]);
	});

	describe('listes numérotées', () => {
		it.each(['1.', '1)'])('reconnaît les items numérotés avec « %s »', (marqueur) => {
			const blocks = parseDescriptionToBlocks(`Le message :\n${marqueur} Premier.\n${marqueur.replace('1', '2')} Second.`);

			expect(blocks).toEqual([
				{ lines: ['Le message :'], type: 'paragraph' },
				{ items: ['Premier.', 'Second.'], start: 1, type: 'orderedList' },
			]);
		});

		it('conserve le numéro de départ', () => {
			const blocks = parseDescriptionToBlocks('3. Troisième.\n4. Quatrième.');

			expect(blocks).toEqual([{ items: ['Troisième.', 'Quatrième.'], start: 3, type: 'orderedList' }]);
		});

		it('rattache à son item une ligne non indentée quand la phrase n‘est pas terminée', () => {
			const blocks = parseDescriptionToBlocks('1. Pour répondre aux modes de consommation, des ressources sont\nmassivement extraites.\n2. Les populations sont écartées.\nCeux qui défendent leurs terres subissent menaces,\npressions ou violences.');

			expect(blocks).toEqual([{
				items: [
					'Pour répondre aux modes de consommation, des ressources sont massivement extraites.',
					'Les populations sont écartées.',
				],
				start: 1,
				type: 'orderedList',
			}, { lines: ['Ceux qui défendent leurs terres subissent menaces,', 'pressions ou violences.'], type: 'paragraph' }]);
		});

		it('ne confond pas une année en début de ligne avec un item', () => {
			const blocks = parseDescriptionToBlocks('2026. Une grande année');

			expect(blocks).toEqual([{ lines: ['2026. Une grande année'], type: 'paragraph' }]);
		});

		it('sépare une liste numérotée et une liste à puces consécutives', () => {
			const blocks = parseDescriptionToBlocks('1. Un.\n- Deux');

			expect(blocks).toEqual([
				{ items: ['Un.'], start: 1, type: 'orderedList' },
				{ items: ['Deux'], type: 'list' },
			]);
		});
	});
});
