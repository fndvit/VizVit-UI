<script module lang="ts">
	/**
	 * Where a tile sets its title: on its side down the picture's left or
	 * right edge, or as a caption above or below it. The page gives each
	 * tile the next of these in turn (`PROJECT_TILE_TITLES`), so the grid
	 * reads as scattered without any row storing a placement.
	 */
	export const PROJECT_TILE_TITLES = ['left', 'below', 'above', 'right'] as const;
	export type ProjectTileTitle = (typeof PROJECT_TILE_TITLES)[number];
</script>

<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import type { ProjectCardData } from '../../content/types.js';
	import { getEditAdapter } from '../../edit/context.js';
	import DraftBadge from '../../edit/chrome/DraftBadge.svelte';
	import EditFrame from '../../edit/chrome/EditFrame.svelte';
	import EditPanel from '../../edit/chrome/EditPanel.svelte';
	import Editable from '../../edit/Editable.svelte';
	import ArrowLink from '../ui/ArrowLink.svelte';
	import CardMedia from '../ui/CardMedia.svelte';
	import InlineText from '../ui/InlineText.svelte';
	import VerticalLabel from '../ui/VerticalLabel.svelte';
	import type { ProjectEditMap } from './ProjectCard.svelte';
	import { projectFrame, projectPanelRows, projectStoryHref } from './project-frame.js';

	/**
	 * A passion project as a tile: its cover and its title, the title set on
	 * its side or as a caption (`title`). Under the pointer — and whenever
	 * focus is inside it — the picture blurs behind a mask that offers the
	 * tile's destinations: «To **this** project» (its own site, when it has
	 * one) and «To the **behind the scenes**» (its story here, when it has
	 * one).
	 *
	 * The two doors are real links in the markup, so a keyboard reaches them
	 * in order and the mask shows itself as focus arrives; a device with no
	 * hover has them under the picture all the time. A tile with neither
	 * destination is a picture and a title and has no mask.
	 */
	interface Props {
		project: ProjectCardData;
		title?: ProjectTileTitle;
		/** Marks fields editable where an edit adapter is active. */
		edit?: ProjectEditMap;
	}

	let { project, title = 'below', edit }: Props = $props();

	const config = getUiConfig();
	const msg = $derived(config.messages);
	const adapter = getEditAdapter();

	// A turned label takes a string; an editing title is a plain caption the
	// caret can stand in (the rail's label in `FeatureItem` does the same).
	const titleEditing = $derived(edit?.title !== undefined && (adapter?.isEditing ?? false));
	const turned = $derived((title === 'left' || title === 'right') && !titleEditing);
	const hasDoors = $derived(project.externalUrl !== null || project.hasStory);

	const panelRows = $derived(projectPanelRows(project, edit));
	const frameSpec = $derived(projectFrame(project, edit, panelRows));
</script>

<article class={`tile title-${title}`} class:turned data-project={project.slug}>
	<!-- Inside the article — see WeeklieCard. -->
	<EditFrame spec={frameSpec}>
		{#snippet panel()}
			<EditPanel rows={panelRows} />
		{/snippet}
		<h3>
			{#if turned}
				<VerticalLabel text={project.title} reads={title === 'right' ? 'down' : 'up'} />
			{:else}
				<Editable edit={edit?.title} value={project.title}>
					{#snippet children(text, attrs)}<span class="caption" {...attrs}>{text}</span>{/snippet}
				</Editable>
			{/if}
		</h3>
		<div class="picture">
			{#if project.draft}<DraftBadge />{/if}
			<CardMedia src={project.imageUrl} alt="" ratio="1 / 1" />
			{#if hasDoors}
				<ul class="doors">
					{#if project.externalUrl}
						<li>
							<a class="door" href={project.externalUrl} rel="external noopener">
								<InlineText text={msg.projects_toProject()} />
							</a>
						</li>
					{/if}
					{#if project.hasStory}
						<li>
							<ArrowLink href={projectStoryHref(project)} text={msg.projects_behindTheScenes()} />
						</li>
					{/if}
				</ul>
			{/if}
		</div>
	</EditFrame>
</article>

<style>
	.tile {
		display: grid;
		gap: var(--space-2);
		grid-template-columns: minmax(0, 1fr);
	}

	.tile.turned {
		grid-template-columns: auto minmax(0, 1fr);
		align-items: end;
	}

	.tile.turned.title-right {
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: start;
	}

	/* The caption below and the label on the right follow the picture; the
	   heading stays first in the source, so it is the tile's name either way. */
	.tile.title-below h3,
	.tile.title-right h3 {
		order: 2;
	}

	h3 {
		margin: 0;
		font-size: var(--text-sm);
		font-weight: 700;
		line-height: 1.2;
		text-transform: uppercase;
		color: var(--color-navy);
	}

	.tile.title-below h3 {
		text-align: center;
	}

	.picture {
		position: relative;
		min-width: 0;
	}

	.picture :global(img) {
		display: block;
		width: 100%;
		transition: filter var(--transition-fast);
	}

	.doors {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--space-3);
		margin: 0;
		padding: var(--space-3);
		list-style: none;
		background: color-mix(in srgb, var(--color-surface) 55%, transparent);
		opacity: 0;
		transition: opacity var(--transition-fast);
	}

	.picture:hover .doors,
	.picture:focus-within .doors {
		opacity: 1;
	}

	.picture:hover :global(img),
	.picture:focus-within :global(img) {
		filter: blur(6px);
	}

	.door {
		font-weight: 300;
		color: var(--color-navy);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.door :global(strong) {
		font-weight: 700;
	}

	/* No pointer to hover with: the doors stand under the picture, always. */
	@media (hover: none) {
		.doors {
			position: static;
			align-items: flex-start;
			padding: var(--space-2) 0 0;
			background: none;
			opacity: 1;
		}

		.picture:hover :global(img),
		.picture:focus-within :global(img) {
			filter: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.picture :global(img),
		.doors {
			transition: none;
		}
	}
</style>
