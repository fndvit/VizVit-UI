<script lang="ts">
	import StickySectionTitle from '../../ui/StickySectionTitle.svelte';

	/** Test-only host for StickySectionTitle: a heading and a tall body. */
	interface Props {
		label?: string;
	}

	let { label = 'Our collaborations' }: Props = $props();
</script>

<StickySectionTitle {label}>
	{#snippet heading()}
		<h2 id="collaborations-heading">{label}</h2>
	{/snippet}
	<div class="tall" style="height: 2400px">A long section.</div>
</StickySectionTitle>
