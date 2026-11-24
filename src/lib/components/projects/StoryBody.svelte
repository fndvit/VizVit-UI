<script lang="ts">
	import { getEditAdapter } from '../../edit/context.js';
	import Editable from '../../edit/Editable.svelte';
	import {
		BODY_FALLBACK,
		STORY_FIGURE_PICTURES,
		renderStory,
		type StoryBlock
	} from '../../content/story.js';
	import type { ProjectArticleEdit } from '../../content/types.js';
	import CardMedia from '../ui/CardMedia.svelte';
	import RichText from '../ui/RichText.svelte';

	/**
	 * A project's story, block by block: a run of text through `RichText`
	 * (the mini-format, as the body always was), a figure as one or two
	 * pictures with their caption, each figure held where its `layout` says —
	 * the left edge, the right, a pair set off from each other, or the whole
	 * width — so the pictures step down the page instead of stacking in a
	 * column. On a narrow screen every figure takes the width.
	 *
	 * What it draws is `renderStory`'s answer: blocks that would draw nothing
	 * are left out, and a story-less project's `body` reads as one text block.
	 * An editing host keeps the empty blocks (that is where the editor
	 * types) and each block asks `edit.storyFor` by its STORED index; the
	 * body's block edits through `edit.body`. Pictures, layout and the list's
	 * structure are the record form's.
	 *
	 * The pictures are decorative (`alt=""`): the caption beside them carries
	 * the meaning, the rule `ImageCollage` follows.
	 */
	interface Props {
		story: readonly StoryBlock[];
		/** The mini-format body: the fallback when the story draws nothing. */
		body?: string | null;
		edit?: Pick<ProjectArticleEdit, 'body' | 'storyFor'>;
	}

	let { story, body = null, edit }: Props = $props();

	const adapter = getEditAdapter();
	const editing = $derived(edit !== undefined && (adapter?.isEditing ?? false));
	const sections = $derived(renderStory(story, body, { keepEmpty: editing }));
</script>

{#if sections.length > 0}
	<div class="story-body">
		{#each sections as { index, block } (index)}
			{@const blockEdit = index === BODY_FALLBACK ? undefined : edit?.storyFor?.(index)}
			{#if block.type === 'text'}
				<div class="story-text">
					<RichText
						body={block.text}
						edit={index === BODY_FALLBACK ? edit?.body : blockEdit?.text}
					/>
				</div>
			{:else}
				<figure class={`story-figure ${block.layout}`}>
					<div class="pictures">
						{#each block.images.slice(0, STORY_FIGURE_PICTURES[block.layout]) as image (image.url)}
							<CardMedia src={image.url} alt="" />
						{/each}
					</div>
					{#if block.caption || (editing && blockEdit?.caption)}
						<Editable edit={blockEdit?.caption} value={block.caption ?? ''}>
							{#snippet children(text, attrs)}<figcaption {...attrs}>{text}</figcaption>{/snippet}
						</Editable>
					{/if}
				</figure>
			{/if}
		{/each}
	</div>
{/if}

<style>
	.story-body {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
	}

	/* The words keep a narrow measure, as the design sets them; the pictures
	   are what take the width. */
	.story-text {
		max-width: 34rem;
		font-size: var(--text-sm);
	}

	.story-figure {
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.story-figure :global(img) {
		display: block;
		width: 100%;
		height: auto;
	}

	.left {
		width: 62%;
		align-self: flex-start;
	}

	.right {
		width: 55%;
		align-self: flex-end;
	}

	.wide {
		width: 100%;
	}

	.pair .pictures {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		gap: var(--space-3);
		align-items: start;
	}

	/* The second of a pair sits a little lower — the design's step. */
	.pair .pictures > :global(:nth-child(2)) {
		margin-top: var(--space-5);
	}

	figcaption {
		max-width: 28rem;
		font-size: var(--text-xs);
		color: var(--color-ink-secondary);
	}

	@media (max-width: 720px) {
		.left,
		.right {
			width: 100%;
		}

		.pair .pictures {
			grid-template-columns: 1fr;
		}

		.pair .pictures > :global(:nth-child(2)) {
			margin-top: 0;
		}
	}
</style>
