import { describe, expect, it } from 'vitest';
import {
	BODY_FALLBACK,
	STORY_BLOCK_TYPES,
	STORY_FIGURE_LAYOUTS,
	STORY_FIGURE_PICTURES,
	hasStory,
	isEmptyStoryBlock,
	renderStory,
	type StoryBlock
} from './story.js';

const text = (value: string): StoryBlock => ({ type: 'text', text: value });
const figure = (count: number): StoryBlock => ({
	type: 'figure',
	images: Array.from({ length: count }, (_, index) => ({ url: `/p/${index}.png` })),
	caption: null,
	layout: 'left'
});

describe('the story vocabulary', () => {
	it('names two block types and four figure layouts, in display order', () => {
		expect(STORY_BLOCK_TYPES).toEqual(['text', 'figure']);
		expect(STORY_FIGURE_LAYOUTS).toEqual(['left', 'right', 'pair', 'wide']);
	});

	it('only the pair draws a second picture', () => {
		expect(STORY_FIGURE_PICTURES).toEqual({ left: 1, right: 1, pair: 2, wide: 1 });
	});
});

describe('isEmptyStoryBlock', () => {
	it('is a blank run of text or a figure with no picture', () => {
		expect(isEmptyStoryBlock(text('  \n'))).toBe(true);
		expect(isEmptyStoryBlock(text('a'))).toBe(false);
		expect(isEmptyStoryBlock(figure(0))).toBe(true);
		expect(isEmptyStoryBlock(figure(1))).toBe(false);
	});
});

describe('hasStory', () => {
	it('is a block that draws, or a body', () => {
		expect(hasStory([text('a')], null)).toBe(true);
		expect(hasStory([], 'body')).toBe(true);
		expect(hasStory(null, 'body')).toBe(true);
	});

	it('is false for nothing, blank text and blocks that draw nothing', () => {
		expect(hasStory([], null)).toBe(false);
		expect(hasStory(undefined, '   ')).toBe(false);
		expect(hasStory([text(''), figure(0)], '')).toBe(false);
	});
});

describe('renderStory', () => {
	it('keeps the blocks in order, each with its stored index', () => {
		const story = [text('a'), figure(1), text('b')];
		expect(renderStory(story, null)).toEqual(story.map((block, index) => ({ index, block })));
	});

	it('leaves out a block that draws nothing without renumbering its neighbours', () => {
		const sections = renderStory([text(''), text('b'), figure(0), figure(2)], null);
		expect(sections.map((section) => section.index)).toEqual([1, 3]);
	});

	it('keeps the empty ones for an editing host', () => {
		const sections = renderStory([text(''), text('b')], null, { keepEmpty: true });
		expect(sections.map((section) => section.index)).toEqual([0, 1]);
	});

	it('wins over the body when it draws anything', () => {
		expect(renderStory([text('a')], 'the body')).toEqual([{ index: 0, block: text('a') }]);
	});

	it('reads a story-less project’s body as one text block, addressed as the body', () => {
		expect(renderStory([], 'the body')).toEqual([
			{ index: BODY_FALLBACK, block: text('the body') }
		]);
		expect(renderStory(null, 'the body')).toHaveLength(1);
	});

	it('falls back to the body even when the story holds only empty blocks, editing or not', () => {
		expect(renderStory([text('')], 'the body')[0].index).toBe(BODY_FALLBACK);
		expect(renderStory([text('')], 'the body', { keepEmpty: true })[0].index).toBe(BODY_FALLBACK);
	});

	it('is empty with neither', () => {
		expect(renderStory([], null)).toEqual([]);
		expect(renderStory(undefined, '  ')).toEqual([]);
	});
});
