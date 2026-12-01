<script lang="ts">
	import { linkDoor } from '../../utils/paths.js';
	import InlineText from './InlineText.svelte';
	import Link from './Link.svelte';

	/**
	 * A short label set on its side: AGREEMENTS down the edge of a list,
	 * EMPOWER beside a service, «Back to **What we do**» up the page's left
	 * margin, a project's title beside its picture. Upper-case by default;
	 * `**runs**` render bold (`InlineText`).
	 *
	 * Turned by the writing mode, not by a transform: the box the label
	 * takes in the layout is the box it is drawn in, so a neighbour sits
	 * beside the turned text and not beside where it would have been.
	 *
	 * With an `href` it is a link — a site path through `Link`, an external
	 * URL as a `rel="external noopener"` anchor (`linkDoor`, `ArrowLink`'s
	 * rule) — and wears a drawn arrow pointing the way the text reads.
	 */
	interface Props {
		/** The label, with `**bold**` runs. */
		text: string;
		/**
		 * Which way it reads: `up` from the bottom (the left-hand edge of a
		 * block, the default) or `down` from the top (the right-hand edge).
		 */
		reads?: 'up' | 'down';
		/** Upper-case, the design's default; `false` keeps the text's own case. */
		caps?: boolean;
		href?: string;
	}

	let { text, reads = 'up', caps = true, href }: Props = $props();

	const door = $derived(href === undefined ? null : linkDoor(href));
</script>

<span class={`vertical-label ${reads}`} class:caps>
	{#if door === null}
		<InlineText {text} />
	{:else if door === 'external'}
		<a {href} rel="external noopener">
			<InlineText {text} />
			<span class="arrow" aria-hidden="true"></span>
		</a>
	{:else}
		<Link href={door === 'internal' ? (href ?? '') : ''}>
			<InlineText {text} />
			<span class="arrow" aria-hidden="true"></span>
		</Link>
	{/if}
</span>

<style>
	.vertical-label {
		display: inline-block;
		writing-mode: vertical-rl;
		font-size: var(--text-xs);
		font-weight: 300;
		line-height: var(--leading-tight);
		letter-spacing: 0.02em;
		white-space: nowrap;
		color: inherit;
	}

	/* vertical-rl reads top to bottom; a half turn makes it read upwards
	   without changing the box it occupies. */
	.up {
		transform: rotate(180deg);
	}

	.caps {
		font-weight: 700;
		text-transform: uppercase;
	}

	.vertical-label :global(strong) {
		font-weight: 700;
	}

	.vertical-label :global(a) {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		color: inherit;
		text-decoration: none;
	}

	/* The arrow continues the text: a rule along the reading direction and
	   a head at its far end. In the vertical writing mode the inline axis is
	   the block's height, so the rule is tall and thin. */
	.arrow {
		position: relative;
		display: inline-block;
		inline-size: 3rem;
		block-size: 1px;
		background: currentColor;
		transition: inline-size var(--transition-fast);
	}

	.arrow::after {
		content: '';
		position: absolute;
		inset-inline-end: 0;
		inset-block-start: -0.25rem;
		width: 0.5rem;
		height: 0.5rem;
		border-block-start: 1px solid currentColor;
		border-inline-end: 1px solid currentColor;
		transform: rotate(45deg);
	}

	.vertical-label :global(a:hover .arrow) {
		inline-size: 4rem;
	}

	@media (prefers-reduced-motion: reduce) {
		.arrow {
			transition: none;
		}
	}
</style>
