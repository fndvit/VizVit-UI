<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import type { MilestoneData } from '../../content/types.js';
	import AddSlot from '../../edit/chrome/AddSlot.svelte';
	import { collectionEditing } from '../../edit/collection.svelte.js';
	import type { CollectionRef } from '../../edit/types.js';
	import type { TimelineFormat } from '../../utils/milestone-list-contract.js';
	import { untrack } from 'svelte';
	import { timelineYearId, timelineYears } from '../../utils/milestones.js';
	import TimelineEntry from './TimelineEntry.svelte';
	import type { MilestoneEditMap } from './TimelineMilestone.svelte';

	/**
	 * The foundation's history as a RAIL: one vertical line down the middle,
	 * the entries hanging off it on alternating sides, newest first, under a
	 * band per year. The /timeline page's drawing — `Timeline` keeps the
	 * horizontal track of the home slice.
	 *
	 * The years UNFOLD AS THE READER SCROLLS. The document the server sends
	 * has every year open — that is what a reader without JavaScript, a
	 * print and a crawler get. Once the script runs (and the reader has not
	 * asked for reduced motion) the years below the newest fold to their
	 * line, and each opens — its entries arriving one after another — as its
	 * line nears the bottom of the screen. Nothing is clicked. A year that has
	 * opened stays open.
	 *
	 * A folded year is never out of reach: the scrubber, an anchor in the URL
	 * (`#timeline-year-2024`, `#timeline-entry-12`) and keyboard focus moving
	 * into one all open it — and every year above it — at once, without the
	 * animation, so what the reader is taken to does not move under them.
	 * `timelinereveal`, dispatched on a year's band or anything inside it and
	 * bubbling here, is that request. `open="all"` never folds: what a filter
	 * and an editing host want.
	 *
	 * The order is NOT the host's: `timelineYears` sorts newest first, so
	 * the one list a host loads serves this and the oldest-first track.
	 *
	 * On a narrow screen the rail moves to the left edge and every entry
	 * hangs off it in one column — and so it does, at any width, in the
	 * `short` format: one line an entry, all from the same left edge.
	 *
	 * CHANGING THE FORMAT is a move, not a cut. The entry the reader was
	 * looking at stays where it was on the screen (the page is scrolled by
	 * however far it moved in the document), and every entry in sight
	 * travels from where its title stood to where it stands now, while the
	 * pictures fold in or away. Under reduced motion the first half still
	 * happens and the second does not.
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
	// A host that can add rows needs every year reachable at once.
	const allOpen = $derived(open === 'all' || list.add !== undefined);

	let root = $state<HTMLElement>();
	/** True once the script folds years: never on the server, never under reduced motion. */
	let folding = $state(false);
	/** The years the reader has reached (or been taken to). */
	let unfolded = $state<Record<string, boolean>>({});
	/** Set for one frame around an on-demand unfold, so it does not animate. */
	let instant = $state(false);

	/** Set for the length of a change of format: what arrives with it fades in. */
	let switching = $state(false);
	const SWITCH_MS = 600;

	interface Stand {
		left: number;
		top: number;
	}
	/** Where the titles in sight stood before the format changed, by entry id. */
	let stood: { titles: Record<string, Stand>; anchor: string | null } | null = null;

	const titleOf = (entry: Element): Element | null => entry.querySelector('h3');

	// Before the document changes: where each title in sight stands, and
	// which entry the reader is at — the first whose title is on screen,
	// once the rail's top has scrolled away (at the page's top the heading
	// is the anchor, and nothing needs correcting).
	$effect.pre(() => {
		void format;
		const rail = untrack(() => root);
		if (!rail || typeof window === 'undefined') return;
		const screen = window.innerHeight;
		const titles: Record<string, Stand> = {};
		let anchor: string | null = null;
		const scrolled = rail.getBoundingClientRect().top < 0;
		for (const entry of rail.querySelectorAll('article[id]')) {
			const box = titleOf(entry)?.getBoundingClientRect();
			if (!box || box.height === 0 || box.bottom < -screen || box.top > 2 * screen) continue;
			titles[entry.id] = { left: box.left, top: box.top };
			if (scrolled && anchor === null && box.top >= 0 && box.top < screen) anchor = entry.id;
		}
		stood = { titles, anchor };
	});

	// After it has: hold the reader's entry still, then let the others travel.
	$effect(() => {
		void format;
		const rail = untrack(() => root);
		const before = stood;
		stood = null;
		if (!rail || !before || Object.keys(before.titles).length === 0) return;
		const now = (id: string): DOMRect | undefined => {
			const entry = rail.querySelector(`#${CSS.escape(id)}`);
			return entry ? titleOf(entry)?.getBoundingClientRect() : undefined;
		};
		const was = before.anchor ? before.titles[before.anchor] : undefined;
		const held = before.anchor ? now(before.anchor) : undefined;
		if (was && held && Math.abs(held.top - was.top) >= 1) {
			window.scrollBy({ top: held.top - was.top, behavior: 'instant' });
		}
		if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
		for (const [id, from] of Object.entries(before.titles)) {
			const to = now(id);
			const item = rail.querySelector(`#${CSS.escape(id)}`)?.closest('li');
			if (!to || !item || typeof item.animate !== 'function') continue;
			const dx = from.left - to.left;
			const dy = from.top - to.top;
			if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
			item.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], {
				duration: SWITCH_MS,
				easing: 'cubic-bezier(0.3, 0.8, 0.3, 1)'
			});
		}
		switching = true;
		const done = setTimeout(() => (switching = false), SWITCH_MS + 100);
		return () => clearTimeout(done);
	});

	const isFolded = (year: string, index: number): boolean =>
		folding && !allOpen && index > 0 && !unfolded[year];

	/** Opens `year` and every year above it, at once: the reader is being taken there. */
	function revealThrough(year: string): void {
		const index = years.findIndex((group) => group.year === year);
		if (index < 0) return;
		const pending = years.slice(0, index + 1).filter((group, at) => isFolded(group.year, at));
		if (pending.length === 0) return;
		instant = true;
		for (const group of pending) unfolded[group.year] = true;
		requestAnimationFrame(() => requestAnimationFrame(() => (instant = false)));
	}

	const yearOf = (target: EventTarget | null): string | undefined =>
		target instanceof Element
			? (target.closest<HTMLElement>('[data-year]')?.dataset.year ?? undefined)
			: undefined;

	$effect(() => {
		const rail = root;
		// Read here so the effect re-runs — and re-observes — when a filter changes the bands.
		const bands = years.length;
		if (!rail || allOpen || bands === 0) return;
		if (typeof IntersectionObserver === 'undefined') return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		folding = true;

		// A band opens when its line comes within a sixth of the screen's foot —
		// ONE AT A TIME, in order: folded years are only their lines, so several
		// can stand on screen together, and opening them all at once would hand
		// the reader the whole history in one go. The next waits until the one
		// before it has finished opening and, grown, has pushed it back down;
		// if it is still on screen then (a short year), it opens in its turn.
		const onScreen: Record<string, boolean> = {};
		let opening = false;
		let settle: ReturnType<typeof setTimeout> | undefined;
		const opened = () => {
			clearTimeout(settle);
			opening = false;
			// A frame later: the observer has seen where the bands now stand.
			requestAnimationFrame(() => requestAnimationFrame(step));
		};
		const step = () => {
			if (opening) return;
			const next = years.find((group, index) => isFolded(group.year, index));
			if (!next || !onScreen[next.year]) return;
			opening = true;
			unfolded[next.year] = true;
			// The transition's end is the signal; this is for the one that never
			// ran (a band opened at once meanwhile).
			settle = setTimeout(opened, 1200);
		};
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					const year = yearOf(entry.target);
					if (year) onScreen[year] = entry.isIntersecting;
				}
				step();
			},
			{ rootMargin: '0px 0px -16% 0px' }
		);
		for (const band of rail.querySelectorAll('[data-year]')) observer.observe(band);
		// A band has finished opening (or was opened at once): the next may go.
		const onOpened = (event: TransitionEvent) => {
			// A band's own fold — an entry's text grows by the same property.
			if (event.propertyName !== 'grid-template-rows') return;
			if (!(event.target instanceof Element) || !event.target.classList.contains('fold')) return;
			opened();
		};
		rail.addEventListener('transitionend', onOpened);
		rail.addEventListener('transitioncancel', onOpened);

		const onReveal = (event: Event) => {
			const year = yearOf(event.target);
			if (year) revealThrough(year);
		};
		// An anchor in the URL: open what it names, then land on it again —
		// the browser's own jump ran before anything was folded.
		const revealHash = () => {
			const id = decodeURIComponent(window.location.hash.slice(1));
			const target = id ? document.getElementById(id) : null;
			const year = target && rail.contains(target) ? yearOf(target) : undefined;
			if (!target || !year) return;
			revealThrough(year);
			requestAnimationFrame(() => requestAnimationFrame(() => target.scrollIntoView()));
		};

		rail.addEventListener('timelinereveal', onReveal);
		rail.addEventListener('focusin', onReveal);
		window.addEventListener('hashchange', revealHash);
		revealHash();

		return () => {
			observer.disconnect();
			clearTimeout(settle);
			rail.removeEventListener('transitionend', onOpened);
			rail.removeEventListener('transitioncancel', onOpened);
			rail.removeEventListener('timelinereveal', onReveal);
			rail.removeEventListener('focusin', onReveal);
			window.removeEventListener('hashchange', revealHash);
		};
	});
</script>

<div
	bind:this={root}
	class={`rail ${format}`}
	class:folding={folding && !allOpen}
	class:instant
	class:switching
	style={`--switch-ms: ${SWITCH_MS}ms`}
	role="region"
	aria-label={config.messages.timeline_label()}
>
	{#each years as group, yearIndex (group.year)}
		{@const folded = isFolded(group.year, yearIndex)}
		<section
			class="year"
			class:folded
			class:arriving={folding && !allOpen && yearIndex > 0 && !folded}
			id={timelineYearId(group.year)}
			data-year={group.year}
			data-folded={folded ? '' : undefined}
		>
			<header>
				<h2>{group.year}</h2>
				<span class="rule" aria-hidden="true"></span>
			</header>
			<div class="fold">
				<div class="fold-inner">
					<ol>
						{#each group.entries as entry, index (entry.milestone.id)}
							{@const before = list.addBefore(entry.milestone.id)}
							<li class={entry.side} style={`grid-row: ${index + 1} / span 2; --n: ${index}`}>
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
				</div>
			</div>
		</section>
	{/each}
	{#if list.add}
		<div class="add-slot end"><AddSlot op={list.add} /></div>
	{/if}
</div>

<style>
	.rail {
		position: relative;
		--rail-ease: cubic-bezier(0.3, 0.8, 0.3, 1);
	}

	/* The rail itself, behind everything that hangs off it — an entry's
	   node included (`TimelineEntry` lifts it above this line). */
	.rail::before {
		content: '';
		position: absolute;
		z-index: 0;
		top: 0;
		bottom: 0;
		left: 50%;
		width: 1px;
		background: var(--color-navy);
		/* Between two formats the line travels with the entries. */
		transition: left var(--switch-ms) var(--rail-ease);
	}

	.year {
		position: relative;
		/* Clear of the fixed nav when the scrubber brings the reader here. */
		scroll-margin-top: calc(var(--vit-splash-offset) + var(--space-3));
	}

	header {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding-block: var(--space-2);
	}

	h2 {
		position: relative;
		margin: 0;
		font-size: var(--vit-type-h2);
		font-weight: var(--vit-weight-xthin);
		line-height: 1.2;
		color: var(--color-ink-muted);
		font-variant-numeric: tabular-nums;
	}

	.rule {
		flex: 1;
		border-top: 1px dotted var(--color-axis);
	}

	/* The year's entries, as a row that can be nothing or its content: an
	   animatable height. Open unless the script has folded it. */
	.fold {
		display: grid;
		grid-template-rows: 1fr;
	}

	.fold-inner {
		min-height: 0;
	}

	.folding .fold {
		transition: grid-template-rows 0.9s var(--rail-ease);
	}

	.folding .fold-inner {
		overflow: hidden;
	}

	.folded .fold {
		grid-template-rows: 0fr;
	}

	/* Taken there, not scrolled to: it is simply open. */
	.instant .fold {
		transition: none;
	}

	ol {
		list-style: none;
		margin: 0;
		padding: var(--space-4) 0 var(--space-5);
		display: grid;
		grid-template-columns: 1fr 1fr;
		/* The gutter the rail runs down — `TimelineEntry` hangs its node off
		   the line, half of this away from its own inner edge. */
		column-gap: 12rem;
		row-gap: var(--space-4);
	}

	/* Each entry spans two rows, so the next one — on the other side —
	   starts beside its lower half: the design's stagger, not a table. The
	   left column starts in from the year's number, as drawn. */
	li.left {
		grid-column: 1;
		padding-left: clamp(0rem, 8vw - 2rem, 6.625rem);
	}

	li.right {
		grid-column: 2;
	}

	/* A year the reader has scrolled to: its entries arrive one after
	   another, from just below their places. */
	.arriving li {
		animation: entry-in 0.7s var(--rail-ease) both;
		animation-delay: calc(0.15s + min(var(--n), 8) * 0.11s);
	}

	.instant .arriving li {
		animation: none;
	}

	@keyframes entry-in {
		from {
			opacity: 0;
			translate: 0 2rem;
		}

		to {
			opacity: 1;
			translate: 0 0;
		}
	}

	/* THE SHORT FORMAT: one column off a rail near the left edge, a line
	   an entry. The year's number stands to the LEFT of the rail and its
	   dotted rule crosses it; `TimelineEntry` hangs its node off the line
	   and starts its text 5.875rem to the right of it. */
	.short.rail {
		--rail-short-line: 7.375rem;
	}

	.short.rail::before {
		left: var(--rail-short-line);
	}

	.short ol {
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0.875rem;
		padding: var(--space-3) 0 var(--space-4) calc(var(--rail-short-line) + 5.875rem);
	}

	.short li.left,
	.short li.right {
		grid-column: 1;
		/* Beats the inline span: one column has nothing to stagger against. */
		grid-row: auto !important;
		min-width: 0;
		padding-inline: 0;
	}

	/* What a change of format brings in — the pictures, the one-line text —
	   arrives as the entries reach their places: the collage drawn from its
	   top edge down, the text faded in. */
	.switching :global(.stage),
	.switching :global(.brief) {
		animation: format-in var(--switch-ms) var(--rail-ease) both;
	}

	@keyframes format-in {
		from {
			opacity: 0;
			clip-path: inset(0 0 100% 0);
		}

		to {
			opacity: 1;
			clip-path: inset(0 0 0 0);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.rail::before {
			transition: none;
		}

		.switching :global(.stage),
		.switching :global(.brief) {
			animation: none;
		}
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
		.rail::before,
		.short.rail::before {
			left: 0.25rem;
		}

		header {
			padding-left: 1.25rem;
		}

		ol,
		.short ol {
			grid-template-columns: minmax(0, 1fr);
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
