<script lang="ts">
	import CardMedia from '../ui/CardMedia.svelte';

	/**
	 * The live page a project's story is about, as a door to it: a tall
	 * screenshot that stays in view while the story scrolls past (sticky
	 * under the nav) and opens the page itself on a click. Taller than the
	 * viewport, it is cropped from the top — the page's own first screen is
	 * what a reader recognises.
	 *
	 * Without a screenshot there is still a door: the destination's address
	 * as a small card, what the page showed before it had the picture.
	 *
	 * The picture is decorative; the link's name is the address, visible on
	 * the card and visually hidden under the screenshot.
	 */
	interface Props {
		/** The live page — an external `https://` URL. */
		href: string;
		/** The screenshot; null draws the small card. */
		imageUrl?: string | null;
	}

	let { href, imageUrl = null }: Props = $props();

	const address = $derived(href.replace(/^https?:\/\//, ''));
</script>

<a class="page-preview" class:pictured={Boolean(imageUrl)} {href} rel="external noopener">
	{#if imageUrl}
		<CardMedia src={imageUrl} alt="" />
		<span class="visually-hidden">{address} ↗</span>
	{:else}
		<span class="address">{address} ↗</span>
	{/if}
</a>

<style>
	.page-preview {
		display: block;
		position: sticky;
		top: calc(var(--vit-splash-offset) + var(--space-4));
		text-decoration: none;
		color: var(--color-brand);
		font-weight: 600;
	}

	.pictured {
		max-height: calc(100vh - var(--vit-splash-offset) - var(--space-5));
		overflow: hidden;
		border: 1px solid var(--color-hairline);
		box-shadow: 0 var(--space-1) var(--space-3) rgb(0 0 0 / 8%);
		transition: transform 0.2s ease;
	}

	.pictured :global(img) {
		display: block;
		width: 100%;
		height: auto;
	}

	.pictured:hover,
	.pictured:focus-visible {
		transform: translateY(calc(-1 * var(--space-1)));
	}

	.page-preview:not(.pictured) {
		border: 1px solid var(--color-hairline);
		border-radius: var(--radius-lg);
		padding: var(--space-3);
		overflow-wrap: anywhere;
	}

	@media (prefers-reduced-motion: reduce) {
		.pictured {
			transition: none;
		}
	}

	/* One column: the door comes after the story and has nothing to stay
	   beside. */
	@media (max-width: 900px) {
		.page-preview {
			position: static;
		}

		.pictured {
			max-height: 24rem;
		}
	}
</style>
