<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import {
		DATE_PRECISIONS,
		MILESTONE_CATEGORIES,
		MILESTONE_KINDS,
		type MilestoneData
	} from '../../content/types.js';
	import ActionLabel from '../../edit/ActionLabel.svelte';
	import DraftBadge from '../../edit/chrome/DraftBadge.svelte';
	import EditFrame from '../../edit/chrome/EditFrame.svelte';
	import EditPanel from '../../edit/chrome/EditPanel.svelte';
	import { getEditAdapter } from '../../edit/context.js';
	import Editable from '../../edit/Editable.svelte';
	import { formatDateAt } from '../../utils/dates.js';
	import type { TimelineFormat } from '../../utils/milestone-list-contract.js';
	import {
		MILESTONE_CATEGORY_MARKER,
		MILESTONE_KIND_COLOR,
		milestoneCategoryLabel,
		milestoneKindLabel
	} from '../../utils/milestones.js';
	import { linkDoor } from '../../utils/paths.js';
	import ImageCollage from '../ui/ImageCollage.svelte';
	import InlineText from '../ui/InlineText.svelte';
	import Link from '../ui/Link.svelte';
	import ShapeMarker from '../ui/ShapeMarker.svelte';
	import type { MilestoneEditMap } from './TimelineMilestone.svelte';

	/**
	 * ONE entry of the /timeline rail: its date and place, its title in the
	 * colour of its kind, and — in the `expanded` format — its text, its
	 * pictures as a collage and where it leads. `short` prints the date and
	 * the title alone: the same list, scannable.
	 *
	 * The node on the rail is the mosaic tile of the entry's AREA
	 * (`MILESTONE_CATEGORY_MARKER`); the title's colour is its KIND's
	 * (`MILESTONE_KIND_COLOR`). Neither is the only carrier: the kind is
	 * spelled out for assistive technology ahead of the date, and the chips
	 * above the rail name the three.
	 *
	 * Where it leads is one of two things. An entry about a PROJECT offers
	 * the project's own site and its behind-the-scenes page (both resolved by
	 * the host into `milestone.project`); any other entry keeps its single
	 * `linkUrl` under «Llegeix més», by the rule `TimelineMilestone` states
	 * (an allow-list: a path through `Link`, an http(s) URL as an outbound
	 * anchor, anything else no link at all).
	 *
	 * The edit map is `TimelineMilestone`'s — one row, one map, whichever
	 * drawing a host mounts.
	 */
	interface Props {
		milestone: MilestoneData;
		/** Which side of the rail it stands on; a narrow rail ignores it. */
		side?: 'left' | 'right';
		format?: TimelineFormat;
		/** Marks fields editable where an edit adapter is active. */
		edit?: MilestoneEditMap;
	}

	let { milestone, side = 'left', format = 'expanded', edit }: Props = $props();

	const config = getUiConfig();
	const msg = $derived(config.messages);
	const adapter = getEditAdapter();
	const editing = $derived(adapter?.isEditing ?? false);

	const expanded = $derived(format === 'expanded');
	const kind = $derived(milestone.kind ?? null);
	const color = $derived(kind ? MILESTONE_KIND_COLOR[kind] : 'var(--color-ink)');
	const date = $derived(
		formatDateAt(milestone.occurredOn, milestone.datePrecision ?? 'day', config.locale())
	);
	/** The place is drawn when there is one, or — editing — when it can be given one. */
	const showsLocation = $derived(
		Boolean(milestone.location) || (editing && edit?.location !== undefined)
	);

	const project = $derived(milestone.project ?? null);
	const projectDoor = $derived(project?.externalUrl ? linkDoor(project.externalUrl) : 'none');
	const linkDoorOf = $derived(milestone.linkUrl ? linkDoor(milestone.linkUrl) : 'none');
	const hasLinks = $derived(
		project ? projectDoor !== 'none' || Boolean(project.storyPath) : linkDoorOf !== 'none'
	);

	const pictures = $derived(milestone.imageUrls.map((url) => ({ url })));

	/** The selects' choices; a host's own `options` win (the ProjectCard rule). */
	const panelRows = $derived(
		[
			edit?.occurredOn && { descriptor: edit.occurredOn, value: milestone.occurredOn },
			edit?.datePrecision && {
				descriptor: {
					options: DATE_PRECISIONS.map((value) => ({ value, label: value })),
					...edit.datePrecision
				},
				value: milestone.datePrecision ?? 'day'
			},
			edit?.kind && {
				descriptor: {
					options: MILESTONE_KINDS.map((value) => ({
						value,
						label: milestoneKindLabel(value, msg)
					})),
					...edit.kind
				},
				value: kind ?? ''
			},
			edit?.category && {
				descriptor: {
					options: MILESTONE_CATEGORIES.map((value) => ({
						value,
						label: milestoneCategoryLabel(value, msg)
					})),
					...edit.category
				},
				value: milestone.category
			},
			edit?.project && { descriptor: edit.project, value: project ? String(project.id) : '' },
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
</script>

<article class={`entry ${side} ${format}`} style={`--entry-color: ${color}`}>
	<span class="node" aria-hidden="true">
		<ShapeMarker marker={MILESTONE_CATEGORY_MARKER[milestone.category]} />
	</span>
	<EditFrame spec={frameSpec}>
		{#snippet panel()}
			<EditPanel rows={panelRows} />
		{/snippet}
		<p class="meta">
			{#if kind}<span class="visually-hidden">{milestoneKindLabel(kind, msg)}:</span>{/if}
			<time datetime={milestone.occurredOn}>{date}</time>{#if showsLocation}<span
					class="sep"
					aria-hidden="true">&nbsp;·&nbsp;</span
				><Editable edit={edit?.location} value={milestone.location ?? ''}>
					{#snippet children(text, attrs)}<span class="location" {...attrs}>{text}</span>{/snippet}
				</Editable>{/if}
			{#if milestone.draft}<DraftBadge />{/if}
		</p>
		<div class="title-row">
			<Editable edit={edit?.title} value={milestone.title}>
				{#snippet children(text, attrs)}<h3 {...attrs}>{text}</h3>{/snippet}
			</Editable>
			<span class="connector" aria-hidden="true"></span>
		</div>
		{#if expanded}
			{#if milestone.body}
				<Editable edit={edit?.body} value={milestone.body}>
					{#snippet children(text, attrs)}<p class="body" {...attrs}>{text}</p>{/snippet}
				</Editable>
			{/if}
			{#if pictures.length > 0}
				<div class="pictures"><ImageCollage images={pictures} /></div>
			{/if}
			{#if hasLinks}
				<p class="links">
					{#if project}
						{#if projectDoor === 'external' && project.externalUrl}
							<a class="to-project" href={project.externalUrl} rel="external noopener"
								><InlineText
									text={msg.timeline_goToProject({ project: `**${project.title}**` })}
								/></a
							>
						{:else if projectDoor === 'internal' && project.externalUrl}
							<Link class="to-project" href={project.externalUrl}
								><InlineText
									text={msg.timeline_goToProject({ project: `**${project.title}**` })}
								/></Link
							>
						{/if}
						{#if project.storyPath}
							<ActionLabel
								edit={config.messageEdit?.('timeline_behindTheScenes')}
								value={msg.timeline_behindTheScenes()}
							>
								{#snippet control()}
									<Link class="to-story" href={project.storyPath ?? ''}
										>{msg.timeline_behindTheScenes()}</Link
									>
								{/snippet}
							</ActionLabel>
						{/if}
					{:else}
						<ActionLabel
							edit={config.messageEdit?.('common_readMore')}
							value={msg.common_readMore()}
						>
							{#snippet control()}
								{#if linkDoorOf === 'external'}
									<a href={milestone.linkUrl} rel="external noopener">{msg.common_readMore()}</a>
								{:else if milestone.linkUrl}
									<Link href={milestone.linkUrl}>{msg.common_readMore()}</Link>
								{/if}
							{/snippet}
						</ActionLabel>
					{/if}
				</p>
			{/if}
		{/if}
	</EditFrame>
</article>

<style>
	.entry {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
	}

	/* The node sits ON the rail: the rail runs down the gutter between the
	   two columns, half a gutter (3rem of `TimelineRail`'s 6rem) away from
	   the entry's inner edge — 1.25rem of its 2.5rem inset when narrow. */
	.node {
		position: absolute;
		top: 1.35rem;
		display: block;
		line-height: 0;
		--vit-marker-size: 1.75rem;
	}

	.left .node {
		right: -3rem;
		transform: translateX(50%);
	}

	.right .node {
		left: -3rem;
		transform: translateX(-50%);
	}

	.meta {
		margin: 0;
		font-size: var(--text-sm);
		color: var(--color-ink-secondary);
	}

	/* The title, and the hairline that ties it to its node. */
	.title-row {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	h3 {
		margin: 0;
		font-size: var(--text-lg);
		font-weight: 700;
		line-height: 1.2;
		color: var(--entry-color);
	}

	.connector {
		flex: 1 1 var(--space-4);
		min-width: var(--space-4);
		height: 1px;
		background: var(--color-navy);
	}

	.left .connector {
		margin-right: -3rem;
	}

	/* On the right the title starts where the date does, so its line lies
	   in the gutter instead of pushing the title along. */
	.right .title-row {
		position: relative;
	}

	.right .connector {
		position: absolute;
		top: 0.75em;
		left: -3rem;
		width: calc(3rem - var(--space-2));
		min-width: 0;
		font-size: var(--text-lg);
	}

	.body {
		margin: 0;
		font-size: var(--text-sm);
		max-width: 34rem;
	}

	.pictures {
		margin-top: var(--space-2);
		max-width: 28rem;
	}

	.links {
		margin: var(--space-2) 0 0;
		font-size: var(--text-sm);
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1) var(--space-3);
	}

	.links :global(a) {
		color: var(--color-ink);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.links :global(a.to-project strong) {
		color: var(--entry-color);
	}

	.links :global(a.to-story) {
		font-weight: 700;
	}

	/* One column: the rail runs down the left edge and every entry hangs
	   off it, whichever side it would stand on. */
	@media (max-width: 720px) {
		.left .node,
		.right .node {
			left: -1.25rem;
			right: auto;
			transform: translateX(-50%);
		}

		.connector {
			display: none;
		}
	}
</style>
