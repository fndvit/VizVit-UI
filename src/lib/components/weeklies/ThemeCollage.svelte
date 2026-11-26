<script module lang="ts">
	import type { EditDescriptor, PropertyDescriptor } from '../../edit/types.js';

	/**
	 * Which of a theme's fields are editable where the collage renders:
	 * the name inline, the picture through the frame's panel. No collection
	 * ops — themes are managed where the weeklies are filed.
	 */
	export interface ThemeEditMap {
		name?: EditDescriptor;
		image?: PropertyDescriptor;
		/** Accessible name for the frame, e.g. "Tema Medi ambient". */
		label?: string;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ThemeData } from '../../content/types.js';
	import { getEditAdapter } from '../../edit/context.js';
	import Editable from '../../edit/Editable.svelte';
	import EditFrame from '../../edit/chrome/EditFrame.svelte';
	import EditPanel from '../../edit/chrome/EditPanel.svelte';
	import CardMedia from '../ui/CardMedia.svelte';
	import Link from '../ui/Link.svelte';

	/**
	 * The weeklies' themes as four labelled pictures, the way the home page
	 * offers them: a staggered collage — one picture lower left with its
	 * name reading up its side, one mid with the name under it, one high
	 * right with the name over it, one under that with the name reading
	 * down its side — every picture in the plum of the brand (the photo's
	 * light over the wine), full colour under the pointer. A theme without a
	 * picture is the grey placeholder, so a missing picture reads as
	 * missing. Each is a link to the theme's weeklies.
	 *
	 * ONE STRUCTURE for the four: every picture is the same square at the
	 * same inset of its column — each item keeps a gutter either side for a
	 * name that reads up or down — and a name is one line, cut with an
	 * ellipsis at the picture's side, so no title's length moves or resizes
	 * a picture. The stagger is whole steps of one unit.
	 *
	 * The `lead` snippet — the band's heading, intro and search — is laid
	 * INSIDE the collage's grid, over the first two columns of its first
	 * row, so the high-right picture sits level with the heading and the
	 * low-left ones start under the lead, whatever the copy's length.
	 */
	interface Props {
		themes: ThemeData[];
		/** Where a theme leads: the host's weeklies index filtered by it. */
		themeHref: (theme: ThemeData) => string;
		/** Marks a theme's fields editable where an edit adapter is active. */
		editFor?: (theme: ThemeData) => ThemeEditMap | undefined;
		lead?: Snippet;
	}

	let { themes, themeHref, editFor, lead }: Props = $props();

	const adapter = getEditAdapter();
	const shown = $derived(themes.slice(0, 4));

	// While the name is being edited the theme is text, not a link: a caret
	// inside an anchor still navigates on click (the WeeklieCard rule).
	const editing = $derived(adapter?.isEditing ?? false);
</script>

<div class="collage">
	{#if lead}
		<div class="lead">{@render lead()}</div>
	{/if}
	{#each shown as theme, i (theme.slug)}
		{@const edit = editFor?.(theme)}
		{@const rows = edit?.image ? [{ descriptor: edit.image, value: theme.imageUrl ?? '' }] : []}
		{@const nameEditing = edit?.name !== undefined && editing}
		<div
			class="theme"
			class:first={i === 0}
			class:second={i === 1}
			class:third={i === 2}
			class:fourth={i === 3}
		>
			<EditFrame
				spec={rows.length > 0 ? { label: edit?.label ?? theme.name, hasPanel: true } : undefined}
			>
				{#snippet panel()}
					<EditPanel {rows} />
				{/snippet}
				{#if nameEditing}
					<span class="item">
						<span class="label">
							<Editable edit={edit?.name} value={theme.name}>
								{#snippet children(text, attrs)}<span {...attrs}>{text}</span>{/snippet}
							</Editable>
						</span>
						<span class="picture" class:blank={!theme.imageUrl}>
							{#if theme.imageUrl}
								<img src={theme.imageUrl} alt="" loading="lazy" />
							{:else}
								<CardMedia src={null} alt="" />
							{/if}
						</span>
					</span>
				{:else}
					<Link href={themeHref(theme)} class="item">
						<span class="label">{theme.name}</span>
						<span class="picture" class:blank={!theme.imageUrl}>
							{#if theme.imageUrl}
								<img src={theme.imageUrl} alt="" loading="lazy" />
							{:else}
								<CardMedia src={null} alt="" />
							{/if}
						</span>
					</Link>
				{/if}
			</EditFrame>
		</div>
	{/each}
</div>

<style>
	/* Three columns, two rows: the lead over the first two of the top row,
	   the third picture beside it, the rest on the second row. */
	.collage {
		/* The gutter a sideways name stands in, either side of every picture;
		   the picture's side; and the stagger's one unit. */
		/* The design's measures (of 1440): pictures 280 square, 300 from one
		   column's to the next, a name 24 high in a gutter of 27. Narrower
		   than three columns, the picture gives. */
		--theme-gutter: 1.6875rem;
		--theme-side: min(17.5rem, (100cqw - 4.125rem) / 3 - 1.25rem);

		/* Its own width is the pictures' measure (`cqw`). */
		container-type: inline-size;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 18.75rem));
		/* The first column starts a little inside the lead's edge. */
		padding-inline-start: 4.125rem;
		gap: 0;
		align-items: start;
	}

	/* The lead keeps the band's own edge: back out of the columns' inset. */
	.lead {
		grid-column: 1 / 3;
		grid-row: 1;
		margin-inline-start: -4.125rem;
	}

	.third {
		grid-column: 3;
		grid-row: 1;
		/* Its name starts a little under the lead's heading. */
		margin-top: 2.4375rem;
	}

	/* The second row, as the design staggers it: the outer two level, a
	   little under the third picture; the middle one five rem higher,
	   beside it. */
	.first {
		grid-column: 1;
		grid-row: 2;
		margin-top: 1.25rem;
	}

	.second {
		grid-column: 2;
		grid-row: 2;
		margin-top: -3.75rem;
	}

	.fourth {
		grid-column: 3;
		grid-row: 2;
		margin-top: 1.25rem;
	}

	/* Every item is the same three columns — gutter, picture, gutter — and
	   three rows — a name's line, the picture, a name's line — so the four
	   pictures are one size and stand at one inset, wherever the name is. */
	.theme :global(.item) {
		display: grid;
		grid-template-columns: var(--theme-gutter) var(--theme-side) var(--theme-gutter);
		grid-template-rows: auto auto auto;
		/* A column is narrower than the item: the gutters lap the neighbours'. */
		justify-self: center;
		row-gap: 0.125rem;
		color: var(--color-navy);
		text-decoration: none;
	}

	.picture {
		grid-column: 2;
		grid-row: 2;
	}

	/* One line, never longer than the picture's side. */
	.label {
		grid-column: 2;
		min-width: 0;
		max-width: 100%;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		font-size: var(--vit-type-h3);
		font-weight: var(--vit-weight-bold);
		letter-spacing: 0.01em;
		text-transform: uppercase;
		line-height: 1.1;
	}

	/* The name's side: up the left, under, over, down the right. Sideways,
	   a name starts at the picture's top and is cut at its foot. */
	.first .label,
	.fourth .label {
		grid-row: 2;
		writing-mode: vertical-rl;
		max-width: none;
		max-height: 100%;
		align-self: start;
	}

	.first .label {
		grid-column: 1;
		justify-self: start;
		transform: rotate(180deg);
		/* Reading upwards, it ends at the picture's top — where the design
		   stands it. */
		align-self: start;
	}

	.fourth .label {
		grid-column: 3;
		justify-self: end;
	}

	.second .label {
		grid-row: 3;
		justify-self: end;
	}

	.third .label {
		grid-row: 1;
		justify-self: start;
	}

	/* The plum: a grey photo lending its light to a wine deepened with ink,
	   so the shadows go plum and the lights a pale pink. */
	.picture {
		display: block;
		aspect-ratio: 1;
		width: 100%;
		overflow: hidden;
		background: var(--color-plum);
	}

	.picture img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: grayscale(1) contrast(1.05);
		mix-blend-mode: luminosity;
		transition: filter 400ms ease;
	}

	.theme :global(.item:hover .picture img) {
		filter: none;
		mix-blend-mode: normal;
	}

	/* No picture yet: the site's grey placeholder, square-cornered here. */
	.picture.blank {
		background: var(--color-band-grey);
	}

	.picture.blank :global(.placeholder) {
		height: 100%;
		border-radius: 0;
	}

	@media (max-width: 900px) {
		/* Two columns of equal pictures, every name on one line above its own. */
		.collage {
			--theme-gutter: 0px;
			--theme-side: 100%;

			grid-template-columns: repeat(2, minmax(0, 1fr));
			padding-inline-start: 0;
			column-gap: var(--space-4);
			row-gap: var(--space-5);
		}

		.theme :global(.item) {
			justify-self: stretch;
		}

		.lead {
			grid-column: 1 / 3;
			margin-inline-start: 0;
		}

		.first,
		.second,
		.third,
		.fourth {
			grid-column: auto;
			grid-row: auto;
			margin-top: 0;
		}

		.theme .label {
			grid-column: 2;
			grid-row: 1;
			justify-self: start;
			align-self: auto;
			max-width: 100%;
			max-height: none;
			writing-mode: horizontal-tb;
			transform: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.picture img {
			transition: none;
		}
	}
</style>
