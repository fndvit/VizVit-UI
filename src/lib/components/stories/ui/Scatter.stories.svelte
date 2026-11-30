<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import LabelledBlock from '../../ui/LabelledBlock.svelte';
	import Scatter from '../../ui/Scatter.svelte';
	import ShapeMarker from '../../ui/ShapeMarker.svelte';
	import type { ShapeMarkerName } from '../../ui/tile-shapes.js';

	const { Story } = defineMeta({
		title: 'UI/Scatter'
	});

	const mission: { marker: ShapeMarkerName; title: string }[] = [
		{ marker: 'square-magenta', title: 'Developing data and visual literacy' },
		{ marker: 'quarter-navy', title: 'Greater transparency on public data' },
		{ marker: 'disc-cream', title: 'Reference for good practices' }
	];
	const services = ['Empower', 'Visualize', 'Collaborate', 'Inform', 'Impact'];
	const people = [
		'María Jesús Salido',
		'Alberto Cairo',
		'Rosa Cuscó',
		'Montse Guàrdia',
		'Mateu Villaret',
		'Rebecca Pazos'
	];
	const lorem =
		'Lorem ipsum dolor sit amet consectetur. Urna non vitae consectetur maecenas tristique.';
</script>

<Story name="Trio">
	{#snippet template()}
		<Scatter items={mission} preset="trio" key={(point) => point.title}>
			{#snippet item(point)}
				<div style="display: flex; gap: 0.75rem; align-items: flex-start">
					<ShapeMarker marker={point.marker} />
					<div>
						<strong>{point.title}</strong>
						<p style="margin: 0.25rem 0 0">{lorem}</p>
					</div>
				</div>
			{/snippet}
		</Scatter>
	{/snippet}
</Story>
<Story name="Quintet">
	{#snippet template()}
		<Scatter items={services} preset="quintet">
			{#snippet item(service)}
				<LabelledBlock label={service}>
					<p style="margin: 0">{lorem}</p>
				</LabelledBlock>
			{/snippet}
		</Scatter>
	{/snippet}
</Story>
<Story name="Cast">
	{#snippet template()}
		<Scatter items={people} preset="cast">
			{#snippet item(name)}
				<strong>{name}</strong>
				<p style="margin: 0.25rem 0 0">{lorem}</p>
			{/snippet}
		</Scatter>
	{/snippet}
</Story>
<Story name="Tiles">
	{#snippet template()}
		<Scatter items={['a', 'b', 'c', 'd']} preset="tiles">
			{#snippet item()}
				<div style="aspect-ratio: 1; background: var(--color-cream)"></div>
			{/snippet}
		</Scatter>
	{/snippet}
</Story>
