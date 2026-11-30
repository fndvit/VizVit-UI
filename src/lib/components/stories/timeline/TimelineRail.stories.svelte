<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { sampleTimeline } from '../../../fixtures.js';
	import TimelineRail from '../../timeline/TimelineRail.svelte';

	const { Story } = defineMeta({
		title: 'Timeline/TimelineRail',
		component: TimelineRail,
		args: { milestones: sampleTimeline }
	});
</script>

<Story name="Expanded" args={{ format: 'expanded' }} />
<Story name="Short" args={{ format: 'short', open: 'all' }} />
<Story name="EveryYearOpen" args={{ open: 'all' }} />
