<script module lang="ts">
	import type { CopyEditFor } from '../../content/pages.js';
	import type { ProjectCardData } from '../../content/types.js';
	import type { ProjectEditMap } from '../projects/ProjectCard.svelte';

	/** What a CMS may open on /what-we-do; `projectFor` answers per card by its `id`. */
	export interface WhatWeDoPageEdit {
		copy?: CopyEditFor<'what-we-do'>;
		projectFor?: (project: ProjectCardData) => ProjectEditMap | undefined;
	}
</script>

<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import type { PageCopy } from '../../content/pages.js';
	import { PROJECT_SEE_ALL_HREF } from '../../content/projects.js';
	import ActionLabel from '../../edit/ActionLabel.svelte';
	import Editable from '../../edit/Editable.svelte';
	import { getEditAdapter } from '../../edit/context.js';
	import PageShell from '../layout/PageShell.svelte';
	import ProjectFeature from '../projects/ProjectFeature.svelte';
	import ProjectShowcase from '../projects/ProjectShowcase.svelte';
	import ProjectTile, { PROJECT_TILE_TITLES } from '../projects/ProjectTile.svelte';
	import ArrowLink from '../ui/ArrowLink.svelte';
	import CopyIntro from '../ui/CopyIntro.svelte';
	import PageDecor from '../ui/PageDecor.svelte';
	import Scatter from '../ui/Scatter.svelte';
	import StickySectionTitle, { setSectionRailGroup } from '../ui/StickySectionTitle.svelte';

	/**
	 * The projects page, in three bands: the latest project as a showcase;
	 * the collaborations as feature rows, their words alternating sides, under
	 * a title that travels to the left rail and stays pinned beside them for
	 * as long as the band is on screen; the passion projects as scattered
	 * tiles, under a title that does the same. The two bands share one rail
	 * (`setSectionRailGroup`): passing from one to the other, the pinned
	 * words become the next band's. An editing host's headings stay put.
	 *
	 * Which projects fall in which band, and how many, is the host's load's —
	 * `projectGroups` on `./contract` is the one rule (the newest is the
	 * showcase and is listed nowhere else; `WHAT_WE_DO_SHOWN` of each kind).
	 * The module renders the three props it is given, so a host that groups
	 * differently answers the same shape. «See all …» under each band leads
	 * to the timeline filtered by the kind (`PROJECT_SEE_ALL_HREF`).
	 *
	 * The page's `h1` is its nav name, kept for the outline and hidden from
	 * the eye — the design opens straight on the showcase — except while a
	 * CMS is editing it.
	 */
	interface Props {
		content: PageCopy<'what-we-do'>;
		/** The showcase slot; `null`/absent renders no «Latest project» band. */
		latest?: ProjectCardData | null;
		collaborations: ProjectCardData[];
		passion: ProjectCardData[];
		edit?: WhatWeDoPageEdit;
	}

	let { content, latest = null, collaborations, passion, edit }: Props = $props();

	const config = getUiConfig();
	const msg = $derived(config.messages);

	// The two bands hand the rail's label over to one another.
	setSectionRailGroup();
	const adapter = getEditAdapter();
	const still = $derived(adapter?.isEditing ?? false);
</script>

<PageShell title={msg.nav_whatWeDo()} variant="wide">
	<div class="what-we-do">
		<PageDecor preset="what-we-do" />

		<Editable edit={config.messageEdit?.('nav_whatWeDo')} value={msg.nav_whatWeDo()}>
			{#snippet children(text, attrs)}<h1 class="page-name" {...attrs}>{text}</h1>{/snippet}
		</Editable>

		{#if latest}
			<section class="latest" aria-labelledby="latest-heading">
				<ProjectShowcase project={latest} edit={edit?.projectFor?.(latest)}>
					{#snippet kicker()}
						<Editable edit={edit?.copy?.('latest_heading')} value={content.latest_heading}>
							{#snippet children(text, attrs)}<h2 id="latest-heading" {...attrs}>
									{text}
								</h2>{/snippet}
						</Editable>
					{/snippet}
				</ProjectShowcase>
			</section>
		{/if}

		<section class="collaborations" aria-labelledby="collaborations-heading">
			<StickySectionTitle label={content.collaborations_heading} {still}>
				{#snippet heading()}
					<Editable
						edit={edit?.copy?.('collaborations_heading')}
						value={content.collaborations_heading}
					>
						{#snippet children(text, attrs)}
							<h2 class="section-heading" id="collaborations-heading" {...attrs}>{text}</h2>
						{/snippet}
					</Editable>
					<CopyIntro
						text={content.collaborations_intro}
						edit={edit?.copy?.('collaborations_intro')}
					/>
				{/snippet}
				<div class="stack">
					{#each collaborations as project, index (project.slug)}
						<ProjectFeature
							{project}
							align={index % 2 === 0 ? 'right' : 'left'}
							edit={edit?.projectFor?.(project)}
						/>
					{/each}
				</div>
				<p class="see-all">
					<ActionLabel
						edit={config.messageEdit?.('projects_seeAllCollaborations')}
						value={msg.projects_seeAllCollaborations()}
					>
						{#snippet control()}
							<ArrowLink
								href={PROJECT_SEE_ALL_HREF.collaboration}
								text={msg.projects_seeAllCollaborations()}
							/>
						{/snippet}
					</ActionLabel>
				</p>
			</StickySectionTitle>
		</section>

		<section class="passion" aria-labelledby="passion-heading">
			<StickySectionTitle label={content.passion_heading} {still}>
				{#snippet heading()}
					<Editable edit={edit?.copy?.('passion_heading')} value={content.passion_heading}>
						{#snippet children(text, attrs)}
							<h2 class="section-heading" id="passion-heading" {...attrs}>{text}</h2>
						{/snippet}
					</Editable>
					<CopyIntro text={content.passion_intro} edit={edit?.copy?.('passion_intro')} />
				{/snippet}
				<div class="tiles">
					<Scatter items={passion} preset="tiles" key={(project) => project.slug}>
						{#snippet item(project, index)}
							<ProjectTile
								{project}
								title={PROJECT_TILE_TITLES[index % PROJECT_TILE_TITLES.length]}
								edit={edit?.projectFor?.(project)}
							/>
						{/snippet}
					</Scatter>
				</div>
				<p class="see-all">
					<ActionLabel
						edit={config.messageEdit?.('projects_seeAllPassion')}
						value={msg.projects_seeAllPassion()}
					>
						{#snippet control()}
							<ArrowLink href={PROJECT_SEE_ALL_HREF.passion} text={msg.projects_seeAllPassion()} />
						{/snippet}
					</ActionLabel>
				</p>
			</StickySectionTitle>
		</section>
	</div>
</PageShell>

<style>
	/* The décor fills this box and paints behind its content (`PageDecor`). */
	.what-we-do {
		position: relative;
		display: flex;
		flex-direction: column;
		/* The design's step between two bands. */
		gap: 4.5rem;
	}

	/* The outline's h1, off-screen; base.css's `.visually-hidden`, spelled
	   here because the class rides an `Editable` snippet's own element. */
	.page-name:not([contenteditable]) {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
		border: 0;
	}

	/* The bands stand in the site's own column — their left edge is the
	   header's — while the décor behind them reaches the page's edges. */
	section {
		position: relative;
		align-self: center;
		width: min(100%, calc(var(--content-max) - 2 * var(--space-3)));
	}

	/* The design's pictures are square-cornered prints, here as on the rest
	   of the redesign — `CardMedia`'s rounding is the cards' elsewhere. */
	.what-we-do :global(img),
	.what-we-do :global(.placeholder) {
		border-radius: 0;
	}

	/* A band's title: the design's page-title line — 48, the thinnest cut —
	   in navy. */
	.what-we-do :global(.section-heading) {
		margin: 0 0 var(--space-3);
		font-size: var(--vit-type-display);
		font-weight: var(--vit-weight-xthin);
		line-height: 1.2;
		color: var(--color-navy);
	}

	/* A band's opening lines: the body's size, thin, in a 380 measure. */
	.what-we-do :global(p.intro) {
		max-width: 23.75rem;
		font-size: var(--vit-type-body);
		font-weight: var(--vit-weight-thin);
		line-height: 1.2;
		color: var(--color-navy);
	}

	/* The rows start 30 under the title and stand 90 apart. */
	.stack {
		display: flex;
		flex-direction: column;
		gap: 5.625rem;
		margin-block-start: 1.875rem;
	}

	.tiles {
		margin-block-start: var(--space-4);
	}

	/* Wide enough for the scatter, the tiles rise beside the band's opening
	   lines — the design's first tile stands level with them, on the right. */
	@media (min-width: 901px) {
		.tiles {
			margin-block-start: -3rem;
		}
	}

	.see-all {
		margin: 3.75rem 0 0;
	}

	/* The page's arrow links are the design's caption line, not a button's. */
	.what-we-do :global(.arrow-link.arrow-link) {
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-thin);
		color: var(--color-navy);
	}

	/* The showcase opens the page 100 under the nav. */
	.latest {
		margin-block-start: var(--space-5);
	}
</style>
