import { describe, expect, it } from 'vitest';
import { sampleStory } from '../../../fixtures.js';
import { entityEdit } from '../../../edit/helpers.js';
import type { StoryBlockEdit } from '../../../content/types.js';
import StoryBody from '../../projects/StoryBody.svelte';
import { AFFORDANCES, fullAdapter, host, labelOf, mountPage, textOf } from '../pages/helpers.js';

const field = entityEdit('projects', 3, 'ca');
/** A host's answer per block: the text of block N, or the caption of figure N. */
const storyFor = (index: number): StoryBlockEdit => ({
	text: field(`story.${index}.text`, { format: 'richtext', label: `Text ${index}` }),
	caption: field(`story.${index}.caption`, { label: `Peu ${index}` })
});
const edit = { body: field('body', { format: 'richtext', label: 'Cos' }), storyFor };

describe('StoryBody, read-only', () => {
	it('draws the blocks in order, and leaves out the one that would draw nothing', () => {
		const { container } = mountPage(StoryBody, { props: { story: sampleStory } });
		const page = host(container);

		const blocks = [...page.querySelectorAll('.story-body > *')];
		// The scoping hash is the compiler's; the names are the component's.
		const names = (block: Element): string =>
			[...block.classList].filter((name) => !name.startsWith('svelte-')).join(' ');
		expect(blocks.map(names)).toEqual([
			'story-text',
			'story-figure left',
			'story-figure pair',
			'story-text'
		]);
		expect(textOf(page, '.story-text h2')).toEqual(['Els esbossos']);
	});

	it('captions a figure that has one, and draws only the pictures its layout holds', () => {
		const { container } = mountPage(StoryBody, { props: { story: sampleStory } });
		const page = host(container);

		expect(textOf(page, 'figcaption')).toEqual(['El primer esbós del gràfic.']);
		expect(page.querySelectorAll('.left .pictures > *')).toHaveLength(1);
		// The fixture's pair stores three; a pair shows two.
		expect(page.querySelectorAll('.pair .pictures > *')).toHaveLength(2);
	});

	it('reads the body as the story of a project that has none', () => {
		const { container } = mountPage(StoryBody, {
			props: { story: [], body: 'Un paràgraf.\n\n## Context\n\nUn altre.' }
		});
		const page = host(container);

		expect(page.querySelectorAll('.story-text')).toHaveLength(1);
		expect(textOf(page, '.story-text h2')).toEqual(['Context']);
	});

	it('renders nothing at all with neither', () => {
		const { container } = mountPage(StoryBody, { props: { story: [], body: null } });
		expect(host(container).querySelector('.story-body')).toBeNull();
	});

	it('renders zero editing affordances, and byte-identically whether or not descriptors are passed', () => {
		const bare = mountPage(StoryBody, { props: { story: sampleStory } });
		const described = mountPage(StoryBody, { props: { story: sampleStory, edit } });

		expect(host(bare.container).querySelectorAll(AFFORDANCES)).toHaveLength(0);
		expect(host(described.container).innerHTML).toBe(host(bare.container).innerHTML);
	});
});

describe('StoryBody, editing', () => {
	it('keeps the empty block, and asks for each block by its stored index', () => {
		const { container } = mountPage(StoryBody, {
			props: { story: sampleStory, edit },
			adapter: fullAdapter()
		});
		const page = host(container);

		// Five stored blocks, five drawn: the empty one is where the editor types.
		expect(page.querySelectorAll('.story-body > *')).toHaveLength(5);
		expect(page.querySelectorAll('.story-text .edit-row button')).toHaveLength(3);
		// Block 1 has a caption; block 2 has none yet and still offers its line.
		expect(
			[...page.querySelectorAll('figcaption')].map((caption) => caption.getAttribute('aria-label'))
		).toEqual(['Peu 1', 'Peu 2']);
	});

	it('edits a story-less project’s one block through the body’s descriptor', () => {
		const { container } = mountPage(StoryBody, {
			props: { story: [], body: 'El cos.', edit: { body: edit.body, storyFor: () => undefined } },
			adapter: fullAdapter()
		});
		const page = host(container);

		expect(page.querySelectorAll('.story-text .edit-row button')).toHaveLength(1);
		expect(labelOf(page, 'figcaption')).toBeNull();
	});
});
