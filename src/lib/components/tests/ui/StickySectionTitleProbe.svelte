<script lang="ts">
	import StickySectionTitle, { setSectionRailGroup } from '../../ui/StickySectionTitle.svelte';

	/**
	 * Test-only host for StickySectionTitle: a heading and a tall body, and —
	 * with `second` — another section under one rail group, as a page with
	 * two bands has them.
	 */
	interface Props {
		label?: string;
		second?: string;
		still?: boolean;
	}

	let { label = 'Our collaborations', second, still = false }: Props = $props();

	setSectionRailGroup();
</script>

<!-- A left margin as a page has one: room for the title's bend. -->
<div style="margin-left: 140px">
	<div style="height: 600px">Before.</div>
	<StickySectionTitle {label} {still}>
		{#snippet heading()}
			<h2 id="collaborations-heading" style="margin: 0; font-size: 36px; font-weight: 300">
				{label}
			</h2>
			<p class="intro">An intro.</p>
		{/snippet}
		<div class="tall" style="height: 2400px">A long section.</div>
	</StickySectionTitle>
	{#if second}
		<div style="height: 80px"></div>
		<StickySectionTitle label={second} {still}>
			{#snippet heading()}
				<h2 id="passion-heading" style="margin: 0; font-size: 36px; font-weight: 300">{second}</h2>
			{/snippet}
			<div class="tall" style="height: 2400px">Another long section.</div>
		</StickySectionTitle>
	{/if}
	<div style="height: 1200px">After.</div>
</div>
