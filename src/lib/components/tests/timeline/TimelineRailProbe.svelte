<script lang="ts">
	import { setEditAdapter } from '../../../edit/context.js';
	import { EDIT_CHROME } from '../../../edit/live/index.js';
	import type { CollectionRef, EditAdapter } from '../../../edit/types.js';
	import type { MilestoneData } from '../../../content/types.js';
	import type { TimelineFormat } from '../../../utils/milestone-list-contract.js';
	import TimelineRail from '../../timeline/TimelineRail.svelte';
	import type { MilestoneEditMap } from '../../timeline/TimelineMilestone.svelte';
	import YearScrubber, { type ScrubberYear } from '../../timeline/YearScrubber.svelte';

	/** The rail (and, asked for, its scrubber) under a test-owned adapter. */
	interface Props {
		milestones: MilestoneData[];
		format?: TimelineFormat;
		open?: 'newest' | 'all';
		collection?: CollectionRef;
		editFor?: (milestone: MilestoneData) => MilestoneEditMap | undefined;
		adapter?: EditAdapter | null;
		years?: ScrubberYear[];
		/** Room above the rail, so its years start below the screen's foot. */
		lead?: string;
	}

	let {
		milestones,
		format,
		open,
		collection,
		editFor,
		adapter = null,
		years = undefined,
		lead = undefined
	}: Props = $props();

	// Context is set once at init, on purpose — tests swap adapters by remounting.
	// svelte-ignore state_referenced_locally
	if (adapter) setEditAdapter(adapter, EDIT_CHROME);
</script>

{#if lead}<div style:height={lead}></div>{/if}
<TimelineRail {milestones} {format} {open} {collection} {editFor} />
{#if years}<YearScrubber {years} label="Anys" />{/if}
<!--
	Room below as well: without it the document ends at the rail's foot, and how
	far a year can be scrolled up depends on the screen and the fonts. On a CI
	runner a year stayed inside the foot of the screen its observer leaves out.
-->
{#if lead}<div style:height="100vh"></div>{/if}
