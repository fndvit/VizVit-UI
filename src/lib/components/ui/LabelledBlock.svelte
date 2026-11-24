<script lang="ts">
	import type { Snippet } from 'svelte';
	import VerticalLabel from './VerticalLabel.svelte';

	/**
	 * A block with its name down its edge: a `VerticalLabel`, a rule, and
	 * whatever the block holds — the list of agreements under AGREEMENTS,
	 * the sentence and its example beside EMPOWER.
	 *
	 * The label comes FIRST in the document whichever side it is drawn on,
	 * so a reader who hears the page hears the name before the content. On
	 * the left it reads upwards, on the right downwards — each towards the
	 * block it names.
	 */
	interface Props {
		/** The block's name, with `**bold**` runs; upper-cased by the label. */
		label: string;
		/** Which edge the label and the rule stand on. */
		side?: 'left' | 'right';
		/** The hue of the label and the rule. */
		tone?: 'navy' | 'magenta' | 'teal';
		/** Makes the label a link (see `VerticalLabel`). */
		href?: string;
		children: Snippet;
	}

	let { label, side = 'left', tone = 'navy', href, children }: Props = $props();
</script>

<div class={`labelled-block ${side} ${tone}`}>
	<span class="label">
		<VerticalLabel text={label} reads={side === 'left' ? 'up' : 'down'} {href} />
	</span>
	<div class="body">
		{@render children()}
	</div>
</div>

<style>
	.labelled-block {
		display: flex;
		align-items: stretch;
		gap: var(--space-2);
	}

	.right {
		flex-direction: row-reverse;
	}

	.navy {
		--block-hue: var(--color-navy);
	}

	/* The brand pink, not `--color-magenta`: the label is small text, and the
	   mosaic's magenta on white does not read at AA. */
	.magenta {
		--block-hue: var(--color-brand);
	}

	.teal {
		--block-hue: var(--color-teal);
	}

	.label {
		display: flex;
		flex: none;
		color: var(--block-hue);
	}

	/* The label hugs the top of the block, wherever it starts reading from. */
	.left .label {
		align-items: flex-start;
	}

	.right .label {
		align-items: flex-start;
	}

	.body {
		flex: 1;
		min-width: 0;
	}

	.left .body {
		padding-left: var(--space-2);
		border-left: 1px solid var(--block-hue);
	}

	.right .body {
		padding-right: var(--space-2);
		border-right: 1px solid var(--block-hue);
	}
</style>
