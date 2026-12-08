export type DescriptionBlock =
	| { type: 'paragraph', lines: string[] }
	| { type: 'list', items: string[] };

const LIST_ITEM_REGEX = /^[-•*–]\s+(.*)$/;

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

	for (const rawLine of description.split(/\r?\n/)) {
		const line = rawLine.trim();

		if (!line) {
			closeCurrentBlock();
			continue;
		}

		const listItem = LIST_ITEM_REGEX.exec(line);
		if (listItem) {
			if (currentBlock?.type !== 'list') {
				closeCurrentBlock();
				currentBlock = { items: [], type: 'list' };
			}
			currentBlock.items.push(listItem[1]);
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
