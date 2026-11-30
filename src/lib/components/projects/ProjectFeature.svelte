<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import type { ProjectCardData } from '../../content/types.js';
	import ActionLabel from '../../edit/ActionLabel.svelte';
	import DraftBadge from '../../edit/chrome/DraftBadge.svelte';
	import EditFrame from '../../edit/chrome/EditFrame.svelte';
	import EditPanel from '../../edit/chrome/EditPanel.svelte';
	import Editable from '../../edit/Editable.svelte';
	import ArrowLink from '../ui/ArrowLink.svelte';
	import DateText from '../ui/DateText.svelte';
	import ImageCollage from '../ui/ImageCollage.svelte';
	import type { ProjectEditMap } from './ProjectCard.svelte';
	import { projectFrame, projectPanelRows, projectStoryHref } from './project-frame.js';

	/**
	 * A collaboration as /what-we-do features it: its gallery as a collage
	 * beside the date, the title, the «Collaboration with …» line and the
	 * excerpt, and a link to the story behind it. `align` says which side the
	 * WORDS stand on — the page alternates it down the list, the way the
	 * design sets one row's text to the right of its pictures and the next
	 * one's to the left.
	 *
	 * The collage is the row's `images`; a project with none shows its cover
	 * alone, so no row is a block of text beside a hole. The title is a
	 * heading and not a link: the row's one destination is the story, and it
	 * says so in words («To the **behind the scenes**»), offered only when
	 * the project has a story to open.
	 */
	interface Props {
		project: ProjectCardData;
		/** The side the text stands on; the pictures take the other. */
		align?: 'left' | 'right';
		/** Marks fields editable where an edit adapter is active. */
		edit?: ProjectEditMap;
	}

	let { project, align = 'right', edit }: Props = $props();

	const config = getUiConfig();
	const msg = $derived(config.messages);

	const pictures = $derived(
		project.images.length > 0
			? project.images
			: [{ url: project.imageUrl, href: null, label: null }]
	);

	const panelRows = $derived(projectPanelRows(project, edit));
	const frameSpec = $derived(projectFrame(project, edit, panelRows));
	/** A null line still draws where it can be written. */
	const showsPartner = $derived(project.partner !== null || edit?.partner !== undefined);
</script>

<article class={`feature text-${align}`} data-project={project.slug}>
	<!-- Inside the article — see WeeklieCard. -->
	<EditFrame spec={frameSpec}>
		{#snippet panel()}
			<EditPanel rows={panelRows} />
		{/snippet}
		<div class="pictures">
			<ImageCollage images={pictures} />
		</div>
		<div class="text">
			{#if project.draft}<DraftBadge />{/if}
			<DateText value={project.publishedOn} />
			<Editable edit={edit?.title} value={project.title}>
				{#snippet children(text, attrs)}<h3 {...attrs}>{text}</h3>{/snippet}
			</Editable>
			{#if showsPartner}
				<Editable edit={edit?.partner} value={project.partner ?? ''}>
					{#snippet children(text, attrs)}<p class="partner" {...attrs}>{text}</p>{/snippet}
				</Editable>
			{/if}
			<Editable edit={edit?.excerpt} value={project.excerpt}>
				{#snippet children(text, attrs)}<p class="excerpt" {...attrs}>{text}</p>{/snippet}
			</Editable>
		</div>
		<!-- Where the row leads stands under its pictures, as the design draws it. -->
		{#if project.hasStory}
			<p class="more">
				<ActionLabel
					edit={config.messageEdit?.('projects_behindTheScenes')}
					value={msg.projects_behindTheScenes()}
				>
					{#snippet control()}
						<ArrowLink href={projectStoryHref(project)} text={msg.projects_behindTheScenes()} />
					{/snippet}
				</ActionLabel>
			</p>
		{/if}
	</EditFrame>
</article>

<style>
	/* On a narrow screen: the prints in the collage's own grid, then the
	   words, then where the row leads. */
	.feature {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		color: var(--color-navy);
	}

	.text {
		min-width: 0;
	}

	/* The date reads as text, in the title's navy — not as a muted caption. */
	.text :global(time) {
		font-size: var(--vit-type-body);
		font-weight: var(--vit-weight-light);
		line-height: 1.2;
		color: var(--color-navy);
	}

	h3 {
		margin: 1rem 0;
		font-size: 2.25rem;
		font-weight: var(--vit-weight-thin);
		line-height: 1.2;
		color: var(--color-navy);
	}

	.partner {
		margin: 0 0 2.5rem;
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-medium);
		line-height: 1.2;
	}

	.excerpt {
		margin: 0;
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-thin);
		line-height: 1.2;
	}

	.more {
		margin: 0;
	}

	/* The design's composition, on its own grid (its pixels at 1440, the
	   row 980 wide): four square prints stepping around the words, which
	   take a corner of the composition instead of a column beside it. The
	   tracks are those pixels as shares, and the row keeps the
	   composition's shape, so every print lands where the design puts it
	   at any width; longer words make the row taller, never cover a print. */
	@media (min-width: 901px) {
		/* Words on the right — columns 384 · 18 · 184 · 18 · 76 · 20 · 180 ·
		   100, rows 103 · 177 · 22 · 184 · 92: the large print low on the
		   left, one above the middle, two beneath it, the words in the top
		   right corner, and where the row leads under the large print. */
		.feature {
			display: grid;
			gap: 0;
			grid-template-columns: 384fr 18fr 184fr 18fr 76fr 20fr 180fr 100fr;
			grid-template-rows: 103fr 177fr 22fr 184fr 92fr;
			aspect-ratio: 980 / 578;
			max-width: 61.25rem;
		}

		/* Words on the left — columns 280 · 18 · 184 · 18 · 182 · 20 · 278,
		   rows 109 · 211 · 67 · 25 · 184: the words in the top left corner
		   with a print under them, the large print beside them, one lower on
		   the right, a small one under the large, the link beside that. */
		.feature.text-left {
			grid-template-columns: 280fr 18fr 184fr 18fr 182fr 20fr 278fr;
			grid-template-rows: 109fr 211fr 67fr 25fr 184fr;
			aspect-ratio: 980 / 596;
		}

		/* The collage's own grid steps aside: its cells are placed on this
		   one, over the places it gave them. */
		.pictures,
		.pictures :global(.collage) {
			display: contents;
		}

		.pictures :global(.cell) {
			aspect-ratio: 1;
			width: 100%;
			align-self: start;
		}

		.text-right .pictures :global(.cell:nth-child(1)) {
			grid-area: 2 / 1 / 5 / 2 !important;
		}

		.text-right .pictures :global(.cell:nth-child(2)) {
			grid-area: 1 / 3 / 3 / 6 !important;
		}

		.text-right .pictures :global(.cell:nth-child(3)) {
			grid-area: 4 / 3 / 5 / 4 !important;
		}

		.text-right .pictures :global(.cell:nth-child(4)) {
			grid-area: 4 / 5 / 6 / 8 !important;
		}

		.text-right .text {
			grid-area: 1 / 7 / 3 / 9;
			text-align: end;
		}

		.text-right .more {
			grid-area: 5 / 1 / 6 / 4;
			justify-self: end;
		}

		.text-left .pictures :global(.cell:nth-child(1)) {
			grid-area: 1 / 3 / 4 / 6 !important;
		}

		.text-left .pictures :global(.cell:nth-child(2)) {
			grid-area: 2 / 7 / 4 / 8 !important;
		}

		.text-left .pictures :global(.cell:nth-child(3)) {
			grid-area: 5 / 3 / 6 / 4 !important;
		}

		.text-left .pictures :global(.cell:nth-child(4)) {
			grid-area: 3 / 1 / 6 / 2 !important;
		}

		.text-left .text {
			grid-area: 1 / 1 / 3 / 2;
		}

		.text-left .more {
			grid-area: 5 / 5 / 6 / 8;
			justify-self: start;
		}

		/* The words end clear of the print under them. */
		.text {
			padding-block-end: var(--space-3);
		}

		.more {
			align-self: start;
			margin-block-start: 0.75rem;
		}

		.text-left .more {
			margin-block-start: 0;
		}
	}
</style>
