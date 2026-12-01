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
		milestoneKindLabel,
		timelineEntryId
	} from '../../utils/milestones.js';
	import { linkDoor } from '../../utils/paths.js';
	import EntryCollage from './EntryCollage.svelte';
	import InlineText from '../ui/InlineText.svelte';
	import Link from '../ui/Link.svelte';
	import ShapeMarker from '../ui/ShapeMarker.svelte';
	import type { MilestoneEditMap } from './TimelineMilestone.svelte';

	/**
	 * ONE entry of the /timeline rail: its date and place, its title in the
	 * colour of its kind, and — in the `expanded` format — its pictures as an
	 * irregular collage (`EntryCollage`). `short` prints the date, the title
	 * and the text on ONE line, always shown and with no picture: the same
	 * list, readable straight down a single left edge. A text too long for
	 * its line is cut with an ellipsis on screen only — it is whole in the
	 * document, and under the pointer as the line's `title`.
	 *
	 * The TEXT and where the entry leads are there on demand: under the
	 * pointer, on keyboard focus (an entry with something to say is a tab
	 * stop), or after a tap, which toggles it. They are in the document all
	 * along, so a screen reader reads them in place. Showing them moves
	 * NOTHING outside the entry: the entry reserves one block (its `stage`),
	 * and the collage gives up the room the text takes, shrinking as the text
	 * grows in — the pictures re-crop to their smaller prints. An entry with
	 * no picture reserves its text's own room and only fades it in. An
	 * editing host shows everything, always.
	 *
	 * The entry carries `timelineEntryId(id)`, the anchor a year scrubber's
	 * dot points at; arriving through one plays a brief highlight
	 * (`timelinearrive`, dispatched on the entry by whoever brought the
	 * reader here).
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

	/** Is there anything the entry holds back until asked? */
	const reveals = $derived(expanded && (Boolean(milestone.body) || hasLinks));
	/** A tap's (or a click's) toggle — the pointer and the focus show it without one. */
	let pinned = $state(false);
	/** Set for the length of the highlight a scrubber dot's jump plays. */
	let arrived = $state(false);
	let root = $state<HTMLElement>();

	$effect(() => {
		const entry = root;
		if (!entry) return;
		const arrive = () => {
			// Off, then on in the next frame: a second jump to the same entry
			// plays the highlight again.
			arrived = false;
			requestAnimationFrame(() => (arrived = true));
		};
		entry.addEventListener('timelinearrive', arrive);
		return () => entry.removeEventListener('timelinearrive', arrive);
	});

	const interactive = (target: EventTarget | null): boolean =>
		target instanceof Element &&
		target.closest('a, button, input, select, textarea, [contenteditable]') !== null;

	function toggle(event: MouseEvent): void {
		if (!reveals || editing || interactive(event.target)) return;
		pinned = !pinned;
	}

	function toggleByKey(event: KeyboardEvent): void {
		if (!reveals || editing || event.target !== event.currentTarget) return;
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		pinned = !pinned;
	}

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

<!-- A tab stop where there is text to show: focus is the keyboard's hover.
     The click is the touch screen's — a pointer already has the hover. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<article
	bind:this={root}
	id={timelineEntryId(milestone.id)}
	class={`entry ${side} ${format}`}
	class:pinned
	class:editing
	class:arrived
	style={`--entry-color: ${color}`}
	tabindex={reveals && !editing ? 0 : undefined}
	onclick={toggle}
	onkeydown={toggleByKey}
	onanimationend={(event) => {
		if (event.target === event.currentTarget) arrived = false;
	}}
>
	<EditFrame spec={frameSpec}>
		{#snippet panel()}
			<EditPanel rows={panelRows} />
		{/snippet}
		<p class="meta">
			{#if kind}<span class="kind" class:visually-hidden={expanded}
					>{milestoneKindLabel(kind, msg)}<span class="visually-hidden">:</span></span
				>{/if}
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
			<span class="node" aria-hidden="true">
				<ShapeMarker marker={MILESTONE_CATEGORY_MARKER[milestone.category]} />
			</span>
		</div>
		{#if !expanded && (milestone.body || (editing && edit?.body !== undefined))}
			<Editable edit={edit?.body} value={milestone.body ?? ''}>
				{#snippet children(text, attrs)}<p
						class="body brief"
						title={editing ? undefined : text}
						{...attrs}
					>
						{text}
					</p>{/snippet}
			</Editable>
		{/if}
		{#if expanded && (reveals || pictures.length > 0)}
			<div
				class="stage"
				class:with-pictures={pictures.length > 0}
				class:few={pictures.length > 0 && pictures.length < 3}
			>
				{#if reveals}
					<div class="reveal">
						<div class="reveal-inner">
							{#if milestone.body}
								<Editable edit={edit?.body} value={milestone.body}>
									{#snippet children(text, attrs)}<p class="body" {...attrs}>{text}</p>{/snippet}
								</Editable>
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
													<a href={milestone.linkUrl} rel="external noopener"
														>{msg.common_readMore()}</a
													>
												{:else if milestone.linkUrl}
													<Link href={milestone.linkUrl}>{msg.common_readMore()}</Link>
												{/if}
											{/snippet}
										</ActionLabel>
									{/if}
								</p>
							{/if}
						</div>
					</div>
				{/if}
				{#if pictures.length > 0}
					<div class="pictures"><EntryCollage images={pictures} seed={milestone.id} /></div>
				{/if}
			</div>
		{/if}
	</EditFrame>
</article>

<style>
	.entry {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		/* The block an expanded entry with pictures reserves: the collage
		   alone at rest, the text and a smaller collage when asked. */
		--entry-stage: 25rem;
		/* The room left between the title and the hairline that points at it. */
		--entry-tick-gap: 0.4375rem;
		/* The node's side (the design's 39px tile), and how far the rail's
		   line is from the entry's inner edge: half the gutter `TimelineRail`
		   leaves for it (6rem of its 12rem). */
		--entry-node: 2.4375rem;
		--entry-reach: 6rem;
		--entry-ease: cubic-bezier(0.3, 0.8, 0.3, 1);
		/* Clear of the fixed nav when a scrubber dot brings the reader here. */
		scroll-margin-block: calc(var(--vit-splash-offset) + var(--space-5));
	}

	.entry:focus-visible {
		outline: 2px solid var(--color-brand);
		outline-offset: var(--space-2);
	}

	.meta {
		margin: 0;
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-light);
		line-height: 1.2;
		color: var(--color-ink);
	}

	/* The title, the hairline that ties it to its node, and the node — all
	   three on the title's own middle, whatever lines it wraps to. */
	.title-row {
		position: relative;
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	h3 {
		margin: 0;
		font-size: var(--vit-type-body);
		font-weight: var(--vit-weight-medium);
		line-height: 1.2;
		color: var(--entry-color);
	}

	/* The node stands BESIDE the rail, never on it: a tile with one edge
	   against the line, on the entry's own side — the line stays whole and
	   the tile hangs off it, as the design draws it. */
	.node {
		position: absolute;
		top: 50%;
		z-index: 2;
		display: block;
		line-height: 0;
		--vit-marker-size: var(--entry-node);
	}

	.left .node {
		right: calc(-1 * var(--entry-reach));
		transform: translateY(-50%);
	}

	.right .node {
		left: calc(-1 * var(--entry-reach));
		transform: translateY(-50%);
	}

	/* From the node's far edge to just short of the title, so the hairline
	   always ends right at the text it points at — however long the title
	   is: on the left it runs from the end of the title all the way to the
	   node; on the right it is the short stretch of the gutter. */
	.connector {
		z-index: 1;
		height: 1px;
		background: var(--color-navy);
	}

	.left .connector {
		flex: 1 1 0;
		min-width: var(--space-2);
		margin-left: calc(var(--entry-tick-gap) - var(--space-2));
		margin-right: calc(-1 * (var(--entry-reach) - var(--entry-node)));
	}

	.right .connector {
		position: absolute;
		top: 50%;
		left: calc(-1 * var(--entry-reach) + var(--entry-node));
		width: calc(var(--entry-reach) - var(--entry-node) - var(--entry-tick-gap));
	}

	/* The reserved block. With pictures its height is fixed and the two
	   parts share it; without, it is as tall as its text. */
	.stage {
		display: flex;
		flex-direction: column;
	}

	.stage.with-pictures {
		height: var(--entry-stage);
	}

	/* One or two prints stand smaller than a full collage, as drawn. */
	.stage.few {
		--entry-stage: 16.5rem;
	}

	/* The text: a grid row that grows from nothing to its content — an
	   animatable height — and takes the room from the collage below. */
	.reveal {
		display: grid;
		grid-template-rows: 0fr;
		flex: 0 1 auto;
		min-height: 0;
		opacity: 0;
		transition:
			grid-template-rows 0.5s var(--entry-ease),
			opacity 0.3s ease;
	}

	/* No collage to borrow from: the room is the text's own, kept all along. */
	.stage:not(.with-pictures) .reveal {
		grid-template-rows: 1fr;
	}

	.reveal-inner {
		min-height: 0;
		overflow: hidden;
	}

	.entry.pinned .reveal,
	.entry.editing .reveal,
	.entry:focus-visible .reveal,
	.entry:has(:focus-visible) .reveal {
		grid-template-rows: 1fr;
		opacity: 1;
		transition-delay: 0s, 0.12s;
	}

	/* A pointer that can hover shows it by hovering; a touch screen's
	   sticky hover would never let a second tap put it away. */
	@media (hover: hover) {
		.entry:hover .reveal {
			grid-template-rows: 1fr;
			opacity: 1;
			transition-delay: 0s, 0.12s;
		}
	}

	.body {
		margin: 0;
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-light);
		line-height: 1.2;
		max-width: 25rem;
	}

	/* THE SHORT FORMAT: one line an entry, read as one sentence — the kind
	   in its colour, the date and place, the title, then the text — every
	   one starting from the same left edge, the rail and its tile to their
	   left. The text takes what is left of the line and is cut where it
	   ends. */
	.entry.short {
		/* From the rail's line to the text: the tile, its hairline, a gap. */
		--entry-reach: 5.875rem;
		--entry-tick-gap: 0.6875rem;
		flex-direction: row;
		align-items: baseline;
		gap: 0.3em;
		/* A row as tall as its tile, so two tiles never touch. */
		min-height: var(--entry-node);
		padding-block: calc((var(--entry-node) - 1.2 * var(--vit-type-caption)) / 2);
		box-sizing: border-box;
		font-size: var(--vit-type-caption);
	}

	.short .meta {
		flex: 0 0 auto;
		font-weight: var(--vit-weight-bold);
		white-space: nowrap;
	}

	.short .kind {
		margin-right: 0.3em;
		font-weight: var(--vit-weight-medium);
		color: var(--entry-color);
	}

	/* The date (and place) and the title read as one run: «date · title». */
	.short .meta::after {
		content: ' ·';
	}

	/* Not the node's frame here: the node and its hairline hang off the
	   whole line, at its left edge and on its middle. */
	.short .title-row {
		position: static;
		flex: 0 1 auto;
		min-width: 0;
		max-width: 55%;
	}

	.short h3 {
		min-width: 0;
		overflow: hidden;
		font-size: inherit;
		font-weight: var(--vit-weight-bold);
		color: var(--color-ink);
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.short .node {
		left: calc(-1 * var(--entry-reach));
		right: auto;
		transform: translateY(-50%);
	}

	.short .connector {
		position: absolute;
		top: 50%;
		left: calc(-1 * var(--entry-reach) + var(--entry-node));
		right: auto;
		flex: none;
		width: calc(var(--entry-reach) - var(--entry-node) - var(--entry-tick-gap));
		min-width: 0;
		margin: 0;
	}

	.brief {
		flex: 1 1 0;
		min-width: 0;
		max-width: none;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		color: var(--color-ink);
	}

	/* Editing: the text is being written, so all of it shows. */
	.entry.short.editing {
		flex-wrap: wrap;
	}

	.entry.short.editing .brief {
		flex-basis: 100%;
		overflow: visible;
		white-space: normal;
	}

	/* What is left of the stage: the collage fills it and follows it. It
	   keeps a floor, so a long text is the one that gives way. */
	.pictures {
		flex: 1 1 0;
		min-height: 45%;
		margin-top: var(--space-2);
	}

	/* Editing: everything shown, nothing borrowed — the collage keeps the
	   whole stage and the text stands above it. */
	.entry.editing .stage.with-pictures {
		height: auto;
	}

	.entry.editing .pictures {
		flex: none;
		height: var(--entry-stage);
	}

	.entry.editing .reveal-inner {
		overflow: visible;
	}

	.links {
		margin: var(--space-1) 0 0;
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

	/* Arriving from a scrubber dot: the node swells and the title is
	   underlined across, once. */
	.entry.arrived {
		animation: entry-arrived 1.1s ease both;
	}

	.entry.arrived .node {
		animation: node-arrived 0.9s var(--entry-ease) both;
	}

	.entry.arrived h3 {
		background: linear-gradient(currentcolor, currentcolor) no-repeat 0 100% / 0 2px;
		animation: title-arrived 1.1s var(--entry-ease) both;
	}

	/* Carries no change of its own: its end is what clears the state. */
	@keyframes entry-arrived {
		from,
		to {
			outline-color: transparent;
		}
	}

	@keyframes node-arrived {
		0%,
		100% {
			scale: 1;
		}

		40% {
			scale: 1.7;
		}
	}

	@keyframes title-arrived {
		0% {
			background-size: 0 2px;
		}

		55%,
		80% {
			background-size: 100% 2px;
		}

		100% {
			background-size: 100% 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.reveal {
			transition: none;
		}

		.entry.arrived,
		.entry.arrived .node,
		.entry.arrived h3 {
			animation-duration: 0.01s;
		}
	}

	/* One column: the rail runs down the left edge and every entry hangs
	   off it, its tile beside the line, whichever side it would stand on. */
	@media (max-width: 720px) {
		.entry,
		.entry.short {
			--entry-node: 1.5rem;
			--entry-reach: 2.25rem;
		}

		.left .node,
		.right .node,
		.short .node {
			left: calc(-1 * var(--entry-reach));
			right: auto;
			transform: translateY(-50%);
		}

		.connector,
		.short .connector {
			display: none;
		}

		/* No room for one line: the date and the title share the first, the
		   text — still one line, still cut — takes the second. */
		.entry.short {
			flex-wrap: wrap;
			row-gap: 0;
		}

		.short .title-row {
			max-width: 100%;
		}

		.short .brief {
			flex-basis: 100%;
		}
	}
</style>
