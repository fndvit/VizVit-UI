<script module lang="ts">
	import type { CopyEditFor } from '../../content/pages.js';
	import type { MilestoneData } from '../../content/types.js';
	import type { CollectionRef } from '../../edit/types.js';
	import type { MilestoneEditMap } from '../timeline/TimelineMilestone.svelte';

	/**
	 * What a CMS may open on /timeline. `milestones` names the rail's
	 * collection (add slots, removes); the chips edit through
	 * `config.messageEdit` over their own `milestone_kind_*` keys, so they
	 * need no member here.
	 */
	export interface TimelinePageEdit {
		copy?: CopyEditFor<'timeline'>;
		milestoneFor?: (milestone: MilestoneData) => MilestoneEditMap | undefined;
		milestones?: CollectionRef;
	}
</script>

<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import type { PageCopy } from '../../content/pages.js';
	import {
		MILESTONE_CATEGORIES,
		MILESTONE_KINDS,
		type MilestoneCategory,
		type MilestoneKind
	} from '../../content/types.js';
	import Editable from '../../edit/Editable.svelte';
	import {
		TIMELINE_FORMATS,
		timelineHref,
		type TimelineFormat
	} from '../../utils/milestone-list-contract.js';
	import {
		matchesTimelineFilter,
		milestoneCategoryLabel,
		milestoneKindLabel,
		timelineDotGroups
	} from '../../utils/milestones.js';
	import { formatDateAt } from '../../utils/dates.js';
	import { createUrlFilters } from '../../utils/url-filters.svelte.js';
	import PageShell from '../layout/PageShell.svelte';
	import TimelineRail from '../timeline/TimelineRail.svelte';
	import YearScrubber from '../timeline/YearScrubber.svelte';
	import FilterChips from '../ui/FilterChips.svelte';
	import GhostButton from '../ui/GhostButton.svelte';
	import SegmentedToggle from '../ui/SegmentedToggle.svelte';

	/** The page's filters, as they ride the URL. An alias: createUrlFilters needs an index signature. */
	type TimelineQuery = {
		kind: MilestoneKind | null;
		category: MilestoneCategory | null;
		format: TimelineFormat;
	};

	/**
	 * The foundation's whole history on a rail: «What have we been up to?»,
	 * a chip per kind of entry, the Expanded / Short switch, the rail with a
	 * band per year, and the year scrubber beside it.
	 *
	 * The whole history is already loaded, so the chips filter in the
	 * browser (`matchesTimelineFilter`) and only the URL is mirrored, through
	 * the host's shallow-routing write — the transparency list's rule.
	 *
	 * `category` is the filter an AREA link arrives with («To our lab
	 * timeline» → `?category=lab`). No chip offers it; when the URL carries
	 * one, the page shows it as a pressed chip of its own, and pressing it
	 * clears it.
	 *
	 * The years unfold as the reader scrolls (`TimelineRail`); the scrubber's
	 * dots — one per entry, in runs of consecutive months — jump to an entry
	 * and open its year on the way. A filter keeps every year open — the
	 * entries it keeps may all be old ones — and so does an editing host.
	 */
	interface Props {
		content: PageCopy<'timeline'>;
		milestones: MilestoneData[];
		/** The server-parsed filters of a deep link; invalid values already fell back. */
		query: TimelineQuery;
		/** Shallow-routing URL write — see UrlFiltersConfig.replaceUrl. */
		replaceUrl: (path: string) => void;
		edit?: TimelinePageEdit;
	}

	let { content, milestones, query, replaceUrl, edit }: Props = $props();

	const config = getUiConfig();
	const msg = $derived(config.messages);

	const filters = createUrlFilters<TimelineQuery>({
		initial: () => ({ kind: query.kind, category: query.category, format: query.format }),
		href: (values) => timelineHref(values),
		replaceUrl: (path) => replaceUrl(path)
	});

	// $derived, not consts: the labels resolve to STRINGS through `msg`, and a
	// CMS switching its editing locale repaints every other string on the page.
	const chips = $derived(
		MILESTONE_KINDS.map((value) => ({ value, label: milestoneKindLabel(value, msg) }))
	);
	const formats = $derived(
		TIMELINE_FORMATS.map((value) => ({
			value,
			label: value === 'short' ? msg.timeline_formatShort() : msg.timeline_formatExpanded()
		}))
	);

	const filtered = $derived(
		milestones.filter((milestone) => matchesTimelineFilter(milestone, filters.values))
	);
	const isFiltered = $derived(filters.values.kind !== null || filters.values.category !== null);
	// The scrubber's dots: a run per stretch of consecutive months, each dot
	// named by its entry — the title, and the date as the rail prints it.
	const years = $derived(
		timelineDotGroups(filtered).map(({ year, groups }) => ({
			year,
			groups: groups.map((group) =>
				group.map((milestone) => ({
					id: milestone.id,
					label: `${milestone.title}, ${formatDateAt(
						milestone.occurredOn,
						milestone.datePrecision ?? 'day',
						config.locale()
					)}`
				}))
			)
		}))
	);

	const isKind = (value: string | null): value is MilestoneKind =>
		value !== null && (MILESTONE_KINDS as readonly string[]).includes(value);
	const isFormat = (value: string): value is TimelineFormat =>
		(TIMELINE_FORMATS as readonly string[]).includes(value);
	const isCategory = (value: string | null): value is MilestoneCategory =>
		value !== null && (MILESTONE_CATEGORIES as readonly string[]).includes(value);

	/** A chip's wording is a catalog key — `milestone_kind_passion` for `passion`. */
	const kindKey = (kind: MilestoneKind) => `milestone_kind_${kind}` as const;
</script>

<PageShell title={content.heading} variant="wide">
	<header>
		<div class="heading">
			<Editable edit={edit?.copy?.('heading')} value={content.heading}>
				{#snippet children(text, attrs)}<h1 {...attrs}>{text}</h1>{/snippet}
			</Editable>
			<SegmentedToggle
				options={formats}
				value={filters.values.format}
				label={msg.timeline_formatLabel()}
				onchange={(value) => {
					if (isFormat(value)) filters.update({ format: value });
				}}
			/>
		</div>
		<div class="controls">
			<FilterChips
				{chips}
				selected={filters.values.kind}
				label={msg.timeline_filterLabel()}
				onchange={(value) => filters.update({ kind: isKind(value) ? value : null })}
				editFor={(chip) =>
					isKind(chip.value) ? config.messageEdit?.(kindKey(chip.value)) : undefined}
			/>
			{#if isCategory(filters.values.category)}
				<span class="area">
					<GhostButton
						variant="chip"
						aria-pressed="true"
						onclick={() => filters.update({ category: null })}
					>
						{milestoneCategoryLabel(filters.values.category, msg)} ×
					</GhostButton>
				</span>
			{/if}
		</div>
	</header>

	<section class="history" aria-live="polite">
		{#if filtered.length === 0 && !edit?.milestones}
			<Editable edit={config.messageEdit?.('timeline_empty')} value={msg.timeline_empty()}>
				{#snippet children(text, attrs)}<p class="empty" {...attrs}>{text}</p>{/snippet}
			</Editable>
		{:else}
			<div class="rail-slot">
				<TimelineRail
					milestones={filtered}
					format={filters.values.format}
					open={isFiltered ? 'all' : 'newest'}
					editFor={edit?.milestoneFor}
					collection={edit?.milestones}
				/>
			</div>
			{#if filtered.length > 1}
				<div class="scrubber-slot">
					<YearScrubber {years} label={msg.timeline_yearsLabel()} />
				</div>
			{/if}
		{/if}
	</section>
</PageShell>

<style>
	header,
	.history {
		max-width: var(--content-max);
		margin-inline: auto;
	}

	.heading {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: var(--space-3) var(--space-5);
	}

	h1 {
		margin: 0;
		font-size: var(--vit-type-display);
		font-weight: var(--vit-weight-xthin);
		line-height: 1.2;
		color: var(--color-navy);
	}

	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 0.9375rem;
		align-items: center;
		margin-block: 1.375rem;
	}

	/* The filters, as the design draws them: rounded frames in the brand's
	   colour with the name in it, the chosen one filled — the same drawing
	   as the format switch beside the heading. The chip itself is the
	   shared `GhostButton`; this page only dresses it. */
	.controls :global(button.chip) {
		padding: 0.5625rem 1.25rem;
		border: 2px solid var(--color-brand);
		border-radius: 0.5rem;
		background: transparent;
		color: var(--color-brand);
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-light);
		line-height: 1.2;
		transition:
			background var(--transition-fast),
			border-color var(--transition-fast),
			color var(--transition-fast);
	}

	.controls :global(button.chip:hover) {
		background: color-mix(in srgb, var(--color-brand) 10%, transparent);
	}

	.controls :global(button.chip[aria-pressed='true']) {
		border-color: var(--color-brand);
		background: var(--color-brand);
		color: var(--color-surface);
	}

	.controls :global(button.chip:focus-visible) {
		outline: 2px solid var(--color-navy);
		outline-offset: 2px;
	}

	@media (prefers-reduced-motion: reduce) {
		.controls :global(button.chip) {
			transition: none;
		}
	}

	.history {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 0.8125rem;
		align-items: start;
	}

	.rail-slot {
		min-width: 0;
	}

	/* The scrubber rides along with the reader, under the fixed nav. */
	.scrubber-slot {
		position: sticky;
		top: calc(var(--vit-splash-offset) + var(--space-4));
	}

	.empty {
		grid-column: 1 / -1;
		color: var(--color-ink-secondary);
		padding-block: var(--space-5);
	}

	@media (max-width: 900px) {
		.history {
			grid-template-columns: minmax(0, 1fr);
		}

		.scrubber-slot {
			display: none;
		}
	}
</style>
