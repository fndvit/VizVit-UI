<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import { MILESTONE_CATEGORIES, type TimelineAreaData } from '../../content/types.js';
	import AddSlot from '../../edit/chrome/AddSlot.svelte';
	import DraftBadge from '../../edit/chrome/DraftBadge.svelte';
	import EditFrame from '../../edit/chrome/EditFrame.svelte';
	import EditPanel from '../../edit/chrome/EditPanel.svelte';
	import { collectionEditing } from '../../edit/collection.svelte.js';
	import Editable from '../../edit/Editable.svelte';
	import type { CollectionRef } from '../../edit/types.js';
	import { areaMarker, milestoneCategoryLabel } from '../../utils/milestones.js';
	import ArrowLink from '../ui/ArrowLink.svelte';
	import InlineText from '../ui/InlineText.svelte';
	import ShapeMarker from '../ui/ShapeMarker.svelte';
	import type { TimelineAreaEditMap } from './TimelineArea.svelte';

	/**
	 * The foundation's areas of work as a ROW of small blocks: a shape, the
	 * area's name, its paragraph and the link to that area's history —
	 * /transparency's «the Foundation focuses its activities in these three
	 * areas». The same `timeline_areas` rows the home page presents one
	 * screen at a time (`TimelineAreas`), read here at a glance: no collage,
	 * no scrolly.
	 *
	 * The shape is not stored. An area's category decides it (`areaMarker`,
	 * the rail's own map), so an area wears on this page the tile its entries
	 * wear on /timeline; a free section, which has no category, takes the
	 * default. Where the link goes is the host's answer (`areaHref`), as on
	 * the home page.
	 *
	 * Editing is the home page's map (`TimelineAreaEditMap`): the two texts
	 * inline, category / destination / state in the panel, the record form
	 * behind the pencil, and add / remove from the `collection`.
	 */
	interface Props {
		areas: TimelineAreaData[];
		/** Where an area leads — the host passes `areaDestination`; null for no link. */
		areaHref: (area: TimelineAreaData) => string | null;
		/** Names the row for assistive technology, when no heading does. */
		label?: string;
		editFor?: (area: TimelineAreaData) => TimelineAreaEditMap | undefined;
		collection?: CollectionRef;
	}

	let { areas, areaHref, label, editFor, collection }: Props = $props();

	const config = getUiConfig();
	const msg = $derived(config.messages);

	const list = collectionEditing<TimelineAreaData, TimelineAreaEditMap>(() => ({
		collection,
		editFor
	}));

	const categoryOptions = $derived(
		MILESTONE_CATEGORIES.map((category) => ({
			value: category,
			label: milestoneCategoryLabel(category, msg)
		}))
	);
</script>

{#if areas.length > 0 || list.add}
	<ul class="areas" aria-label={label}>
		{#each areas as area (area.id)}
			{@const edit = list.mapFor(area)}
			{@const href = areaHref(area)}
			{@const rows = [
				edit?.category && {
					descriptor: { ...edit.category, options: categoryOptions },
					value: area.category ?? ''
				},
				edit?.href && { descriptor: edit.href, value: area.href ?? '' },
				edit?.status && { descriptor: edit.status, value: !area.draft }
			].filter((row) => row !== undefined)}
			<li data-area={area.id}>
				<EditFrame
					spec={edit && (rows.length > 0 || edit.removeOp || edit.record)
						? {
								label: edit.label ?? area.title,
								hasPanel: rows.length > 0,
								removeOp: edit.removeOp,
								record: edit.record
							}
						: undefined}
				>
					{#snippet panel()}
						<EditPanel {rows} />
					{/snippet}
					<div class="area">
						<span class="shape"><ShapeMarker marker={areaMarker(area)} /></span>
						<div class="text">
							{#if area.draft}<DraftBadge />{/if}
							<Editable edit={edit?.title} value={area.title}>
								{#snippet children(text, attrs)}<h3 {...attrs}>{text}</h3>{/snippet}
							</Editable>
							{#if area.body}
								<Editable edit={edit?.body} value={area.body}>
									{#snippet children(text, attrs)}
										<p class="body" {...attrs}><InlineText {text} {attrs} /></p>
									{/snippet}
								</Editable>
							{/if}
							{#if href}
								<p class="more">
									<ArrowLink
										{href}
										text={msg.timeline_toArea({ area: area.title.toLocaleLowerCase() })}
									/>
								</p>
							{/if}
						</div>
					</div>
				</EditFrame>
			</li>
		{/each}
		{#if list.add}
			<li class="add-slot">
				<AddSlot op={list.add} />
			</li>
		{/if}
	</ul>
{/if}

<style>
	.areas {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
		gap: var(--space-4);
	}

	.areas > li {
		min-width: 0;
	}

	.area {
		display: flex;
		align-items: flex-start;
		gap: var(--space-3);
	}

	.shape {
		flex: none;
		display: inline-flex;
	}

	.text {
		flex: 1;
		min-width: 0;
	}

	h3 {
		margin: 0;
		font-size: var(--text-base);
		font-weight: 700;
		line-height: var(--leading-tight);
		color: var(--color-navy);
	}

	.body {
		margin: var(--space-1) 0 0;
		font-size: var(--text-sm);
		line-height: var(--leading-body);
		color: var(--color-ink);
	}

	.more {
		margin: var(--space-2) 0 0;
		text-align: right;
	}
</style>
