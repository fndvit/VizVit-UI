<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { sampleStory } from '../../../fixtures.js';
	import StoryBody from '../../projects/StoryBody.svelte';

	const { Story } = defineMeta({
		title: 'Projects/StoryBody',
		component: StoryBody,
		args: { story: sampleStory }
	});
</script>

<Story name="Mixed" />
<Story
	name="BodyFallback"
	args={{ story: [], body: 'Un projecte amb història.\n\n## Context\n\nEl segon bloc.' }}
/>
<Story
	name="Layouts"
	args={{
		story: [
			{
				type: 'figure',
				images: [{ url: '/images/placeholders/portrait.svg' }],
				caption: 'left',
				layout: 'left'
			},
			{
				type: 'figure',
				images: [{ url: '/images/placeholders/portrait.svg' }],
				caption: 'right',
				layout: 'right'
			},
			{
				type: 'figure',
				images: [
					{ url: '/images/placeholders/portrait.svg' },
					{ url: '/images/placeholders/cutout.svg' }
				],
				caption: 'pair',
				layout: 'pair'
			},
			{
				type: 'figure',
				images: [{ url: '/images/placeholders/portrait.svg' }],
				caption: 'wide',
				layout: 'wide'
			}
		]
	}}
/>
