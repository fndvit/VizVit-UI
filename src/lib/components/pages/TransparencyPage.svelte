<script module lang="ts">
	import type { CopyEditFor } from '../../content/pages.js';
	import type { DocumentData, PageItemData, TimelineAreaData } from '../../content/types.js';
	import type { CollectionRef } from '../../edit/types.js';
	import type { DocumentEditMap } from '../documents/DocumentList.svelte';
	import type { PageItemEditMap } from '../features/FeatureItem.svelte';
	import type { TimelineAreaEditMap } from '../timeline/TimelineArea.svelte';

	/**
	 * What a CMS may open on /transparency. The mission's points and each
	 * band's links are `page_items` rows: `itemFor` answers per row (all three
	 * lists ask it), and `mission` / `statutes` / `reports` name each list's
	 * collection — its `scope` is the section — which turns on that list's add
	 * slot and removes. `areaFor` / `areas` do the same for the areas (the
	 * home page's own rows and map), `documentFor` / `documents` for the
	 * financial reports.
	 */
	export interface TransparencyPageEdit {
		copy?: CopyEditFor<'transparency'>;
		itemFor?: (item: PageItemData) => PageItemEditMap | undefined;
		mission?: CollectionRef;
		statutes?: CollectionRef;
		reports?: CollectionRef;
		areaFor?: (area: TimelineAreaData) => TimelineAreaEditMap | undefined;
		areas?: CollectionRef;
		documentFor?: (document: DocumentData) => DocumentEditMap | undefined;
		documents?: CollectionRef;
	}
</script>

<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import type { ItemSection, PageCopy } from '../../content/pages.js';
	import Editable from '../../edit/Editable.svelte';
	import DocumentList from '../documents/DocumentList.svelte';
	import FeatureList from '../features/FeatureList.svelte';
	import PageShell from '../layout/PageShell.svelte';
	import { areaDestination } from '../timeline/area-link.js';
	import AreaList from '../timeline/AreaList.svelte';
	import CopyIntro from '../ui/CopyIntro.svelte';
	import PageDecor from '../ui/PageDecor.svelte';

	/**
	 * What the foundation is for and how it accounts for itself, in four
	 * bands: the mission and its points laid off the grid; the areas it works
	 * in, each leading to its own history; the statutes; and the financial
	 * reports as three labelled lists of public documents.
	 *
	 * The milestone history is NOT here any more — it is /timeline
	 * (`TimelinePage`), and the areas' links are how this page reaches it. So
	 * the module takes no milestones, no query and no URL writer.
	 *
	 * `items` is keyed by section, the way the host's repository lists them
	 * (`PAGE_ITEM_SECTIONS.transparency`); an empty section renders nothing.
	 * `areas` are the home page's `timeline_areas` rows, `documents` the
	 * website's `documents`. Where an area leads is the one rule
	 * (`areaDestination`) on the host's editable «see all» path, as on the
	 * home page.
	 */
	interface Props {
		content: PageCopy<'transparency'>;
		items: Record<ItemSection<'transparency'>, PageItemData[]>;
		areas: TimelineAreaData[];
		documents: DocumentData[];
		edit?: TransparencyPageEdit;
	}

	let { content, items, areas, documents, edit }: Props = $props();

	const config = getUiConfig();
	const msg = $derived(config.messages);

	const areaHref = (area: TimelineAreaData): string | null =>
		areaDestination(area, msg.common_seeAllHref());
</script>

<PageShell title={msg.nav_transparency()} variant="full">
	<div class="frame">
		<PageDecor preset="transparency" />

		<div class="inner">
			<section class="mission" aria-labelledby="mission-heading">
				<header>
					<Editable edit={edit?.copy?.('mission_heading')} value={content.mission_heading}>
						{#snippet children(text, attrs)}
							<h1 class="display" id="mission-heading" {...attrs}>{text}</h1>
						{/snippet}
					</Editable>
					<CopyIntro text={content.mission_intro} edit={edit?.copy?.('mission_intro')} />
				</header>
				<FeatureList
					items={items.mission}
					variant="marker"
					scatter="trio"
					editFor={edit?.itemFor}
					collection={edit?.mission}
				/>
			</section>

			<section class="areas" aria-labelledby="areas-intro">
				<Editable edit={edit?.copy?.('areas_intro')} value={content.areas_intro}>
					{#snippet children(text, attrs)}
						<h2 class="lead" id="areas-intro" {...attrs}>{text}</h2>
					{/snippet}
				</Editable>
				<AreaList {areas} {areaHref} editFor={edit?.areaFor} collection={edit?.areas} />
			</section>

			<section class="statutes" aria-labelledby="statutes-heading">
				<Editable edit={edit?.copy?.('statutes_heading')} value={content.statutes_heading}>
					{#snippet children(text, attrs)}
						<h2 class="display" id="statutes-heading" {...attrs}>{text}</h2>
					{/snippet}
				</Editable>
				<CopyIntro text={content.statutes_body} edit={edit?.copy?.('statutes_body')} />
				<div class="actions">
					<FeatureList
						items={items.statutes}
						variant="links"
						editFor={edit?.itemFor}
						collection={edit?.statutes}
					/>
				</div>
			</section>

			<section class="reports" aria-labelledby="reports-heading">
				<header>
					<Editable edit={edit?.copy?.('reports_heading')} value={content.reports_heading}>
						{#snippet children(text, attrs)}
							<h2 class="display" id="reports-heading" {...attrs}>{text}</h2>
						{/snippet}
					</Editable>
					<CopyIntro text={content.reports_intro} edit={edit?.copy?.('reports_intro')} />
				</header>
				<DocumentList {documents} editFor={edit?.documentFor} collection={edit?.documents} />
				<div class="actions">
					<FeatureList
						items={items.reports}
						variant="links"
						editFor={edit?.itemFor}
						collection={edit?.reports}
					/>
				</div>
			</section>
		</div>
	</div>
</PageShell>

<style>
	/* The décor's box: edge to edge, so the clusters reach the page's margins. */
	.frame {
		position: relative;
	}

	.inner {
		position: relative;
		z-index: 1;
		max-width: var(--content-max);
		margin: 0 auto;
		padding: var(--space-6) var(--space-3);
		display: flex;
		flex-direction: column;
		gap: var(--space-6);
	}

	section {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	/* The design's measures, taken on its 1440px frame (a 1180px column).
	   Titles are the page-title step of the scale. */
	.display {
		margin: 0 0 var(--space-3);
		font-size: var(--vit-type-display);
		font-weight: var(--vit-weight-xthin);
		line-height: 1.2;
		color: var(--color-navy);
	}

	/* The sentence that introduces the areas: a heading in the outline, body
	   text to the eye, as drawn. */
	.lead {
		margin: 0;
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-thin);
		line-height: 1.2;
		color: var(--color-navy);
	}

	/* Every text of the page is the small body size, Thin, on the face's own
	   line, under a Medium title. Spelled against the pieces this page
	   composes, whose own sizes are another page's. */
	.inner :global(.intro),
	.inner :global(.feature .body),
	.inner :global(.areas .body) {
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-thin);
		line-height: 1.2;
		color: var(--color-navy);
	}

	.inner :global(.feature .title),
	.inner :global(.areas h3) {
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-medium);
		line-height: 1.2;
	}

	.inner :global(.feature .body),
	.inner :global(.areas .body) {
		margin-top: 0.625rem;
	}

	.inner :global(.arrow-link) {
		font-size: var(--vit-type-caption);
	}

	/* A point's and an area's tile: 39px, 19px from its text. */
	.inner {
		--vit-marker-size: 2.4375rem;
	}

	.inner :global(.with-marker),
	.inner :global(.areas .area) {
		gap: 1.1875rem;
	}

	.areas :global(ul.areas) {
		gap: var(--space-4) var(--space-3);
	}

	/* The intros read as a 562px column under their heading. */
	.mission header,
	.reports header,
	.statutes > :global(:not(.actions)) {
		max-width: 35rem;
	}

	.mission header :global(.intro),
	.reports header :global(.intro),
	.statutes :global(.intro) {
		max-width: none;
	}

	.statutes,
	.reports {
		gap: var(--space-3);
	}

	.statutes .display,
	.reports .display {
		margin-bottom: 0;
	}

	/* Each band's links close it, set to the right as drawn. */
	.actions {
		display: flex;
		justify-content: flex-end;
		max-width: 33.5rem;
	}

	.reports .actions {
		max-width: none;
		margin-top: var(--space-5);
		padding-right: 3.4rem;
	}

	@media (min-width: 901px) {
		.inner {
			padding-top: 4.625rem;
		}

		/* The bands' own distances: the décor has the room between them. */
		.areas {
			margin-top: 2.4rem;
		}

		.statutes {
			margin-top: 11.75rem;
		}

		.reports {
			margin-top: 7rem;
		}

		.reports header {
			margin-bottom: 2rem;
		}
	}

	@media (max-width: 900px) {
		.display {
			font-size: var(--vit-type-h1);
		}

		.actions {
			justify-content: flex-start;
		}

		.reports .actions {
			padding-right: 0;
		}
	}
</style>
