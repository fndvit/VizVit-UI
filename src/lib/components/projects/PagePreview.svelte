<script lang="ts">
	import CardMedia from '../ui/CardMedia.svelte';

	/**
	 * The live page a project's story is about, as a door to it: a tall
	 * screenshot that stays in view while the story scrolls past (sticky
	 * under the nav) and opens the page itself on a click. Taller than the
	 * viewport, it is cropped from the top — the page's own first screen is
	 * what a reader recognises.
	 *
	 * It keeps its place: under the pointer or the keyboard nothing moves —
	 * a mask comes over the picture and names where it leads, the way a
	 * linked picture of `ImageCollage` answers.
	 *
	 * Every story has the frame, so the column never goes missing. Without a
	 * screenshot it is the grey placeholder at the same tall shape — plainly
	 * a picture still owed — with the address under it; without a
	 * destination it is the frame alone, and not a link.
	 *
	 * The picture is decorative; the link's name is the address.
	 */
	interface Props {
		/** The live page — an external `https://` URL; null for a project that points nowhere. */
		href?: string | null;
		/** The screenshot; null draws the placeholder. */
		imageUrl?: string | null;
	}

	let { href = null, imageUrl = null }: Props = $props();

	const address = $derived(href ? href.replace(/^https?:\/\//, '') : null);
</script>

{#snippet screen()}
	<span class="screen">
		<CardMedia src={imageUrl} alt="" ratio={imageUrl ? undefined : '9 / 16'} />
		{#if address}
			<span class="mask" aria-hidden="true"><span class="mask-text">{address} ↗</span></span>
		{/if}
	</span>
{/snippet}

{#if href}
	<a class="page-preview" class:pictured={Boolean(imageUrl)} {href} rel="external noopener">
		{@render screen()}
		{#if imageUrl}
			<span class="visually-hidden">{address} ↗</span>
		{:else}
			<span class="address">{address} ↗</span>
		{/if}
	</a>
{:else}
	<div class="page-preview" class:pictured={Boolean(imageUrl)}>
		{@render screen()}
	</div>
{/if}

<style>
	.page-preview {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		position: sticky;
		top: calc(var(--vit-splash-offset) + var(--space-4));
		text-decoration: none;
		color: var(--color-brand);
		font-weight: 600;
	}

	.screen {
		position: relative;
		display: block;
		max-height: calc(100vh - var(--vit-splash-offset) - var(--space-6));
		overflow: hidden;
		border: 1px solid var(--color-hairline);
		box-shadow: 0 var(--space-1) var(--space-3) rgb(0 0 0 / 8%);
	}

	/* Square-cornered, like every print of the redesign. */
	.screen :global(img),
	.screen :global(.placeholder) {
		display: block;
		width: 100%;
		border-radius: 0;
	}

	.screen :global(img) {
		height: auto;
	}

	/* The answer to the pointer: a mask over the picture, in place. */
	.mask {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		padding: var(--space-3);
		background: color-mix(in srgb, var(--color-plum) 82%, transparent);
		color: var(--color-surface);
		text-align: center;
		opacity: 0;
		transition: opacity 300ms ease;
	}

	.mask-text {
		font-size: var(--text-sm);
		font-weight: 300;
		text-decoration: underline;
		text-underline-offset: 0.2em;
		overflow-wrap: anywhere;
	}

	a.page-preview:hover .mask,
	a.page-preview:focus-visible .mask {
		opacity: 1;
	}

	a.page-preview:focus-visible {
		outline: 3px solid var(--color-brand);
		outline-offset: 2px;
	}

	.address {
		font-size: var(--text-xs);
		overflow-wrap: anywhere;
	}

	@media (prefers-reduced-motion: reduce) {
		.mask {
			transition: none;
		}
	}

	/* One column: the door comes after the story and has nothing to stay
	   beside. */
	@media (max-width: 900px) {
		.page-preview {
			position: static;
		}

		.screen {
			max-height: 24rem;
		}
	}
</style>
