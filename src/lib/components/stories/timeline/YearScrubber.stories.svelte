<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import YearScrubber from '../../timeline/YearScrubber.svelte';

	const { Story } = defineMeta({
		title: 'Timeline/YearScrubber',
		component: YearScrubber,
		args: {
			label: 'Anys de la cronologia',
			years: [
				{ year: '2026', count: 6 },
				{ year: '2025', count: 2 },
				{ year: '2024', count: 3 },
				{ year: '2023', count: 1 }
			]
		}
	});
</script>

<Story name="Default" />
