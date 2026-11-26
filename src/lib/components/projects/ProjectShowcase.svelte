<script lang="ts">
	import type { Snippet } from 'svelte';
	import { getUiConfig } from '../../config/context.js';
	import type { ProjectCardData } from '../../content/types.js';
	import ActionLabel from '../../edit/ActionLabel.svelte';
	import DraftBadge from '../../edit/chrome/DraftBadge.svelte';
	import EditFrame from '../../edit/chrome/EditFrame.svelte';
	import EditPanel from '../../edit/chrome/EditPanel.svelte';
	import Editable from '../../edit/Editable.svelte';
	import ArrowLink from '../ui/ArrowLink.svelte';
	import CardMedia from '../ui/CardMedia.svelte';
	import type { ProjectEditMap } from './ProjectCard.svelte';
	import { projectFrame, projectPanelRows, projectStoryHref } from './project-frame.js';

	/**
	 * The page's opening: the latest project, large. A kicker above it (the
	 * band's own heading, the host's to render and to edit), the title, the
	 * «Collaboration with …» line and the excerpt on the left; its cover, at
	 * the picture's own proportions, on the right — an illustration is not
	 * cropped to a card's ratio here.
	 */
	interface Props {
		project: ProjectCardData;
		/** The band's heading, set small above the title — «Latest project». */
		kicker?: Snippet;
		/** Marks fields editable where an edit adapter is active. */
		edit?: ProjectEditMap;
	}

	let { project, kicker, edit }: Props = $props();

	const config = getUiConfig();
	const msg = $derived(config.messages);

	const panelRows = $derived(projectPanelRows(project, edit));
	const frameSpec = $derived(projectFrame(project, edit, panelRows));
	const showsPartner = $derived(project.partner !== null || edit?.partner !== undefined);
</script>

<article class="showcase" data-project={project.slug}>
	<!-- Inside the article — see WeeklieCard. -->
	<EditFrame spec={frameSpec}>
		{#snippet panel()}
			<EditPanel rows={panelRows} />
		{/snippet}
		<div class="text">
			{#if kicker}<div class="kicker">{@render kicker()}</div>{/if}
			{#if project.draft}<DraftBadge />{/if}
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
		</div>
		<div class="picture">
			<CardMedia src={project.imageUrl} alt="" />
		</div>
	</EditFrame>
</article>

<style>
	/* The design's measures at 1440: the words in a 280 column, the picture
	   880 wide beside it, 20 between — and the words start a little under
	   the picture's top edge. */
	.showcase {
		display: grid;
		grid-template-columns: minmax(0, 280fr) minmax(0, 880fr);
		gap: 1.25rem;
		align-items: start;
	}

	.text {
		min-width: 0;
		padding-block-start: 1.75rem;
		color: var(--color-navy);
	}

	/* The band's heading, drawn as the kicker whatever element the host gave it. */
	.kicker :global(*) {
		margin: 0 0 var(--space-3);
		font-size: var(--vit-type-body);
		font-weight: var(--vit-weight-light);
		line-height: 1.2;
		color: var(--color-navy);
	}

	h3 {
		margin: 0 0 var(--space-3);
		font-size: var(--vit-type-display);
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

	/* A blank line in the excerpt is a new paragraph, as the design sets two. */
	.excerpt {
		margin: 0 0 var(--space-4);
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-thin);
		line-height: 1.2;
		white-space: pre-line;
	}

	.more {
		margin: 0;
	}

	.picture :global(img) {
		display: block;
		width: 100%;
		height: auto;
	}

	@media (max-width: 720px) {
		.showcase {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-3);
		}

		.text {
			padding-block-start: 0;
		}

		h3 {
			font-size: var(--vit-type-h1);
		}
	}
</style>
