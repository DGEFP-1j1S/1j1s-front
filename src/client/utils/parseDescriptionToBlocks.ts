export type DescriptionBlock =
	| { type: 'paragraph', lines: string[] }
	| { type: 'list', items: string[] }
	| { type: 'orderedList', items: string[], start: number };

const LIST_ITEM_REGEX = /^[-•*–]\s+(.*)$/;
const ORDERED_LIST_ITEM_REGEX = /^(\d{1,2})[.)]\s+(.*)$/;
const INDENTED_LINE_REGEX = /^(?:\t| {2,})\S/;
const END_OF_SENTENCE_REGEX = /[.!?;:…»)]$/;

export function parseDescriptionToBlocks(description?: string): DescriptionBlock[] {
	if (!description) {
		return [];
	}

	const blocks: DescriptionBlock[] = [];
	let currentBlock: DescriptionBlock | undefined;

	function closeCurrentBlock() {
		if (currentBlock) {
			blocks.push(currentBlock);
			currentBlock = undefined;
		}
	}

	function appendToLastItem(items: string[], line: string) {
		items[items.length - 1] += ` ${line}`;
	}

	for (const rawLine of description.split(/\r?\n/)) {
		const line = rawLine.trim();

		if (!line) {
			closeCurrentBlock();
			continue;
		}

		const listItem = LIST_ITEM_REGEX.exec(line);
		const orderedListItem = ORDERED_LIST_ITEM_REGEX.exec(line);

		if (listItem) {
			if (currentBlock?.type !== 'list') {
				closeCurrentBlock();
				currentBlock = { items: [], type: 'list' };
			}
			currentBlock.items.push(listItem[1]);
		} else if (orderedListItem) {
			if (currentBlock?.type !== 'orderedList') {
				closeCurrentBlock();
				currentBlock = { items: [], start: Number(orderedListItem[1]), type: 'orderedList' };
			}
			currentBlock.items.push(orderedListItem[2]);
		} else if (currentBlock && currentBlock.type !== 'paragraph' && INDENTED_LINE_REGEX.test(rawLine)) {
			appendToLastItem(currentBlock.items, line);
		} else if (currentBlock?.type === 'orderedList' && !END_OF_SENTENCE_REGEX.test(currentBlock.items[currentBlock.items.length - 1])) {
			appendToLastItem(currentBlock.items, line);
		} else {
			if (currentBlock?.type !== 'paragraph') {
				closeCurrentBlock();
				currentBlock = { lines: [], type: 'paragraph' };
			}
			currentBlock.lines.push(line);
		}
	}
	closeCurrentBlock();

	return blocks;
}
