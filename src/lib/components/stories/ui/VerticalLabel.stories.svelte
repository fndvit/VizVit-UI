<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import VerticalLabel from '../../ui/VerticalLabel.svelte';

	const { Story } = defineMeta({
		title: 'UI/VerticalLabel',
		component: VerticalLabel,
		args: { text: 'Agreements' }
	});
</script>

<Story name="ReadsUp" />
<Story name="ReadsDown" args={{ text: 'Contracts', reads: 'down' }} />
<Story name="OwnCase" args={{ text: 'Our collaborations', caps: false }} />
<Story
	name="BackLink"
	args={{ text: 'Back to **What we do**', href: '/what-we-do', caps: false }}
/>
