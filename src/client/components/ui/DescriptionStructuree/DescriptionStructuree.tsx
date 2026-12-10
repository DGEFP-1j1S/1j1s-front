import React from 'react';

import useSanitize from '~/client/hooks/useSanitize';
import { parseDescriptionToBlocks } from '~/client/utils/parseDescriptionToBlocks';

const HTML_TAG_REGEX = /<[a-z][^>]*>/i;

export function DescriptionStructuree({ description }: { description?: string }) {
	const descriptionSanitized = useSanitize(description);

	if (description && HTML_TAG_REGEX.test(description)) {
		return <div dangerouslySetInnerHTML={{ __html: descriptionSanitized }} />;
	}

	return (
		<>
			{parseDescriptionToBlocks(description).map((block, index) => {
				switch (block.type) {
					case 'list':
						return (
							<ul key={index}>
								{block.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}
							</ul>
						);
					case 'orderedList':
						return (
							<ol key={index} start={block.start}>
								{block.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}
							</ol>
						);
					case 'paragraph':
						return (
							<p key={index}>
								{block.lines.map((line, lineIndex) => (
									<React.Fragment key={lineIndex}>
										{lineIndex > 0 && <br />}
										{line}
									</React.Fragment>
								))}
							</p>
						);
				}
			})}
		</>
	);
}
