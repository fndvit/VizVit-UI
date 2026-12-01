<script lang="ts">
	import { COLLAGE_MAX, entryCollage } from './entry-collage.js';

	/**
	 * A timeline entry's pictures as an IRREGULAR collage: prints of different
	 * sizes set off from one another, some overlapping — never a grid, never
	 * one card, and square-cornered. The arrangement is drawn from `seed`
	 * (`entryCollage`), so an entry keeps its own and its neighbour wears
	 * another.
	 *
	 * It FILLS the box it is given, both ways: the entry shrinks that box to
	 * make room for its text, and the collage follows — each print keeps its
	 * share of the frame and crops its picture to it (`cover`), so nothing
	 * outside the collage moves and no picture's own shape matters.
	 *
	 * Décor beside a title that says what happened: the pictures carry no alt
	 * text of their own (`TimelineMilestone`'s rule). The home timeline's
	 * collage is `ImageCollage` — a fixed composition with linked pictures;
	 * this is the rail's.
	 */
	interface Props {
		images: { url: string; alt?: string }[];
		/** What the arrangement is drawn from — the entry's id. */
		seed?: number;
	}

	let { images, seed = 0 }: Props = $props();

	const shown = $derived(images.slice(0, COLLAGE_MAX));
	const boxes = $derived(entryCollage(shown.length, seed));
</script>

{#if shown.length > 0}
	<div class="collage" data-pictures={shown.length}>
		{#each shown as image, index (image.url + index)}
			{@const place = boxes[index]}
			<div
				class="print"
				style={`left: ${place.x}%; top: ${place.y}%; width: ${place.w}%; height: ${place.h}%; z-index: ${place.z}`}
			>
				<img src={image.url} alt={image.alt ?? ''} loading="lazy" decoding="async" />
			</div>
		{/each}
	</div>
{/if}

<style>
	.collage {
		position: relative;
		width: 100%;
		height: 100%;
	}

	.print {
		position: absolute;
		overflow: hidden;
		background: var(--color-cream);
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
</style>
