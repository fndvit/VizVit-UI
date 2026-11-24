<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { sampleAreas } from '../../../fixtures.js';
	import AreaList from '../../timeline/AreaList.svelte';
	import { areaDestination } from '../../timeline/area-link.js';

	const { Story } = defineMeta({
		title: 'Timeline/AreaList',
		component: AreaList
	});

	/** @param {import('../../../content/types.js').TimelineAreaData} area */
	const areaHref = (area) => areaDestination(area, '/timeline');
</script>

<Story name="ThreeAreas" args={{ areas: sampleAreas, areaHref }} />
<Story
	name="AFreeSection"
	args={{ areas: [{ ...sampleAreas[0], id: 9, category: null, href: null }], areaHref }}
/>
