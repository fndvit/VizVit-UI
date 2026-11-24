<script lang="ts">
	import { timelineYearId } from '../../utils/milestones.js';

	/**
	 * The rail in miniature: its years down a column, a dot per entry under
	 * each, every year a link to its band on the rail. It follows the reader
	 * — the year whose band is on screen is marked current — and it is how
	 * the reader jumps years without scrolling through one.
	 *
	 * A plain list of in-page links first: it works with no script. With
	 * one, following a link also OPENS the band it lands on (a year is a
	 * `<details>` on `TimelineRail`, and an anchor to a closed one would
	 * land on its line with nothing under it), and an observer keeps
	 * `aria-current` on the year in view.
	 *
	 * Where it stands is its parent's layout (`TimelinePage` pins it beside
	 * the rail and drops it on narrow screens, where the rail's own year
	 * bands do the job).
	 */
	interface Props {
		/** The rail's years, newest first, with how many entries each holds. */
		years: { year: string; count: number }[];
		/** The navigation's accessible name. */
		label: string;
	}

	let { years, label }: Props = $props();

	/** Dots are a picture of density, not a count: a busy year stops at eight. */
	const MAX_DOTS = 8;

	let current = $state<string | null>(null);

	function open(year: string): void {
		const band = document.getElementById(timelineYearId(year));
		if (band instanceof HTMLDetailsElement) band.open = true;
	}

	$effect(() => {
		if (typeof IntersectionObserver === 'undefined') return;
		const bands = years
			.map(({ year }) => document.getElementById(timelineYearId(year)))
			.filter((band): band is HTMLElement => band !== null);
		// A plain record, not a Set: it is the observer's scratch, never rendered.
		const visible: Record<string, boolean> = {};
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					visible[entry.target.id] = entry.isIntersecting;
				}
				// The first band on screen, in the rail's own order.
				current = years.find(({ year }) => visible[timelineYearId(year)])?.year ?? current;
			},
			{ rootMargin: '-20% 0px -60% 0px' }
		);
		for (const band of bands) observer.observe(band);
		return () => observer.disconnect();
	});
</script>

<nav class="scrubber" aria-label={label}>
	<ol>
		{#each years as { year, count } (year)}
			<li>
				<a
					href={`#${timelineYearId(year)}`}
					aria-current={current === year ? 'true' : undefined}
					onclick={() => open(year)}>{year}</a
				>
				<span class="dots" aria-hidden="true">
					<!-- eslint-disable-next-line @typescript-eslint/no-unused-vars -->
					{#each { length: Math.min(count, MAX_DOTS) } as _, index (index)}<span class="dot"
						></span>{/each}
				</span>
			</li>
		{/each}
	</ol>
</nav>

<style>
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		align-items: flex-end;
	}

	li {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: var(--space-1);
	}

	a {
		font-size: var(--text-sm);
		font-variant-numeric: tabular-nums;
		color: var(--color-ink-secondary);
		text-decoration: none;
	}

	a:hover,
	a[aria-current='true'] {
		color: var(--color-ink);
		font-weight: 700;
	}

	a:focus-visible {
		outline: 2px solid var(--color-brand);
		outline-offset: 2px;
	}

	.dots {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding-right: 0.15rem;
	}

	.dot {
		width: 5px;
		height: 5px;
		border-radius: 50%;
		background: var(--color-axis);
	}
</style>
