<script lang="ts">
	import { clamp01, watchScroll } from '../../utils/scroll-progress.js';
	import CardMedia from '../ui/CardMedia.svelte';

	/**
	 * The live page a project's story is about, as a door to it: the
	 * design's tall capture of the whole page in a hairline frame, which
	 * FOLLOWS the reader — it stays in view beside the story (sticky under
	 * the nav) and, being taller than the screen, moves through its own
	 * length as the story is read: its top stands beside the story's opening
	 * and its foot arrives with the story's end. Nothing answers the pointer
	 * but the cursor — no lift, no mask; a click opens the page itself.
	 *
	 * The travel is read from the scroll (how far the frame has been carried
	 * down the column it stands in), never animated on its own; a reader who
	 * asks for reduced motion keeps the capture's top, still.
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

	let root = $state<HTMLElement | null>(null);

	/**
	 * How far the capture has moved up inside its frame, in px: the share of
	 * the column the frame has travelled, of what the capture has beyond the
	 * frame's own height.
	 */
	$effect(() => {
		if (!root || !imageUrl || typeof window === 'undefined') return;
		const frame = root;
		const column = frame.parentElement;
		const screen = frame.querySelector<HTMLElement>('.screen');
		if (!column || !screen) return;
		const still = window.matchMedia?.('(prefers-reduced-motion: reduce)');
		const update = () => {
			const picture = screen.querySelector<HTMLElement>('img');
			const hidden = picture ? picture.offsetHeight - screen.clientHeight : 0;
			const room = column.clientHeight - frame.offsetHeight;
			const sticks = getComputedStyle(frame).position === 'sticky';
			if (!sticks || still?.matches || hidden <= 0 || room <= 0) {
				frame.style.setProperty('--vit-preview-shift', '0px');
				return;
			}
			const carried = frame.getBoundingClientRect().top - column.getBoundingClientRect().top;
			frame.style.setProperty('--vit-preview-shift', `${-clamp01(carried / room) * hidden}px`);
		};
		update();
		const stop = watchScroll(update);
		// The capture's height is known only once it has arrived.
		const picture = screen.querySelector('img');
		picture?.addEventListener('load', update);
		return () => {
			stop();
			picture?.removeEventListener('load', update);
		};
	});
</script>

{#snippet screen()}
	<span class="screen">
		<CardMedia src={imageUrl} alt="" ratio={imageUrl ? undefined : '9 / 16'} />
	</span>
{/snippet}

{#if href}
	<a
		class="page-preview"
		class:pictured={Boolean(imageUrl)}
		{href}
		rel="external noopener"
		bind:this={root}
	>
		{@render screen()}
		{#if imageUrl}
			<span class="visually-hidden">{address} ↗</span>
		{:else}
			<span class="address">{address} ↗</span>
		{/if}
	</a>
{:else}
	<div class="page-preview" class:pictured={Boolean(imageUrl)} bind:this={root}>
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

	/* The design's frame: a hairline at a quarter black, no shadow. As tall
	   as the screen allows; the capture moves behind it. */
	.screen {
		position: relative;
		display: block;
		max-height: calc(100vh - var(--vit-splash-offset) - var(--space-6));
		max-height: calc(100dvh - var(--vit-splash-offset) - var(--space-6));
		overflow: hidden;
		border: 0.5px solid rgb(0 0 0 / 25%);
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
		transform: translateY(var(--vit-preview-shift, 0px));
		will-change: transform;
	}

	a.page-preview:focus-visible {
		outline: 3px solid var(--color-brand);
		outline-offset: 2px;
	}

	.address {
		font-size: var(--text-xs);
		overflow-wrap: anywhere;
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
