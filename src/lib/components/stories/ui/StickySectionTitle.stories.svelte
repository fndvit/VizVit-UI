<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import StickySectionTitle from '../../ui/StickySectionTitle.svelte';

	const { Story } = defineMeta({
		title: 'UI/StickySectionTitle'
	});
</script>

<Story name="ScrollTheSection">
	{#snippet template()}
		<p style="height: 30vh">Scroll: the heading leaves and its words stay at the left edge.</p>
		<StickySectionTitle label="Our collaborations">
			{#snippet heading()}
				<h2 style="font-weight: 300; font-size: var(--text-2xl)">Our collaborations</h2>
			{/snippet}
			{#each ['Air Quality Life Index', 'La Bretxa Digital', 'What Grows Here?'] as title (title)}
				<article style="height: 80vh; padding-top: 2rem">
					<h3>{title}</h3>
				</article>
			{/each}
		</StickySectionTitle>
		<p style="height: 100vh">The next section: the label has gone with its own.</p>
	{/snippet}
</Story>
