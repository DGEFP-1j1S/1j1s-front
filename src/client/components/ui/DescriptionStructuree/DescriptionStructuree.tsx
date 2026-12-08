import React from 'react';

import { parseDescriptionToBlocks } from '~/client/utils/parseDescriptionToBlocks';

export function DescriptionStructuree({ description }: { description?: string }) {
	return (
		<>
			{parseDescriptionToBlocks(description).map((block, index) => block.type === 'list'
				? (
					<ul key={index}>
						{block.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}
					</ul>
				)
				: (
					<p key={index}>
						{block.lines.map((line, lineIndex) => (
							<React.Fragment key={lineIndex}>
								{lineIndex > 0 && <br />}
								{line}
							</React.Fragment>
						))}
					</p>
				),
			)}
		</>
	);
}
