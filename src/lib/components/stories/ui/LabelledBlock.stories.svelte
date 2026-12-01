<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import LabelledBlock from '../../ui/LabelledBlock.svelte';

	const { Story } = defineMeta({
		title: 'UI/LabelledBlock',
		component: LabelledBlock
	});

	const list =
		'margin: 0; padding: 0; list-style: none; display: grid; gap: 0.5rem; max-width: 18rem';
</script>

<Story name="FinancialReports">
	{#snippet template()}
		<div
			style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem; align-items: start"
		>
			<LabelledBlock label="Agreements">
				<ul style={list}>
					<li>Agreement with Fundació UdG to develop the Master's program</li>
					<li>Collaboration agreement with the Asociación Economía de la Salud</li>
					<li>Agreement with the Data Visualization Society</li>
				</ul>
			</LabelledBlock>
			<div style="margin-top: 4rem">
				<LabelledBlock label="Grants" tone="teal">
					<ul style={list}>
						<li>Services agreement with National Geographic Society</li>
						<li>Agreement with Universitat de Girona</li>
					</ul>
				</LabelledBlock>
			</div>
			<LabelledBlock label="Contracts" side="right" tone="magenta">
				<ul style={list}>
					<li>Services agreement with National Geographic Society</li>
					<li>Agreement with Universitat de Girona</li>
				</ul>
			</LabelledBlock>
		</div>
	{/snippet}
</Story>
<Story name="Service">
	{#snippet template()}
		<div style="max-width: 20rem">
			<LabelledBlock label="Empower">
				<p style="margin: 0">Train your teams and communities to analyze and visualize data.</p>
				<p style="margin: 0.5rem 0 0; color: var(--color-brand); font-weight: 700">
					Programs using Observable or custom dashboards for municipalities or schools.
				</p>
			</LabelledBlock>
		</div>
	{/snippet}
</Story>
