<script lang="ts">
	import Scatter from '../../ui/Scatter.svelte';
	import type { ScatterPreset } from '../../ui/scatter-presets.js';

	/** Test-only host for Scatter: supplies the item snippet. */
	interface Point {
		id: string;
		title: string;
	}

	interface Props {
		items: Point[];
		preset?: ScatterPreset;
		as?: 'ul' | 'ol';
		label?: string;
		width?: string;
	}

	let { items, preset = 'trio', as = 'ul', label, width = '1200px' }: Props = $props();
</script>

<div style={`width: ${width}`}>
	<Scatter {items} {preset} {as} {label} key={(point) => point.id}>
		{#snippet item(point, index)}
			<p data-index={index}>{point.title}</p>
		{/snippet}
	</Scatter>
</div>
