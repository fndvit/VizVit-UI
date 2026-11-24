<script lang="ts">
	import type { Snippet } from 'svelte';
	import VerticalLabel from './VerticalLabel.svelte';

	/**
	 * A section whose title stays with it: once the heading has scrolled
	 * away, the same words stand on their side at the left edge, pinned for
	 * as long as the section is on screen — «Our collaborations» beside the
	 * last of them as beside the first.
	 *
	 * The heading is the host's (its own element, level and edit affordance)
	 * and stays the section's ONE name: the pinned label is a second drawing
	 * of it, `aria-hidden`, so nothing is announced twice.
	 *
	 * CSS only. The rail is `position: sticky`; the label fades in as the
	 * heading leaves the viewport, on the heading's own view timeline. Where
	 * scroll-driven animations are not supported the label is simply there
	 * from the start; under reduced motion it appears in one step. Below
	 * 900px there is no margin to stand in and the rail is gone.
	 */
	interface Props {
		/** The pinned label's text — the heading's words. */
		label: string;
		/** The section's heading, as the host renders it. */
		heading: Snippet;
		/** The section's content. */
		children: Snippet;
	}

	let { label, heading, children }: Props = $props();
</script>

<div class="sticky-section">
	<div class="rail" aria-hidden="true">
		<span class="pinned"><VerticalLabel text={label} caps={false} /></span>
	</div>
	<div class="heading">{@render heading()}</div>
	<div class="content">{@render children()}</div>
</div>

<style>
	.sticky-section {
		display: grid;
		grid-template-columns: var(--space-5) minmax(0, 1fr);
		column-gap: var(--space-3);
		/* The heading's timeline is read by the rail, its sibling: the scope
		   lifts the name to the ancestor they share. */
		timeline-scope: --vit-sticky-heading;
	}

	.rail {
		grid-column: 1;
		grid-row: 1 / span 2;
	}

	.pinned {
		position: sticky;
		top: calc(var(--vit-splash-offset) + var(--space-4));
		display: flex;
		justify-content: center;
		color: var(--color-navy);
		font-weight: 700;
	}

	.heading {
		grid-column: 2;
		view-timeline-name: --vit-sticky-heading;
		view-timeline-axis: block;
	}

	.content {
		grid-column: 2;
		min-width: 0;
	}

	@supports (animation-timeline: view()) {
		.pinned {
			animation: vit-sticky-title-in linear both;
			animation-timeline: --vit-sticky-heading;
			animation-range: exit 0% exit 100%;
		}
	}

	@keyframes vit-sticky-title-in {
		from {
			opacity: 0;
		}

		to {
			opacity: 1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.pinned {
			animation-timing-function: steps(1, end);
		}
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
	}
</style>
