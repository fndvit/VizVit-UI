<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { samplePortraitMember, sampleTeam } from '../../../fixtures.js';
	import TeamFigureField from '../../team/TeamFigureField.svelte';
	import TeamPortrait from '../../team/TeamPortrait.svelte';

	const { Story } = defineMeta({
		title: 'Team/TeamPortrait',
		component: TeamPortrait,
		args: { member: samplePortraitMember }
	});

	/** @type {import('../../ui/tile-shapes.js').ShapeMarkerName[]} */
	const TILES = ['quarter-magenta', 'triangle-navy', 'hatch-navy', 'disc-cream'];
	const portraits = sampleTeam.map((member, index) => ({
		...member,
		tile: TILES[index % TILES.length],
		quote: index % 2 === 0 ? 'Les dades públiques són de tothom.' : null
	}));
</script>

<!-- Hover it, or tab to it: the quote is the bubble. -->
<Story name="Team" />
<Story name="Without a tile" args={{ member: { ...samplePortraitMember, tile: null } }} />
<Story name="Without a quote" args={{ member: { ...samplePortraitMember, quote: null } }} />
<Story name="Board" args={{ variant: 'board' }} />

<Story name="On the field's canvas">
	{#snippet template()}
		<TeamFigureField members={portraits} as="portrait" shapes={false} />
	{/snippet}
</Story>
