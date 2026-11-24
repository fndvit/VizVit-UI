<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import type { MilestoneData } from '../../content/types.js';
	import AddSlot from '../../edit/chrome/AddSlot.svelte';
	import { collectionEditing } from '../../edit/collection.svelte.js';
	import type { CollectionRef } from '../../edit/types.js';
	import type { TimelineFormat } from '../../utils/milestone-list-contract.js';
	import { timelineYearId, timelineYears } from '../../utils/milestones.js';
	import TimelineEntry from './TimelineEntry.svelte';
	import type { MilestoneEditMap } from './TimelineMilestone.svelte';

	/**
	 * The foundation's history as a RAIL: one vertical line down the middle,
	 * the entries hanging off it on alternating sides, newest first, under a
	 * band per year. The /timeline page's drawing — `Timeline` keeps the
	 * horizontal track of the home slice and the transparency list.
	 *
	 * Each year is a native disclosure (`<details>`): the newest opens, the
	 * older ones are their line until asked for, and it works before any
	 * script runs. `open="all"` opens every year — what an editing host and a
	 * print want. A year's band carries `timelineYearId(year)`, the anchor
	 * the year scrubber links to.
	 *
	 * The order is NOT the host's: `timelineYears` sorts newest first, so
	 * the one list a host loads serves this and the oldest-first track.
	 *
	 * On a narrow screen the rail moves to the left edge and every entry
	 * hangs off it in one column.
	 *
	 * Collection editing follows `Timeline`'s rule: an add slot before each
	 * entry and one at the end, a remove on each frame, and NO reorder — the
	 * date is the order.
	 */
	interface Props {
		milestones: MilestoneData[];
		format?: TimelineFormat;
		/** Which years start open: the newest alone, or every one. */
		open?: 'newest' | 'all';
		/** Edit descriptors for one milestone's fields; see TimelineMilestone. */
		editFor?: (milestone: MilestoneData) => MilestoneEditMap | undefined;
		/** Names the collection these milestones are rows of — add slots and removes. */
		collection?: CollectionRef;
	}

	let { milestones, format = 'expanded', open = 'newest', editFor, collection }: Props = $props();

	const config = getUiConfig();
	const list = collectionEditing<MilestoneData, MilestoneEditMap>(() => ({ collection, editFor }));
	const years = $derived(timelineYears(milestones));
	// A host that can add rows needs every year reachable without a click.
	const allOpen = $derived(open === 'all' || list.add !== undefined);
</script>

<div class={`rail ${format}`} role="region" aria-label={config.messages.timeline_label()}>
	{#each years as group, yearIndex (group.year)}
		<details class="year" id={timelineYearId(group.year)} open={allOpen || yearIndex === 0}>
			<summary>
				<h2>{group.year}</h2>
				<span class="rule" aria-hidden="true"></span>
			</summary>
			<ol>
				{#each group.entries as entry, index (entry.milestone.id)}
					{@const before = list.addBefore(entry.milestone.id)}
					<li class={entry.side} style:grid-row={`${index + 1} / span 2`}>
						{#if before}
							<div class="add-slot"><AddSlot op={before} /></div>
						{/if}
						<TimelineEntry
							milestone={entry.milestone}
							side={entry.side}
							{format}
							edit={list.mapFor(entry.milestone)}
						/>
					</li>
				{/each}
			</ol>
		</details>
	{/each}
	{#if list.add}
		<div class="add-slot end"><AddSlot op={list.add} /></div>
	{/if}
</div>

<style>
	.rail {
		position: relative;
	}

	/* The rail itself, behind everything that hangs off it. */
	.rail::before {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		left: 50%;
		width: 1px;
		background: var(--color-navy);
	}

	.year {
		position: relative;
	}

	summary {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		cursor: pointer;
		list-style: none;
		padding-block: var(--space-2);
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary:focus-visible {
		outline: 2px solid var(--color-brand);
		outline-offset: 4px;
	}

	h2 {
		margin: 0;
		font-size: var(--text-xl);
		font-weight: 300;
		color: var(--color-ink-muted);
		font-variant-numeric: tabular-nums;
	}

	.rule {
		flex: 1;
		border-top: 1px dotted var(--color-axis);
	}

	ol {
		list-style: none;
		margin: 0;
		padding: var(--space-4) 0 var(--space-5);
		display: grid;
		grid-template-columns: 1fr 1fr;
		/* The gutter the rail runs down — `TimelineEntry` places its node
		   half of it away from its inner edge. */
		column-gap: 6rem;
		row-gap: var(--space-5);
	}

	/* Each entry spans two rows, so the next one — on the other side —
	   starts beside its lower half: the design's stagger, not a table. */
	li.left {
		grid-column: 1;
		padding-left: var(--space-6);
	}

	li.right {
		grid-column: 2;
		padding-right: var(--space-6);
	}

	.short ol {
		row-gap: var(--space-3);
	}

	.add-slot {
		display: flex;
		justify-content: center;
		margin-bottom: var(--space-2);
	}

	.add-slot.end {
		position: relative;
		padding-block: var(--space-3);
	}

	@media (max-width: 720px) {
		.rail::before {
			left: 1.25rem;
		}

		summary {
			padding-left: 2.5rem;
		}

		ol {
			grid-template-columns: 1fr;
			padding-left: 2.5rem;
		}

		li.left,
		li.right {
			grid-column: 1;
			/* Beats the inline span: one column has nothing to stagger against. */
			grid-row: auto !important;
			padding-inline: 0;
		}
	}
</style>
