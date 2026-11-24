<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { sampleProject } from '../../../fixtures.js';
	import ProjectTile from '../../projects/ProjectTile.svelte';

	const { Story } = defineMeta({
		title: 'Projects/ProjectTile',
		component: ProjectTile,
		args: { project: sampleProject }
	});
</script>

<Story
	name="TitleLeft"
	args={{ title: 'left', project: { ...sampleProject, externalUrl: 'https://example.org' } }}
/>
<Story name="TitleBelow" args={{ title: 'below' }} />
<Story name="TitleAbove" args={{ title: 'above' }} />
<Story name="TitleRight" args={{ title: 'right' }} />
<Story name="NoDoors" args={{ project: { ...sampleProject, hasStory: false } }} />
