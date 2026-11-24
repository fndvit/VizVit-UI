<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import ShapeMarker from '../../ui/ShapeMarker.svelte';
	import { SHAPE_MARKERS } from '../../ui/tile-shapes.js';

	const { Story } = defineMeta({
		title: 'UI/ShapeMarker',
		component: ShapeMarker,
		args: { marker: 'square-magenta' }
	});
</script>

<Story name="One" />
<Story name="Turned" args={{ marker: 'quarter-navy', turn: 1 }} />
<Story name="Vocabulary">
	{#snippet template()}
		<ul
			style="display: grid; grid-template-columns: repeat(3, max-content); gap: 1rem 2rem; margin: 0; padding: 1rem; list-style: none; background: #fff"
		>
			{#each SHAPE_MARKERS as marker (marker)}
				<li style="display: flex; align-items: center; gap: 0.5rem">
					<ShapeMarker {marker} />
					<code>{marker}</code>
				</li>
			{/each}
		</ul>
	{/snippet}
</Story>
<Story name="BesideATitle">
	{#snippet template()}
		<p style="display: flex; align-items: center; gap: 0.75rem; --vit-marker-size: 2rem">
			<ShapeMarker marker="disc-cream" />
			<strong>Reference for good practices</strong>
		</p>
	{/snippet}
</Story>
