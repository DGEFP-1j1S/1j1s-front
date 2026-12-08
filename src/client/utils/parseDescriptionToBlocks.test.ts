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
});
