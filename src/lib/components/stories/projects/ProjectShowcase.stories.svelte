<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { sampleProject } from '../../../fixtures.js';
	import ProjectShowcase from '../../projects/ProjectShowcase.svelte';

	const { Story } = defineMeta({
		title: 'Projects/ProjectShowcase',
		component: ProjectShowcase,
		args: { project: sampleProject }
	});
</script>

<Story name="Default" />
<Story name="NoStory" args={{ project: { ...sampleProject, hasStory: false } }} />
