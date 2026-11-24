<script module lang="ts">
	import type {
		EditDescriptor,
		EntityOp,
		PropertyDescriptor,
		RecordTarget
	} from '../../edit/types.js';

	/**
	 * Which of the milestone's fields are editable at this render site:
	 * localized text inline (EditDescriptor), scalars through the frame's
	 * property panel (PropertyDescriptor), and removal from the collection.
	 */
	export interface MilestoneEditMap {
		title?: EditDescriptor;
		body?: EditDescriptor;
		/** The place, inline — only the /timeline rail (`TimelineEntry`) draws it. */
		location?: EditDescriptor;
		occurredOn?: PropertyDescriptor;
		category?: PropertyDescriptor;
		/**
		 * The rail's three: the kind (a select over `MILESTONE_KINDS`, nullable),
		 * how much of the date is known (`DATE_PRECISIONS`), and the project the
		 * entry is about — a select whose `options` are the HOST's (one per
		 * project, valued by its id), nullable. The card ignores all three.
		 */
		kind?: PropertyDescriptor;
		datePrecision?: PropertyDescriptor;
		project?: PropertyDescriptor;
		linkUrl?: PropertyDescriptor;
		image?: PropertyDescriptor;
		/** Editorial-state `flag` row; on while the milestone is not a draft. */
		status?: PropertyDescriptor;
		/** The host's full form for this row: the frame's pencil, where the adapter opens records. */
		record?: RecordTarget & { id: string | number };
		/** Accessible name for the frame, e.g. "Fita: Neix la fundació". */
		label?: string;
		/** Set by Timeline from its `collection` — removal of this milestone. */
		removeOp?: Extract<EntityOp, { kind: 'remove' }>;
	}
</script>

<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import ActionLabel from '../../edit/ActionLabel.svelte';
	import { MILESTONE_CATEGORIES, type MilestoneData } from '../../content/types.js';
	import EditFrame from '../../edit/chrome/EditFrame.svelte';
	import EditPanel from '../../edit/chrome/EditPanel.svelte';
	import Editable from '../../edit/Editable.svelte';
	import { MILESTONE_CATEGORY_COLOR, milestoneCategoryLabel } from '../../utils/milestones.js';
	import { isExternalUrl } from '../../utils/paths.js';
	import CardMedia from '../ui/CardMedia.svelte';
	import DraftBadge from '../../edit/chrome/DraftBadge.svelte';
	import DateText from '../ui/DateText.svelte';
	import Link from '../ui/Link.svelte';

	interface Props {
		milestone: MilestoneData;
		/** Marks fields editable where an edit adapter is active. */
		edit?: MilestoneEditMap;
	}

	let { milestone, edit }: Props = $props();

	const config = getUiConfig();

	// The set's own order, not a colour map's key order and not a cast.

	/**
	 * The panel rows, zipped from the map's descriptors and this milestone's
	 * values. The category select's options come from the same labels the chip
	 * renders — filled here so the host never re-derives them.
	 */
	const panelRows = $derived(
		[
			edit?.occurredOn && { descriptor: edit.occurredOn, value: milestone.occurredOn },
			edit?.category && {
				descriptor: {
					options: MILESTONE_CATEGORIES.map((category) => ({
						value: category,
						label: milestoneCategoryLabel(category, config.messages)
					})),
					...edit.category
				},
				value: milestone.category
			},
			edit?.linkUrl && { descriptor: edit.linkUrl, value: milestone.linkUrl },
			edit?.image && { descriptor: edit.image, value: milestone.imageUrls[0] ?? null },
			edit?.status && { descriptor: edit.status, value: !milestone.draft }
		].filter((row) => row !== undefined)
	);

	const frameSpec = $derived(
		edit && (panelRows.length > 0 || edit.removeOp || edit.record)
			? {
					label: edit.label ?? milestone.title,
					hasPanel: panelRows.length > 0,
					removeOp: edit.removeOp,
					record: edit.record
				}
			: undefined
	);

	const color = $derived(MILESTONE_CATEGORY_COLOR[milestone.category]);
	/**
	 * `link_url` is an unconstrained editable column, and the `press` category
	 * exists for coverage that lives on someone else's site. Link is for
	 * internal paths: it runs its href through the app's resolver, which may
	 * splice a locale segment into a foreign path, and drops the `rel` an
	 * outbound link needs. The failure is silent: the anchor renders and only
	 * breaks on click.
	 *
	 * This is the only place the rule is stated, and the only column that needs
	 * it. A project's `external_url` and a collaborator's `url` are external by
	 * definition, so their render sites emit `rel="external noopener"` with no
	 * predicate — they never route the value through Link, so nothing splices a
	 * locale into it.
	 */
	// An ALLOW-LIST, not "does it look absolute". The predicate here used to be
	// /^(?:[a-z][a-z0-9+.-]*:)?\/\//i — it asks for '//', so any scheme
	// without one ('javascript:alert(1)') read as INTERNAL and went to Link,
	// which handed it to the locale resolver and got it back unchanged. A
	// destination that is neither a path nor an http(s) URL now renders no
	// link at all rather than choosing between two wrong branches.
	const isExternal = $derived(isExternalUrl(milestone.linkUrl ?? ''));
</script>

<article style={`--milestone-color: ${color}`}>
	<span class="dot" aria-hidden="true"></span>
	<!-- The frame sits INSIDE the article so the timeline's flex row never
	     gains an unexpected child; inactive it renders the content alone. -->
	<EditFrame spec={frameSpec}>
		{#snippet panel()}
			<EditPanel rows={panelRows} />
		{/snippet}
		<Editable
			edit={config.messageEdit?.(`category_${milestone.category}`)}
			value={milestoneCategoryLabel(milestone.category, config.messages)}
		>
			{#snippet children(text, attrs)}<p class="category" {...attrs}>{text}</p>{/snippet}
		</Editable>
		<DateText value={milestone.occurredOn} />
		{#if milestone.draft}<DraftBadge />{/if}
		<Editable edit={edit?.title} value={milestone.title}>
			{#snippet children(text, attrs)}<h3 {...attrs}>{text}</h3>{/snippet}
		</Editable>
		{#if milestone.body}
			<Editable edit={edit?.body} value={milestone.body}>
				{#snippet children(text, attrs)}<p class="body" {...attrs}>{text}</p>{/snippet}
			</Editable>
		{/if}
		{#if milestone.imageUrls.length > 0}
			<CardMedia src={milestone.imageUrls[0] ?? null} alt="" width="1200" height="675" />
		{/if}
		{#if milestone.linkUrl}
			<p class="more">
				<ActionLabel
					edit={config.messageEdit?.('common_readMore')}
					value={config.messages.common_readMore()}
				>
					{#snippet control()}
						{#if isExternal}
							<a href={milestone.linkUrl} rel="external noopener"
								>{config.messages.common_readMore()}</a
							>
						{:else if milestone.linkUrl}
							<Link href={milestone.linkUrl}>{config.messages.common_readMore()}</Link>
						{/if}
					{/snippet}
				</ActionLabel>
			</p>
		{/if}
	</EditFrame>
</article>

<style>
	article {
		position: relative;
		padding-top: var(--space-4);
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
	}

	/* Sits on the track line drawn by the parent Timeline. */
	.dot {
		position: absolute;
		top: -7px;
		left: 0;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: var(--milestone-color);
		border: 2px solid var(--color-surface);
	}

	.category {
		margin: 0;
		font-size: var(--text-sm);
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--milestone-color);
	}

	h3 {
		margin: 0;
		font-size: var(--text-base);
	}

	.body {
		margin: 0;
		font-size: var(--text-sm);
		color: var(--color-ink-secondary);
	}

	article > :global(img) {
		margin-top: var(--space-2);
	}

	.more {
		margin: 0;
	}

	.more :global(a) {
		color: var(--color-brand);
		font-weight: 600;
	}
</style>
