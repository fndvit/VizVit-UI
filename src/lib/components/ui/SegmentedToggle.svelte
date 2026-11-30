<script lang="ts">
	/**
	 * A choice between a few options shown side by side in one pill —
	 * «Timeline format: Expanded | Short». One is always chosen.
	 *
	 * A radio group, by its semantics and its keys: one tab stop (the chosen
	 * option), the arrows move the choice, Home and End jump to the ends.
	 * Built on ARIA rather than native radios because a radio needs a shared
	 * `name`, and a generated one (`$props.id()`) would make two renders of a
	 * page differ — the rule `TileMosaic` keeps for its pattern id.
	 */
	interface Option {
		value: string;
		label: string;
	}

	interface Props {
		options: Option[];
		/** The chosen option's value. */
		value: string;
		/** What is being chosen — the group's accessible name, and its visible caption. */
		label: string;
		/** `false` keeps the caption for assistive technology only. */
		caption?: boolean;
		onchange: (value: string) => void;
	}

	let { options, value, label, caption = true, onchange }: Props = $props();

	let group: HTMLElement | undefined = $state();

	/** Chooses the option `index` lands on — wrapping at both ends — and moves focus with it. */
	function choose(index: number): void {
		const option = options[(index + options.length) % options.length];
		if (!option) return;
		if (option.value !== value) onchange(option.value);
		group
			?.querySelector<HTMLElement>(`[role="radio"][data-value="${CSS.escape(option.value)}"]`)
			?.focus();
	}

	function onkeydown(event: KeyboardEvent, index: number): void {
		const step: Record<string, number | undefined> = {
			ArrowRight: index + 1,
			ArrowDown: index + 1,
			ArrowLeft: index - 1,
			ArrowUp: index - 1,
			Home: 0,
			End: options.length - 1
		};
		const target = step[event.key];
		if (target === undefined) return;
		event.preventDefault();
		choose(target);
	}

	// With no option chosen (a value the list does not hold) the first one
	// takes the tab stop, so the group is never unreachable.
	const tabStop = $derived(
		options.some((option) => option.value === value) ? value : options[0]?.value
	);
</script>

<div class="segmented">
	{#if caption}
		<span class="caption" aria-hidden="true">{label}</span>
	{/if}
	<div class="track" role="radiogroup" aria-label={label} bind:this={group}>
		{#each options as option, index (option.value)}
			<button
				type="button"
				role="radio"
				class="option"
				aria-checked={option.value === value}
				tabindex={option.value === tabStop ? 0 : -1}
				data-value={option.value}
				onclick={() => choose(index)}
				onkeydown={(event) => onkeydown(event, index)}
			>
				{option.label}
			</button>
		{/each}
	</div>
</div>

<style>
	/* The design's switch: a caption, then a rounded frame in the brand's
	   colour holding the choices — the chosen one a filled block inside it,
	   in bold. */
	.segmented {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-light);
		line-height: 1.2;
		color: var(--color-navy);
	}

	.track {
		display: inline-flex;
		gap: 0.25rem;
		padding: 2px;
		border: 2px solid var(--color-brand);
		border-radius: 0.5rem;
		background: var(--color-surface);
	}

	.option {
		min-height: 1.75rem;
		padding: 0 0.5625rem;
		border: 0;
		border-radius: 0.3125rem;
		background: transparent;
		color: inherit;
		font: inherit;
		cursor: pointer;
		transition:
			background var(--transition-fast),
			color var(--transition-fast);
	}

	.option[aria-checked='true'] {
		background: var(--color-brand);
		color: var(--color-surface);
		font-weight: var(--vit-weight-bold);
	}

	.option:focus-visible {
		outline: 2px solid var(--color-navy);
		outline-offset: 2px;
	}

	@media (prefers-reduced-motion: reduce) {
		.option {
			transition: none;
		}
	}
</style>
