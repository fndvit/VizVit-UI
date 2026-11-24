/**
 * A project's STORY — its «behind the scenes» page — as an ordered list of
 * blocks: a run of text, or a figure of one or more pictures with a caption.
 * The website stores the list as one jsonb column (`projects.story`), each
 * localized member already resolved to one locale by the time it gets here.
 *
 * `projects.body` (the mini-format: `## ` headings, paragraphs, `**bold**`)
 * cannot hold a picture, which is why the story exists; a `text` block keeps
 * that same mini-format, so `RichText` renders it unchanged. A project with
 * no story but a body still has a page: the body reads as one text block
 * (`renderStory`), until its story is written.
 *
 * Component-free on purpose — `./contract` re-exports it for a host's
 * schema, its `+page.server.ts` and a CMS's record form alike.
 */

/** The kinds of block a story holds — a host's enum and the store's check derive from this. */
export const STORY_BLOCK_TYPES = ['text', 'figure'] as const;
export type StoryBlockType = (typeof STORY_BLOCK_TYPES)[number];

/**
 * How a figure sits in the story's column: held to the `left` or the
 * `right` edge at part of the width, two pictures side by side (`pair`, the
 * second set a little lower), or the full width (`wide`). In DISPLAY ORDER:
 * a select offers them so, and a new figure takes the first.
 */
export const STORY_FIGURE_LAYOUTS = ['left', 'right', 'pair', 'wide'] as const;
export type StoryFigureLayout = (typeof STORY_FIGURE_LAYOUTS)[number];

/** One picture of a figure. Decorative on its own: the caption carries the meaning. */
export interface StoryImage {
	url: string;
}

/** A run of text, in the mini-format `RichText` renders. */
export interface StoryTextBlock {
	type: 'text';
	text: string;
}

/** One or more pictures, with what they show. */
export interface StoryFigureBlock {
	type: 'figure';
	images: StoryImage[];
	caption: string | null;
	layout: StoryFigureLayout;
}

export type StoryBlock = StoryTextBlock | StoryFigureBlock;

/**
 * One block as the page draws it, with WHERE it came from: its position in
 * the stored list — what an edit descriptor addresses (`storyFor(index)`) —
 * or `BODY_FALLBACK` for the one block a story-less project's body reads as,
 * which edits through the body's own descriptor.
 */
export interface StorySection {
	index: number;
	block: StoryBlock;
}

/** The `index` of the block that is really `projects.body`. */
export const BODY_FALLBACK = -1;

const hasText = (value: string | null | undefined): value is string =>
	typeof value === 'string' && value.trim() !== '';

/** Would this block draw anything? An empty run of text and a figure with no picture do not. */
export function isEmptyStoryBlock(block: StoryBlock): boolean {
	return block.type === 'text' ? !hasText(block.text) : block.images.length === 0;
}

/**
 * Does this project have a page of its own? ONE owner of the rule the
 * website also answers in SQL (`has_story`): a story with at least one block
 * that draws, or a body.
 */
export function hasStory(
	story: readonly StoryBlock[] | null | undefined,
	body: string | null | undefined
): boolean {
	return (story ?? []).some((block) => !isEmptyStoryBlock(block)) || hasText(body);
}

/**
 * The story as the page draws it. Blocks that would draw nothing are left
 * out — their neighbours keep their STORED index, so an edit still lands on
 * the right one — unless `keepEmpty` (an editing host: an empty block is
 * where the editor types). With nothing left, the body stands in as one text
 * block; with neither, the list is empty.
 */
export function renderStory(
	story: readonly StoryBlock[] | null | undefined,
	body: string | null | undefined,
	options: { keepEmpty?: boolean } = {}
): StorySection[] {
	const sections = (story ?? [])
		.map((block, index): StorySection => ({ index, block }))
		.filter(({ block }) => options.keepEmpty || !isEmptyStoryBlock(block));
	// The fallback asks about what DRAWS, not about what was kept: a story of
	// empty blocks only is still no story, and an editor must reach the body.
	if (hasStory(story, null)) return sections;
	if (hasText(body)) return [{ index: BODY_FALLBACK, block: { type: 'text', text: body } }];
	return sections;
}

/** How many pictures of a figure each layout draws; the rest are kept in the store, not shown. */
export const STORY_FIGURE_PICTURES = {
	left: 1,
	right: 1,
	pair: 2,
	wide: 1
} as const satisfies Record<StoryFigureLayout, number>;
