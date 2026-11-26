<script module lang="ts">
	import type { RemovableMap } from '../../edit/collection.svelte.js';
	import type { EditDescriptor, PropertyDescriptor, RecordTarget } from '../../edit/types.js';

	/**
	 * Which of the area's fields are editable at this render site: the two
	 * localized texts inline (EditDescriptor), the category, the area's own
	 * destination and the editorial state through the frame's panel
	 * (PropertyDescriptor), and the host's record form behind the pencil. The
	 * collage stays out of the panel: an area carries an ARRAY of images,
	 * which the record form owns — the `MilestoneEditMap` rule. The list
	 * (`TimelineAreas`) injects `removeOp` from its `collection`, like every
	 * other list.
	 */
	export interface TimelineAreaEditMap extends RemovableMap {
		title?: EditDescriptor;
		body?: EditDescriptor;
		category?: PropertyDescriptor;
		/** The area's own destination (a `url` row); empty leaves the category's history. */
		href?: PropertyDescriptor;
		/** Editorial-state `flag` row; on while the area is not a draft. */
		status?: PropertyDescriptor;
		/** The host's full form for this row: the frame's pencil. */
		record?: RecordTarget & { id: string | number };
		/** Accessible name for the frame, e.g. "Àrea: Laboratori". */
		label?: string;
	}
</script>

<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import { MILESTONE_CATEGORIES, type TimelineAreaData } from '../../content/types.js';
	import DraftBadge from '../../edit/chrome/DraftBadge.svelte';
	import EditFrame from '../../edit/chrome/EditFrame.svelte';
	import EditPanel from '../../edit/chrome/EditPanel.svelte';
	import Editable from '../../edit/Editable.svelte';
	import { milestoneCategoryLabel } from '../../utils/milestones.js';
	import ImageCollage from '../ui/ImageCollage.svelte';
	import InlineText from '../ui/InlineText.svelte';
	import ArrowLink from '../ui/ArrowLink.svelte';
	import ShapeMarker from '../ui/ShapeMarker.svelte';
	import type { ShapeMarkerName } from '../ui/tile-shapes.js';

	/**
	 * One area of the home timeline: the heading, the paragraph, the link to
	 * that area's history and the collage. A `<section>` in the flow; the
	 * `id` is what the rail's anchors point at. Where the link goes is the
	 * host's answer, passed down as `href` by `TimelineAreas`.
	 *
	 * Read as plain content (no stage: a narrow screen, reduced motion, no
	 * JavaScript, an editing host) it wears its own NODE — the area's tile
	 * of the mosaic, ticked to the heading — in the gutter where
	 * `TimelineAreas` draws the rail. On the stage the rail carries the
	 * nodes and the names itself, so the list asks for none (`node` unset)
	 * and says which row of the rail the heading stands on (`row`).
	 */
	interface Props {
		area: TimelineAreaData;
		/** Where the area leads — `areaDestination` — or null for no link. */
		href: string | null;
		/** The section's id — the rail's anchor target. */
		id: string;
		/**
		 * Where the reader is: on the stage the current area is the open one
		 * and one passed or to come is closed to its line on the rail (see
		 * TimelineAreas). `TimelineAreas` sets it; alone, an area is current.
		 */
		state?: 'passed' | 'current' | 'upcoming';
		/** The area's own node, drawn beside the heading; unset where a rail draws the nodes. */
		node?: ShapeMarkerName;
		/** On the stage: the rail row the heading stands on — the area's index. */
		row?: number;
		/** Marks fields editable where an edit adapter is active. */
		edit?: TimelineAreaEditMap;
	}

	let { area, href, id, state = 'current', node, row = 0, edit }: Props = $props();

	const config = getUiConfig();

	/**
	 * The panel rows, zipped from the map's descriptors and this area's
	 * values; the category select's options come from the same labels the
	 * chips render, filled here so the host never re-derives them.
	 */
	const panelRows = $derived(
		[
			edit?.category && {
				descriptor: {
					// A section that is no category's is the row's own «—», which
					// the panel offers for a `nullable` descriptor.
					...edit.category,
					options: MILESTONE_CATEGORIES.map((category) => ({
						value: category,
						label: milestoneCategoryLabel(category, config.messages)
					}))
				},
				value: area.category ?? ''
			},
			edit?.href && { descriptor: edit.href, value: area.href ?? '' },
			edit?.status && { descriptor: edit.status, value: !area.draft }
		].filter((row) => row !== undefined)
	);

	const frameSpec = $derived(
		edit && (panelRows.length > 0 || edit.removeOp || edit.record)
			? {
					label: edit.label ?? area.title,
					hasPanel: panelRows.length > 0,
					removeOp: edit.removeOp,
					record: edit.record
				}
			: undefined
	);

	// «To our lab timeline»: the area's name mid-sentence, so lowercased —
	// the heading above it is what carries the capital.
	const linkLabel = $derived(
		config.messages.timeline_toArea({ area: area.title.toLocaleLowerCase() })
	);
</script>

<section
	class="area"
	class:passed={state === 'passed'}
	class:current={state === 'current'}
	class:upcoming={state === 'upcoming'}
	{id}
	aria-labelledby={`${id}-title`}
	style={`--vit-area-row: ${row}`}
>
	<EditFrame spec={frameSpec}>
		{#snippet panel()}
			<EditPanel rows={panelRows} />
		{/snippet}
		<div class="layout">
			<div class="text">
				{#if area.draft}<DraftBadge />{/if}
				<div class="head">
					{#if node}
						<span class="node" aria-hidden="true"><ShapeMarker marker={node} /></span>
					{/if}
					<Editable edit={edit?.title} value={area.title}>
						{#snippet children(text, attrs)}<h3 id={`${id}-title`} {...attrs}>{text}</h3>{/snippet}
					</Editable>
				</div>
				{#if area.body}
					<Editable edit={edit?.body} value={area.body}>
						{#snippet children(text, attrs)}
							<p class="body" {...attrs}><InlineText {text} {attrs} /></p>
						{/snippet}
					</Editable>
				{/if}
				{#if href}
					<p class="more"><ArrowLink {href} text={linkLabel} /></p>
				{/if}
			</div>
			<!-- An area without pictures keeps the collage's place, in grey: what
			     is missing shows as missing. -->
			<div class="collage">
				<ImageCollage images={area.images} placeholder />
			</div>
		</div>
	</EditFrame>
</section>

<style>
	/* An area in the flow: its heading, its text, its link, its collage. The
	   gutter to its left is the rail's (`TimelineAreas` draws the line); the
	   two measures below are that component's too, spelled here because this
	   one reads them for its own node. */
	.area {
		--vit-area-node: 1.75rem;
		--vit-area-gutter: 4.75rem;

		padding-block: var(--space-4);
		box-sizing: border-box;
		/* A rail anchor lands with the heading just under the fixed nav. */
		scroll-margin-top: var(--vit-splash-offset);
	}

	/* One column: the text, then the collage beneath it, at the design's
	   measure — the right of the screen is the decor's. */
	.layout {
		max-width: 62%;
	}

	.text {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		color: var(--color-navy);
	}

	.head {
		position: relative;
	}

	/* The area's own node: on the rail's line, in the gutter, level with the
	   heading's middle and ticked to it. The tick lies under the tile. */
	.node {
		position: absolute;
		top: 50%;
		left: calc(-1 * var(--vit-area-gutter));
		width: var(--vit-area-node);
		height: var(--vit-area-node);
		transform: translateY(-50%);
		--vit-marker-size: var(--vit-area-node);
	}

	.node::before {
		content: '';
		position: absolute;
		top: 50%;
		left: 50%;
		z-index: -1;
		width: calc(var(--vit-area-gutter) - var(--vit-area-node) / 2 - var(--space-2));
		height: 1px;
		background: var(--color-navy);
	}

	.node :global(svg) {
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
	}

	/* The design's open area: its name large and light. */
	h3 {
		margin: 0;
		font-size: var(--text-2xl);
		font-weight: 300;
		letter-spacing: -0.01em;
		line-height: var(--leading-tight);
	}

	.body {
		margin: 0;
		max-width: 32ch;
		font-size: var(--text-base);
		font-weight: 300;
		line-height: 1.3;
	}

	.body :global(strong) {
		font-weight: 700;
	}

	/* «To our **lab timeline** ————→»: the wording carries the bold, and a
	   long rule with a head runs on from it. */
	.more {
		margin: 0;
		font-size: var(--text-sm);
		font-weight: 300;
	}

	.collage {
		margin-top: var(--space-3);
	}

	@media (max-width: 900px) {
		.area {
			--vit-area-node: 1.25rem;
			--vit-area-gutter: 2.75rem;
		}

		.layout {
			max-width: none;
		}
	}
</style>
