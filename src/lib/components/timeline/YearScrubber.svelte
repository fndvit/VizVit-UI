<script module lang="ts">
	/** One entry as the scrubber dots it. */
	export interface ScrubberDot {
		/** The entry's row id — its anchor is `timelineEntryId(id)`. */
		id: number | string;
		/** The dot's accessible name: the entry's title and date. */
		label: string;
	}

	/** One year of the scrubber: its entries in runs of consecutive months. */
	export interface ScrubberYear {
		year: string;
		groups: ScrubberDot[][];
	}
</script>

<script lang="ts">
	import { timelineEntryId, timelineYearId } from '../../utils/milestones.js';

	/**
	 * The rail in miniature: its years down a column and, under each, A DOT
	 * PER ENTRY — the dots of entries in the same or in consecutive months
	 * close together, a space where a month or more went by with nothing
	 * (`timelineDotGroups` makes the runs; this draws them). So the column
	 * shows when each year was busy.
	 *
	 * Every dot and every year is a link to its place on the rail. With no
	 * script that is an ordinary in-page anchor. With one, following it asks
	 * the rail to open the year it lands in (`timelinereveal`, which opens
	 * every year above too — at once, so the target does not move), scrolls
	 * there smoothly, moves focus to the entry and plays the entry's brief
	 * highlight (`timelinearrive`). Under reduced motion the scroll is
	 * instant.
	 *
	 * It follows the reader: the entry nearest the middle of the screen has
	 * the current dot, and its year the current year.
	 *
	 * Where it stands is its parent's layout (`TimelinePage` pins it beside
	 * the rail and drops it on narrow screens, where the rail's own year
	 * bands do the job).
	 */
	interface Props {
		/** The rail's years, newest first, each with its runs of dots. */
		years: ScrubberYear[];
		/** The navigation's accessible name. */
		label: string;
	}

	let { years, label }: Props = $props();

	let currentEntry = $state<string | null>(null);
	const currentYear = $derived(
		years.find(({ groups }) =>
			groups.some((group) => group.some((dot) => timelineEntryId(dot.id) === currentEntry))
		)?.year ?? null
	);

	function go(event: MouseEvent, id: string, block: ScrollLogicalPosition): void {
		// A modified click is the reader's to keep (a new tab on the anchor).
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		const target = document.getElementById(id);
		if (!target) return;
		event.preventDefault();
		target.dispatchEvent(new CustomEvent('timelinereveal', { bubbles: true }));
		const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		// Two frames: the rail's unfold has rendered and been laid out.
		requestAnimationFrame(() =>
			requestAnimationFrame(() => {
				target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block });
				if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
				target.focus({ preventScroll: true });
				target.dispatchEvent(new CustomEvent('timelinearrive'));
			})
		);
	}

	$effect(() => {
		if (typeof IntersectionObserver === 'undefined') return;
		const ids = years.flatMap(({ groups }) =>
			groups.flatMap((group) => group.map((dot) => timelineEntryId(dot.id)))
		);
		const entries = ids
			.map((id) => document.getElementById(id))
			.filter((entry): entry is HTMLElement => entry !== null);
		// A plain record, not a Set: it is the observer's scratch, never rendered.
		const visible: Record<string, boolean> = {};
		const observer = new IntersectionObserver(
			(changes) => {
				for (const change of changes) visible[change.target.id] = change.isIntersecting;
				// Of the entries in the band across the screen's middle, the one
				// whose own middle is nearest the band's — two stand side by side
				// on the rail, and the reader is looking at one of them.
				const line = window.innerHeight * 0.4;
				let nearest: string | null = null;
				let distance = Infinity;
				for (const entry of entries) {
					if (!visible[entry.id]) continue;
					const box = entry.getBoundingClientRect();
					const away = Math.abs(box.top + box.height / 2 - line);
					if (away < distance) {
						distance = away;
						nearest = entry.id;
					}
				}
				currentEntry = nearest ?? currentEntry;
			},
			{ rootMargin: '-30% 0px -50% 0px' }
		);
		for (const entry of entries) observer.observe(entry);
		return () => observer.disconnect();
	});
</script>

<nav class="scrubber" aria-label={label}>
	<ol>
		{#each years as { year, groups } (year)}
			<li class="year">
				<a
					class="year-link"
					href={`#${timelineYearId(year)}`}
					aria-current={currentYear === year ? 'true' : undefined}
					onclick={(event) => go(event, timelineYearId(year), 'start')}>{year}</a
				>
				<ul class="dots">
					{#each groups as group, groupIndex (groupIndex)}
						{#each group as dot, dotIndex (dot.id)}
							{@const id = timelineEntryId(dot.id)}
							<li class:run-start={dotIndex === 0 && groupIndex > 0}>
								<a
									class="dot"
									href={`#${id}`}
									aria-label={dot.label}
									title={dot.label}
									aria-current={currentEntry === id ? 'true' : undefined}
									onclick={(event) => go(event, id, 'center')}><span></span></a
								>
							</li>
						{/each}
					{/each}
				</ul>
			</li>
		{/each}
	</ol>
</nav>

<style>
	ol,
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	ol {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		align-items: flex-end;
	}

	.year {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 0.375rem;
	}

	.year-link {
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-light);
		line-height: 1.125;
		font-variant-numeric: tabular-nums;
		color: var(--color-ink);
		text-decoration: none;
	}

	.year-link:hover,
	.year-link[aria-current='true'] {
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
		align-items: flex-end;
	}

	/* The space a month or more with nothing leaves between two runs. */
	.run-start {
		margin-top: 1.0625rem;
	}

	/* The link is the target — wider and taller than the dot it shows, and
	   the dots of one run touch nothing but each other's targets. */
	.dot {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		width: 1.75rem;
		/* The design's step: a 7px dot every 17px. */
		height: 1.0625rem;
	}

	.dot span {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--color-axis);
		transition:
			scale 0.25s cubic-bezier(0.3, 1.6, 0.4, 1),
			background-color 0.2s ease;
	}

	.dot:hover span,
	.dot:focus-visible span {
		background: var(--color-brand);
		scale: 1.8;
	}

	.dot[aria-current='true'] span {
		background: var(--color-navy);
		scale: 1.6;
	}

	@media (prefers-reduced-motion: reduce) {
		.dot span {
			transition: none;
		}
	}
</style>
