<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { fn } from 'storybook/test';
	import SegmentedToggle from '../../ui/SegmentedToggle.svelte';

	const options = [
		{ value: 'expanded', label: 'Expanded' },
		{ value: 'short', label: 'Short' }
	];

	const { Story } = defineMeta({
		title: 'UI/SegmentedToggle',
		component: SegmentedToggle,
		args: { options, label: 'Timeline format', value: 'expanded', onchange: fn() }
	});
</script>

<Story name="FirstChosen" />
<Story name="SecondChosen" args={{ value: 'short' }} />
<Story name="NoCaption" args={{ caption: false }} />
