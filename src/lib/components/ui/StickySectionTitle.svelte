<script module lang="ts">
	import { getContext, setContext } from 'svelte';
	import { SectionRailGroup } from './section-rail-group.js';

	const GROUP = Symbol('vit-section-rail');

	/**
	 * Called by a page whose sections hand the rail over to one another: the
	 * `StickySectionTitle`s under it share one group, so the label of one
	 * section turns into the next one's as the reader passes between them.
	 * Without it, each section's title travels on its own.
	 */
	export function setSectionRailGroup(): SectionRailGroup {
		const group = new SectionRailGroup();
		setContext(GROUP, group);
		return group;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	/**
	 * A section whose title stays with it — and gets there ITSELF: as the
	 * heading scrolls up to the top of the screen, its own words leave their
	 * place, turn onto their side, shrink to the rail's small bold type and
	 * come to rest at the left edge, pinned for as long as the section is on
	 * screen. Scrolling back, they return and are the heading again. Where
	 * another such section follows (under one `setSectionRailGroup`), the
	 * pinned words become the next section's, letter by letter, as its title
	 * arrives.
	 *
	 * The heading is the host's (its own element, level and edit affordance)
	 * and stays the section's ONE name. What travels is a second drawing of
	 * it, `aria-hidden` and typeset from the heading's own computed style, so
	 * at rest the two coincide; while it is out the heading's ink is hidden,
	 * never the heading — nothing is announced twice and nothing goes
	 * unannounced.
	 *
	 * The travel is tied to the scroll position (`SectionRailGroup`), not to
	 * a timer. Without script the heading simply stays a heading. Under
	 * reduced motion there is no travel: the title is in one place or the
	 * other. `still` (an editing host) and a screen under 900px — no margin
	 * to stand in — leave the heading alone.
	 */
	interface Props {
		/** The title's words — the heading's. */
		label: string;
		/** The section's heading, as the host renders it; any text after it is the section's intro. */
		heading: Snippet;
		/** The section's content. */
		children: Snippet;
		/** No travel: the heading stays put (a CMS editing it in place). */
		still?: boolean;
	}

	let { label, heading, children, still = false }: Props = $props();

	const group = getContext<SectionRailGroup | undefined>(GROUP) ?? new SectionRailGroup();

	let root = $state<HTMLElement>();
	let headingBox = $state<HTMLElement>();
	let probe = $state<HTMLElement>();
	let traveller = $state<HTMLElement>();

	$effect(() => {
		if (!root || !headingBox || !probe || !traveller) return;
		const box = headingBox;
		const remove = group.add({
			root,
			probe,
			traveller,
			heading: () => box.querySelector<HTMLElement>('h1, h2, h3, h4, h5, h6'),
			text: () => label,
			still: () => still
		});
		// The section's own size changing (pictures arriving, a filter) moves
		// its end and its heading without a scroll.
		const watcher = new ResizeObserver(() => group.update());
		watcher.observe(root);
		return () => {
			watcher.disconnect();
			remove();
		};
	});

	$effect(() => {
		// A new label, or a host entering or leaving edit mode: paint again.
		void label;
		void still;
		group.update();
	});
</script>

<div class="sticky-section" bind:this={root}>
	<div class="rail" aria-hidden="true"><span class="probe" bind:this={probe}></span></div>
	<div class="heading" bind:this={headingBox}>{@render heading()}</div>
	<div class="content">{@render children()}</div>
	<span class="traveller" aria-hidden="true" bind:this={traveller}>{label}</span>
</div>

<style>
	.sticky-section {
		--rail-width: var(--space-5);
		--rail-gap: var(--space-3);
		position: relative;
		display: grid;
		grid-template-columns: var(--rail-width) minmax(0, 1fr);
		column-gap: var(--rail-gap);
	}

	/* The rail is the left margin the content leaves free. Nothing is drawn
	   in it: the probe only says where a label pins — its left edge, and the
	   sticky line it hangs from — and in what size. */
	.rail {
		grid-column: 1;
		grid-row: 1 / span 2;
		pointer-events: none;
	}

	.probe {
		position: sticky;
		top: calc(var(--vit-splash-offset) + var(--space-4));
		display: block;
		width: 1px;
		height: 1px;
		font-size: var(--text-sm);
	}

	/* The heading starts at the section's left edge — the rail's own x, so
	   its words turn almost in place — and whatever follows it (an intro)
	   stands clear of the rail, with the content. */
	.heading {
		grid-column: 1 / -1;
		grid-row: 1;
	}

	.heading > :global(:not(h1, h2, h3, h4, h5, h6)) {
		margin-inline-start: calc(var(--rail-width) + var(--rail-gap));
	}

	.content {
		grid-column: 2;
		grid-row: 2;
		min-width: 0;
	}

	/* The second drawing: fixed to the viewport, placed by a transform about
	   its top-left corner. Away until the group paints it. */
	.traveller {
		position: fixed;
		top: 0;
		left: 0;
		z-index: 1;
		margin: 0;
		opacity: 0;
		visibility: hidden;
		white-space: nowrap;
		transform-origin: 0 0;
		pointer-events: none;
		will-change: transform;
	}

	@media (max-width: 900px) {
		.sticky-section {
			grid-template-columns: minmax(0, 1fr);
		}

		.rail {
			display: none;
		}

		.heading,
		.content {
			grid-column: 1;
		}

		.heading > :global(:not(h1, h2, h3, h4, h5, h6)) {
			margin-inline-start: 0;
		}
	}
</style>
