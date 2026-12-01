<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import PageDecor from '../../ui/PageDecor.svelte';
	import { PAGE_DECOR_PRESET_NAMES } from '../../ui/page-decor-presets.js';

	const { Story } = defineMeta({
		title: 'UI/PageDecor',
		component: PageDecor,
		argTypes: { preset: { control: 'select', options: PAGE_DECOR_PRESET_NAMES } }
	});
</script>

{#snippet pageOf(preset: (typeof PAGE_DECOR_PRESET_NAMES)[number])}
	<div style="position: relative; height: 2400px; background: #fff">
		<PageDecor {preset} />
		<div style="position: relative; max-width: 40rem; margin: 0 auto; padding: 4rem 1rem">
			<h1 style="font-weight: 300">{preset}</h1>
			<p>The page's content sits above the décor and between its margins.</p>
		</div>
	</div>
{/snippet}

<Story name="WhoWeAre">
	{#snippet template()}{@render pageOf('who-we-are')}{/snippet}
</Story>
<Story name="WhatWeDo">
	{#snippet template()}{@render pageOf('what-we-do')}{/snippet}
</Story>
<Story name="Transparency">
	{#snippet template()}{@render pageOf('transparency')}{/snippet}
</Story>
<Story name="GetInvolved">
	{#snippet template()}{@render pageOf('get-involved')}{/snippet}
</Story>
<Story name="Timeline">
	{#snippet template()}{@render pageOf('timeline')}{/snippet}
</Story>
