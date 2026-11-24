<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { sampleProject } from '../../../fixtures.js';
	import ProjectFeature from '../../projects/ProjectFeature.svelte';

	const { Story } = defineMeta({
		title: 'Projects/ProjectFeature',
		component: ProjectFeature,
		args: { project: sampleProject }
	});
</script>

<Story name="TextRight" args={{ align: 'right' }} />
<Story name="TextLeft" args={{ align: 'left' }} />
<Story name="NoGallery" args={{ project: { ...sampleProject, images: [], partner: null } }} />
