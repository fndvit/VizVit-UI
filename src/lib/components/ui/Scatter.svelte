<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';
	import { SCATTER_COLUMNS, scatterPlace, type ScatterPreset } from './scatter-presets.js';

	/**
	 * A list laid off the grid: each item on its own columns and nudged down
	 * by its own amount, the way the design scatters the mission's points,
	 * the services, the board. The places are a named PRESET
	 * (`scatter-presets`), decided by an item's index and nothing else — so
	 * the server and the browser agree, and no row stores a position.
	 *
	 * A real list: `ul`/`li` (or `ol`), in the items' order, which is the
	 * reading order whatever the eye sees. Below 720px the scatter is one
	 * column and the nudges are gone.
	 */
	interface Props {
		items: readonly T[];
		preset: ScatterPreset;
		/** One item's content; the index is the item's place in the list. */
		item: Snippet<[T, number]>;
		/** A stable identity per item; the index when absent. */
		key?: (item: T, index: number) => string | number;
		/** `ol` when the order is a fact (a ranking, steps). */
		as?: 'ul' | 'ol';
		/** Names the list for assistive technology, when no heading does. */
		label?: string;
	}

	let { items, preset, item, key, as = 'ul', label }: Props = $props();

	const placed = $derived(
		items.map((value, index) => {
			const place = scatterPlace(preset, index);
			return {
				value,
				index,
				id: key ? key(value, index) : index,
				style: `--scatter-col: ${place.col}; --scatter-span: ${place.span}; --scatter-shift: ${place.shift}rem`
			};
		})
	);
</script>

<svelte:element
	this={as}
	class="scatter"
	aria-label={label}
	style={`--scatter-columns: ${SCATTER_COLUMNS}`}
>
	{#each placed as entry (entry.id)}
		<li style={entry.style}>
			{@render item(entry.value, entry.index)}
		</li>
	{/each}
</svelte:element>

<style>
	.scatter {
		display: grid;
		grid-template-columns: repeat(var(--scatter-columns), minmax(0, 1fr));
		column-gap: var(--space-3);
		row-gap: var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.scatter > li {
		grid-column: var(--scatter-col) / span var(--scatter-span);
		margin-top: var(--scatter-shift);
		min-width: 0;
	}

	@media (max-width: 720px) {
		.scatter {
			grid-template-columns: minmax(0, 1fr);
		}

		.scatter > li {
			grid-column: 1;
			margin-top: 0;
		}
	}
</style>
