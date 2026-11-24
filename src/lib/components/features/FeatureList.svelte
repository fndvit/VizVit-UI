<script lang="ts">
	import type { PageItemData } from '../../content/types.js';
	import AddSlot from '../../edit/chrome/AddSlot.svelte';
	import { collectionEditing } from '../../edit/collection.svelte.js';
	import type { CollectionRef } from '../../edit/types.js';
	import Scatter from '../ui/Scatter.svelte';
	import type { ScatterPreset } from '../ui/scatter-presets.js';
	import FeatureItem, { type FeatureVariant, type PageItemEditMap } from './FeatureItem.svelte';

	/**
	 * One of a page's lists of small blocks, as an editor grows it: the
	 * mission's points (`marker`), the services (`rail`), a page's calls to
	 * action (`links`). The rows are the website's `page_items` of one
	 * `(page, section)`, in their stored order — which is the reading order
	 * whatever the eye sees.
	 *
	 * With a `scatter` preset the items are laid off the grid (`Scatter`);
	 * without one they are a plain list, a column for `marker` and `rail`, a
	 * row of links that wraps for `links`. Either way it is one `ul`.
	 *
	 * An empty list renders nothing — no heading of its own to orphan — but
	 * still offers its add slot to an editor.
	 */
	interface Props {
		items: PageItemData[];
		variant?: FeatureVariant;
		/** Lays the items off the grid; the name of a `SCATTER_PRESETS` entry. */
		scatter?: ScatterPreset;
		/** `rail` only: the labels' hue, and the edge they stand on. */
		tone?: 'navy' | 'magenta' | 'teal';
		side?: 'left' | 'right';
		/** Names the list for assistive technology, when no heading does. */
		label?: string;
		/**
		 * Edit descriptors per item — a function because each row needs its
		 * own identity. Returning undefined leaves that row read-only.
		 */
		editFor?: (item: PageItemData) => PageItemEditMap | undefined;
		/**
		 * Names the collection the items belong to (`scope` is the section).
		 * Set alongside an adapter with `applyOp`, it turns on the add slot
		 * and each frame's remove.
		 */
		collection?: CollectionRef;
	}

	let {
		items,
		variant = 'marker',
		scatter,
		tone = 'navy',
		side = 'left',
		label,
		editFor,
		collection
	}: Props = $props();

	// The structural half (add slot, per-item removal) — see collectionEditing.
	const list = collectionEditing<PageItemData, PageItemEditMap>(() => ({ collection, editFor }));
</script>

{#if scatter && items.length > 0}
	<Scatter {items} preset={scatter} {label} key={(entry) => entry.id}>
		{#snippet item(entry)}
			<FeatureItem item={entry} {variant} {tone} {side} edit={list.mapFor(entry)} />
		{/snippet}
	</Scatter>
	{#if list.add}
		<div class="add-slot"><AddSlot op={list.add} /></div>
	{/if}
{:else if items.length > 0 || list.add}
	<ul class={`feature-list ${variant}`} aria-label={label}>
		{#each items as entry (entry.id)}
			<li>
				<FeatureItem item={entry} {variant} {tone} {side} edit={list.mapFor(entry)} />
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
	.feature-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.feature-list.links {
		gap: var(--space-2);
	}

	.feature-list > li {
		min-width: 0;
	}

	.add-slot {
		margin-top: var(--space-3);
	}
</style>
