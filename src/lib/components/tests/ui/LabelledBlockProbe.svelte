<script lang="ts">
	import LabelledBlock from '../../ui/LabelledBlock.svelte';

	/** Test-only host for LabelledBlock: supplies the body as the children snippet. */
	interface Props {
		label?: string;
		side?: 'left' | 'right';
		tone?: 'navy' | 'magenta' | 'teal';
		href?: string;
	}

	let { label = 'Agreements', side = 'left', tone = 'navy', href }: Props = $props();
</script>

<LabelledBlock {label} {side} {tone} {href}>
	<ul>
		<li>Agreement with Fundació UdG</li>
		<li>Collaboration agreement with the Asociación Economía de la Salud</li>
	</ul>
</LabelledBlock>
