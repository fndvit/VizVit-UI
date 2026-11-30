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
		color: var(--color-navy);
	}

	/* The words keep the design's narrow measure — 305 of the story's 686 —
	   in its thin caption size; the pictures are what take the width. */
	.story-text {
		max-width: 19.0625rem;
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-thin);
		line-height: 1.2;
	}

	.story-figure {
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 0.6875rem;
	}

	.story-figure :global(img) {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 0;
	}

	/* The design's sizes, as shares of the 686: a print held left is 375,
	   one held right 320, the widest 440. */
	.left {
		width: 55%;
		align-self: flex-start;
	}

	.right {
		width: 47%;
		align-self: flex-end;
	}

	.wide {
		width: 64%;
	}

	.pair .pictures {
		display: grid;
		grid-template-columns: minmax(0, 330fr) minmax(0, 339fr);
		gap: 1.0625rem;
		align-items: start;
	}

	/* The first of a pair stands lower — the design's step of 44. */
	.pair .pictures > :global(:nth-child(1)) {
		margin-top: 2.75rem;
	}

	/* A caption is the story's own text, under its picture. */
	figcaption {
		max-width: 19.0625rem;
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-thin);
		line-height: 1.2;
	}

	@media (max-width: 720px) {
		.left,
		.right,
		.wide {
			width: 100%;
		}

		.pair .pictures {
			grid-template-columns: 1fr;
		}

		.pair .pictures > :global(:nth-child(1)) {
			margin-top: 0;
		}
	}
</style>
