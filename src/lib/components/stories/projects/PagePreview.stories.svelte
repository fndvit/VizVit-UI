<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import PagePreview from '../../projects/PagePreview.svelte';

	const { Story } = defineMeta({
		title: 'Projects/PagePreview',
		component: PagePreview,
		args: {
			href: 'https://aqli.example.org/index',
			imageUrl: '/images/placeholders/portrait.svg'
		}
	});
</script>

<Story name="Screenshot" />
<Story name="AddressOnly" args={{ imageUrl: null }} />
