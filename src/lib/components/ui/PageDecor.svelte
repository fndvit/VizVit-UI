<script lang="ts">
	import { pageDecor, type PageDecorPreset } from './page-decor-presets.js';
	import TileMosaic from './TileMosaic.svelte';

	/**
	 * A page's margin décor: the clusters of mosaic tiles the design pins
	 * down the left and right edges, from a named PRESET
	 * (`page-decor-presets`). `aria-hidden`, deterministic, and no CMS edits
	 * it.
	 *
	 * It fills its nearest positioned ancestor and paints BEHIND that
	 * ancestor's content, so the host wraps the page's body in a
	 * `position: relative` box and puts this first inside it. Only the
	 * tiles feel the pointer (the mosaic's wake); the layer itself lets
	 * every click through. A tile is `--vit-decor-tile` wide. Below 900px
	 * the margins are gone and so is the décor.
	 */
	interface Props {
		preset: PageDecorPreset;
	}

	let { preset }: Props = $props();

	const clusters = $derived(pageDecor(preset));
</script>

<div class="page-decor" aria-hidden="true" data-preset={preset}>
	{#each clusters as cluster (cluster.seed)}
		<div
			class={`cluster ${cluster.side}`}
			style={`--decor-top: ${cluster.top}%; --decor-cols: ${cluster.cols}; --decor-rows: ${cluster.rows}`}
		>
			<TileMosaic
				cols={cluster.cols}
				rows={cluster.rows}
				seed={cluster.seed}
				density={cluster.density}
			/>
		</div>
	{/each}
</div>

<style>
	.page-decor {
		position: absolute;
		inset: 0;
		z-index: 0;
		overflow: hidden;
		pointer-events: none;
	}

	.cluster {
		position: absolute;
		top: var(--decor-top);
		width: calc(var(--decor-cols) * var(--vit-decor-tile));
		height: calc(var(--decor-rows) * var(--vit-decor-tile));
		pointer-events: auto;
	}

	.left {
		left: 0;
	}

	.right {
		right: 0;
	}

	@media (max-width: 900px) {
		.page-decor {
			display: none;
		}
	}
</style>
