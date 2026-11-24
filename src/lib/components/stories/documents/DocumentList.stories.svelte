<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { sampleDocuments } from '../../../fixtures.js';
	import DocumentList from '../../documents/DocumentList.svelte';

	const { Story } = defineMeta({
		title: 'Pages/DocumentList',
		component: DocumentList
	});
</script>

<Story name="ThreeCategories" args={{ documents: sampleDocuments }} />
<Story
	name="OneCategoryMissing"
	args={{ documents: sampleDocuments.filter((document) => document.category !== 'grant') }}
/>
<Story name="Empty" args={{ documents: [] }} />
