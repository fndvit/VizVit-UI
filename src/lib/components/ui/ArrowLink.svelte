<script lang="ts">
	import { linkDoor } from '../../utils/paths.js';
	import InlineText from './InlineText.svelte';
	import Link from './Link.svelte';

	/**
	 * A link that is a short sentence and a long thin arrow — «To our **lab
	 * timeline** ⟶», «Go to **weeklies** ⟶», «Meet our **team** ⟶». The
	 * wording renders its `**runs**` bold (`InlineText`); the arrow is drawn,
	 * a rule and a head in the text's colour, and lengthens under the
	 * pointer. The arrow belongs to the sentence's LAST WORD: where the
	 * sentence wraps, the two go to the next line together — the arrow is
	 * never left alone on a line, nor stranded beside a wrapped block. One
	 * primitive for every such link on the site, so they all
	 * read the same: the timeline's areas, the full-timeline link, the
	 * weeklies' and the «know more» ones. A site path goes through `Link`; an
	 * external URL (an area's own `https://` destination) is a plain
	 * `rel="external noopener"` anchor — `linkDoor`, the collage's rule too.
	 */
	interface Props {
		href: string;
		/** The sentence, with `**bold**` runs. */
		text: string;
	}

	let { href, text }: Props = $props();

	const door = $derived(linkDoor(href));
</script>

<!-- No whitespace between the sentence and the tail: a space there is a
     place the line may break, which is the one thing the tail forbids. -->
<span class="arrow-link">
	{#if door === 'external'}
		<a {href} rel="external noopener"
			><InlineText {text} /><span class="tail" aria-hidden="true"
				>&nbsp;<span class="arrow"></span></span
			></a
		>
	{:else}
		<Link href={door === 'internal' ? href : ''}
			><InlineText {text} /><span class="tail" aria-hidden="true"
				>&nbsp;<span class="arrow"></span></span
			></Link
		>
	{/if}
</span>

<style>
	.arrow-link {
		font-size: var(--vit-type-body);
		font-weight: var(--vit-weight-thin, 200);
	}

	/* Inline, so the sentence wraps like text and the tail rides its last word. */
	.arrow-link :global(a) {
		color: var(--vit-site-ink);
		text-decoration: none;
	}

	.arrow-link :global(strong) {
		font-weight: 700;
	}

	/* The no-break space glues the tail to the word before it; the arrow is
	   an inline box with no content, only padding — its length — so there
	   is nothing in it, or before it, for a line to break at. */
	.tail {
		white-space: nowrap;
	}

	/* The rule: a hairline across the box, a little under the middle of the
	   line (the x-height's middle, not the line box's). */
	.arrow {
		position: relative;
		margin-inline-start: var(--space-1);
		padding-inline-start: 4.375rem;
		background: linear-gradient(currentColor, currentColor) no-repeat 0 55% / 100% 1px;
		transition: padding-inline-start var(--transition-fast);
	}

	/* The head, its corner on the rule's end. */
	.arrow::after {
		content: '';
		position: absolute;
		right: 1px;
		top: 55%;
		width: 0.5rem;
		height: 0.5rem;
		border-top: 1px solid currentColor;
		border-right: 1px solid currentColor;
		transform: translateY(-50%) rotate(45deg);
	}

	.arrow-link :global(a:hover .arrow) {
		padding-inline-start: 6.5rem;
	}

	@media (prefers-reduced-motion: reduce) {
		.arrow {
			transition: none;
		}
	}
</style>
