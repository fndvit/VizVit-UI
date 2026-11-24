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
	</EditFrame>
</article>

<style>
	.feature {
		display: grid;
		grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
		gap: var(--space-5);
		align-items: start;
	}

	.feature.text-left {
		grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		align-items: end;
	}

	.feature.text-left .pictures {
		order: 2;
	}

	.feature.text-right .text {
		text-align: end;
	}

	.text {
		min-width: 0;
		font-weight: 300;
	}

	.text :global(time) {
		font-size: var(--text-sm);
	}

	h3 {
		margin: var(--space-2) 0 var(--space-3);
		font-size: var(--text-xl);
		font-weight: 300;
		line-height: 1.15;
		color: var(--color-navy);
	}

	.partner {
		margin: 0 0 var(--space-4);
		font-size: var(--text-sm);
		font-weight: 700;
		color: var(--color-navy);
	}

	.excerpt {
		margin: 0 0 var(--space-3);
		font-size: var(--text-sm);
		color: var(--color-ink-secondary);
	}

	.more {
		margin: 0;
	}

	@media (max-width: 720px) {
		.feature,
		.feature.text-left {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-3);
		}

		.feature.text-left .pictures {
			order: 0;
		}

		.feature.text-right .text {
			text-align: start;
		}
	}
</style>
