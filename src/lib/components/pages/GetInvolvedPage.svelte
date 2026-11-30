<script module lang="ts">
	import type { CopyEditFor } from '../../content/pages.js';
	import type { PageItemData } from '../../content/types.js';
	import type { CollectionRef } from '../../edit/types.js';
	import type { PageItemEditMap } from '../features/FeatureItem.svelte';

	/**
	 * What a CMS may open on /get-involved. The services and the calls to
	 * action are `page_items` rows: `itemFor` answers per row (both lists ask
	 * it), and `services` / `actions` name each list's collection — its
	 * `scope` is the section — which turns on that list's add slot and
	 * removes. The gallery's pictures are the record form's, like every
	 * picture list.
	 */
	export interface GetInvolvedPageEdit {
		copy?: CopyEditFor<'get-involved'>;
		itemFor?: (item: PageItemData) => PageItemEditMap | undefined;
		services?: CollectionRef;
		actions?: CollectionRef;
	}
</script>

<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import type { ItemSection, PageCopy, PageMedia } from '../../content/pages.js';
	import Editable from '../../edit/Editable.svelte';
	import FeatureList from '../features/FeatureList.svelte';
	import PageShell from '../layout/PageShell.svelte';
	import CardMedia from '../ui/CardMedia.svelte';
	import CopyIntro from '../ui/CopyIntro.svelte';
	import ImageCollage from '../ui/ImageCollage.svelte';
	import PageDecor from '../ui/PageDecor.svelte';

	/**
	 * What the foundation can do for a visitor, and how to answer back: the
	 * services as five labelled blocks laid off the grid, the page's photos
	 * and «Love what we do?» with its calls to action. The page lists no
	 * open roles: the foundation does not want a careers band here.
	 *
	 * The contact FORM is not here: it lives on `ContactPage`
	 * (/get-involved/contact), and «Send us a mail» is one of the `actions`
	 * rows pointing at it. So this module takes no form, and renders the same
	 * for a site and for a CMS mirror.
	 *
	 * `items` is keyed by section, the way the host's repository lists them
	 * (`PAGE_ITEM_SECTIONS['get-involved']`); an empty section renders
	 * nothing.
	 */
	interface Props {
		content: PageCopy<'get-involved'>;
		items: Record<ItemSection<'get-involved'>, PageItemData[]>;
		media: PageMedia<'get-involved'>;
		edit?: GetInvolvedPageEdit;
	}

	let { content, items, media, edit }: Props = $props();

	const config = getUiConfig();
	const msg = $derived(config.messages);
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

			{#if media.gallery.length === 2}
				<!-- The design's pair: the wide photo, and a narrower one to its
				     right standing lower. Decorative, like every collage. -->
				<div class="gallery pair">
					{#each media.gallery as image, index (image.url + index)}
						<div class="photo"><CardMedia src={image.url} alt="" /></div>
					{/each}
				</div>
			{:else if media.gallery.length > 0}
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

	/* The design's measures, taken on its 1440px frame (a 1180px column).
	   Titles are the page-title step of the scale. */
	.display {
		margin: 0 0 var(--space-4);
		font-size: var(--vit-type-display);
		font-weight: var(--vit-weight-xthin);
		line-height: 1.2;
		color: var(--color-navy);
	}

	/* Every text of the page is the small body size, Thin, on the face's own
	   line; the example under a service is Medium. Spelled against the
	   pieces this page composes, whose own sizes are another page's. */
	.inner :global(.intro),
	.inner :global(.feature .body),
	.inner :global(.feature .highlight) {
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-thin);
		line-height: 1.2;
		color: var(--color-navy);
	}

	.inner :global(.feature .highlight) {
		margin-top: 0.625rem;
		font-weight: var(--vit-weight-medium);
		color: var(--color-brand);
	}

	.inner :global(.arrow-link) {
		font-size: var(--vit-type-caption);
	}

	/* The intro reads as a 370px column under the heading, as drawn. */
	.services header {
		max-width: 23rem;
	}

	.services {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	/* The photos stand right of centre — 784px of the column, flush with its
	   right edge — and the next heading reaches up beside the second one. */
	.gallery {
		width: min(100%, 49rem);
		margin-top: var(--space-4);
		margin-left: auto;
		margin-bottom: calc(-6.25rem - var(--space-6));
	}

	/* 450×373 and 314×368, 20px apart, the second 155px lower. */
	.pair {
		display: grid;
		grid-template-columns: 450fr 314fr;
		gap: 1.25rem;
		align-items: start;
	}

	.pair .photo:first-child {
		aspect-ratio: 450 / 373;
	}

	.pair .photo:last-child {
		aspect-ratio: 314 / 368;
		margin-top: 31%;
	}

	.pair .photo :global(img),
	.pair .photo :global(.placeholder) {
		display: block;
		width: 100%;
		height: 100%;
		border-radius: 0;
		object-fit: cover;
	}

	/* «Love what we do?»: a 384px column, its text the body size. */
	.support {
		display: flex;
		flex-direction: column;
		max-width: 24rem;
	}

	.support .display {
		margin-bottom: 0.8rem;
	}

	.support :global(.intro) {
		margin-bottom: 1.375rem;
		font-size: var(--vit-type-body);
	}

	.support :global(.feature-list) {
		gap: 0.8rem;
	}

	@media (min-width: 901px) {
		.inner {
			padding-top: 8rem;
		}

		/* The heading stands clear of the décor at the page's left edge, on
		   two lines. */
		.services .display {
			margin-left: 7.4rem;
			max-width: 17.5rem;
		}

		/* The services start level with the intro's foot, to its right. */
		.services > :global(.scatter) {
			margin-top: -5.5rem;
		}
	}

	@media (max-width: 900px) {
		.display {
			font-size: var(--vit-type-h1);
		}

		.gallery {
			margin-inline: 0;
			margin-bottom: 0;
		}

		.pair .photo:last-child {
			margin-top: 0;
		}

		.services header,
		.support {
			max-width: none;
		}
	}
</style>
