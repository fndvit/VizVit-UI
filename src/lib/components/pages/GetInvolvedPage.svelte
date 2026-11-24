<script module lang="ts">
	import type { CopyEditFor } from '../../content/pages.js';
	import type { JobOpeningData, PageItemData } from '../../content/types.js';
	import type { CollectionRef } from '../../edit/types.js';
	import type { PageItemEditMap } from '../features/FeatureItem.svelte';
	import type { JobEditMap } from '../jobs/JobList.svelte';

	/**
	 * What a CMS may open on /get-involved. The services and the calls to
	 * action are `page_items` rows: `itemFor` answers per row (both lists ask
	 * it), and `services` / `actions` name each list's collection — its
	 * `scope` is the section — which turns on that list's add slot and
	 * removes. `jobs` does the same for the openings. The gallery's pictures
	 * are the record form's, like every picture list.
	 */
	export interface GetInvolvedPageEdit {
		copy?: CopyEditFor<'get-involved'>;
		itemFor?: (item: PageItemData) => PageItemEditMap | undefined;
		services?: CollectionRef;
		actions?: CollectionRef;
		jobFor?: (job: JobOpeningData) => JobEditMap | undefined;
		jobs?: CollectionRef;
	}
</script>

<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import type { ItemSection, PageCopy, PageMedia } from '../../content/pages.js';
	import { collectionEditing } from '../../edit/collection.svelte.js';
	import Editable from '../../edit/Editable.svelte';
	import FeatureList from '../features/FeatureList.svelte';
	import JobList from '../jobs/JobList.svelte';
	import PageShell from '../layout/PageShell.svelte';
	import CopyIntro from '../ui/CopyIntro.svelte';
	import ImageCollage from '../ui/ImageCollage.svelte';
	import PageDecor from '../ui/PageDecor.svelte';

	/**
	 * What the foundation can do for a visitor, and how to answer back: the
	 * services as five labelled blocks laid off the grid, the page's photos,
	 * «Love what we do?» with its calls to action, and — only while there is
	 * one — the open roles.
	 *
	 * The contact FORM is not here: it lives on `ContactPage`
	 * (/get-involved/contact), and «Send us a mail» is one of the `actions`
	 * rows pointing at it. So this module takes no form, and renders the same
	 * for a site and for a CMS mirror.
	 *
	 * `items` is keyed by section, the way the host's repository lists them
	 * (`PAGE_ITEM_SECTIONS['get-involved']`); an empty section renders
	 * nothing. The careers band is absent without an opening — an empty
	 * «we are hiring» is worse than none — but an editor still gets it, since
	 * its add slot is how the first opening is made.
	 */
	interface Props {
		content: PageCopy<'get-involved'>;
		items: Record<ItemSection<'get-involved'>, PageItemData[]>;
		media: PageMedia<'get-involved'>;
		jobs: JobOpeningData[];
		edit?: GetInvolvedPageEdit;
	}

	let { content, items, media, jobs, edit }: Props = $props();

	const config = getUiConfig();
	const msg = $derived(config.messages);

	// Only the question "may an editor add an opening here": the list itself
	// builds its own editing from the same two props.
	const openings = collectionEditing<JobOpeningData, JobEditMap>(() => ({
		collection: edit?.jobs,
		editFor: undefined
	}));
	const showCareers = $derived(jobs.length > 0 || openings.add !== undefined);
</script>

<PageShell title={msg.nav_getInvolved()} variant="full">
	<div class="frame">
		<PageDecor preset="get-involved" />

		<div class="inner">
			<section class="services" aria-labelledby="services-heading">
				<header>
					<Editable edit={edit?.copy?.('services_heading')} value={content.services_heading}>
						{#snippet children(text, attrs)}
							<h1 class="display" id="services-heading" {...attrs}>{text}</h1>
						{/snippet}
					</Editable>
					<CopyIntro text={content.services_intro} edit={edit?.copy?.('services_intro')} />
				</header>
				<FeatureList
					items={items.services}
					variant="rail"
					scatter="quintet"
					editFor={edit?.itemFor}
					collection={edit?.services}
				/>
			</section>

			{#if media.gallery.length > 0}
				<div class="gallery">
					<ImageCollage images={media.gallery} />
				</div>
			{/if}

			<section class="support" aria-labelledby="support-heading">
				<Editable edit={edit?.copy?.('support_heading')} value={content.support_heading}>
					{#snippet children(text, attrs)}
						<h2 class="display" id="support-heading" {...attrs}>{text}</h2>
					{/snippet}
				</Editable>
				<CopyIntro text={content.support_body} edit={edit?.copy?.('support_body')} />
				<FeatureList
					items={items.actions}
					variant="links"
					editFor={edit?.itemFor}
					collection={edit?.actions}
				/>
			</section>

			{#if showCareers}
				<section class="careers" aria-labelledby="careers-heading">
					<Editable edit={edit?.copy?.('careers_heading')} value={content.careers_heading}>
						{#snippet children(text, attrs)}
							<h2 class="section-heading" id="careers-heading" {...attrs}>{text}</h2>
						{/snippet}
					</Editable>
					<CopyIntro text={content.careers_intro} edit={edit?.copy?.('careers_intro')} />
					<JobList {jobs} editFor={edit?.jobFor} collection={edit?.jobs} />
				</section>
			{/if}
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

	.display {
		margin: 0 0 var(--space-3);
		font-size: var(--text-2xl);
		font-weight: 300;
		line-height: 1.15;
		color: var(--color-navy);
		max-width: 12em;
	}

	/* The intro reads as a narrow column under the heading, as drawn. */
	.services header,
	.support {
		max-width: 22rem;
	}

	.services {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	/* The photos stand right of centre, the next heading reaching under them. */
	.gallery {
		width: min(100%, 34rem);
		margin-left: auto;
		margin-bottom: calc(-1 * var(--space-5));
	}

	.support {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	@media (max-width: 900px) {
		.gallery {
			margin-inline: 0;
			margin-bottom: 0;
		}

		.services header,
		.support {
			max-width: none;
		}
	}
</style>
