<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { sampleActionItems, sampleMissionItems, sampleServiceItems } from '../../../fixtures.js';
	import FeatureList from '../../features/FeatureList.svelte';

	const { Story } = defineMeta({
		title: 'Pages/FeatureList',
		component: FeatureList
	});
</script>

<Story name="Markers" args={{ items: sampleMissionItems, variant: 'marker' }} />
<Story
	name="MarkersScattered"
	args={{ items: sampleMissionItems, variant: 'marker', scatter: 'trio' }}
/>
<Story name="Rail" args={{ items: sampleServiceItems, variant: 'rail' }} />
<Story
	name="RailMagentaRight"
	args={{ items: sampleServiceItems, variant: 'rail', tone: 'magenta', side: 'right' }}
/>
<Story name="Links" args={{ items: sampleActionItems, variant: 'links' }} />
<Story name="Empty" args={{ items: [] }} />
