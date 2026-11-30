<script module lang="ts">
	import type { RemovableMap } from '../../edit/collection.svelte.js';
	import type { EditDescriptor, PropertyDescriptor, RecordTarget } from '../../edit/types.js';

	/**
	 * Which of one page item's fields are editable at this render site: the
	 * four localized texts inline (EditDescriptor), the marker, the
	 * destination and the editorial state through the frame's panel
	 * (PropertyDescriptor), and the host's record form behind the pencil. The
	 * list (`FeatureList`) injects `removeOp` from its `collection`, like
	 * every other list.
	 */
	export interface PageItemEditMap extends RemovableMap {
		label?: EditDescriptor;
		title?: EditDescriptor;
		body?: EditDescriptor;
		highlight?: EditDescriptor;
		/** A `select` row; its options are filled from `SHAPE_MARKERS` unless the host names its own. */
		marker?: PropertyDescriptor;
		/** Where the item leads (a `url` row); cleared, the item is no link. */
		href?: PropertyDescriptor;
		/** Editorial-state `flag` row; on while the item is not a draft. */
		status?: PropertyDescriptor;
		/** The host's full form for this row: the frame's pencil. */
		record?: RecordTarget & { id: string | number };
		/**
		 * Accessible name for the frame — usually the item's title. `frameLabel`
		 * and not `label` as on the other maps: here `label` is a field of the row.
		 */
		frameLabel?: string;
	}

	/** How a list of page items is drawn — see `FeatureList`. */
	export type FeatureVariant = 'marker' | 'rail' | 'links';
</script>

<script lang="ts">
	import type { PageItemData } from '../../content/types.js';
	import DraftBadge from '../../edit/chrome/DraftBadge.svelte';
	import EditFrame from '../../edit/chrome/EditFrame.svelte';
	import EditPanel from '../../edit/chrome/EditPanel.svelte';
	import { getEditAdapter } from '../../edit/context.js';
	import Editable from '../../edit/Editable.svelte';
	import { linkDoor } from '../../utils/paths.js';
	import ArrowLink from '../ui/ArrowLink.svelte';
	import InlineText from '../ui/InlineText.svelte';
	import LabelledBlock from '../ui/LabelledBlock.svelte';
	import Link from '../ui/Link.svelte';
	import ShapeMarker from '../ui/ShapeMarker.svelte';
	import { SHAPE_MARKERS } from '../ui/tile-shapes.js';

	/**
	 * ONE page item — a mission point, a service, a call to action — in one
	 * of three drawings:
	 *
	 * - `marker`: the item's shape (`ShapeMarker`) beside its title, its
	 *   paragraph and its highlighted line;
	 * - `rail`: the item's `label` down the edge of a ruled block
	 *   (`LabelledBlock`) holding the same three texts;
	 * - `links`: the item IS a link — its title and a long arrow
	 *   (`ArrowLink`).
	 *
	 * An `href` makes the title the link in the first two (a site path
	 * through `Link`, an `https://` URL as an outbound anchor, anything else
	 * plain text — `linkDoor`, the collage's rule) and, on a rail, the label
	 * too. A field that is null draws nothing: no empty heading, no empty
	 * paragraph.
	 *
	 * WHILE EDITING a text with a descriptor is always drawn, empty or not
	 * (the placeholder is the way in), and is plain text rather than a link —
	 * a click places the caret instead of leaving the page; the destination
	 * is a panel row. The rail's label is edited as a line above the block's
	 * text, because the turned label is not an editable element.
	 */
	interface Props {
		item: PageItemData;
		variant?: FeatureVariant;
		/** `rail` only: which edge the label stands on, and its hue. */
		side?: 'left' | 'right';
		tone?: 'navy' | 'magenta' | 'teal';
		/** Marks fields editable where an edit adapter is active. */
		edit?: PageItemEditMap;
	}

	let { item, variant = 'marker', side = 'left', tone = 'navy', edit }: Props = $props();

	const adapter = getEditAdapter();
	const editing = $derived(adapter?.isEditing ?? false);
	/** A text is drawn when it has a value, or when it can be given one. */
	const shows = (value: string | null, descriptor: unknown): boolean =>
		Boolean(value) || (editing && descriptor !== undefined);
	const titleEditing = $derived(editing && edit?.title !== undefined);

	const door = $derived(item.href ? linkDoor(item.href) : null);

	/** The select's choices; a host's own `options` win (the ProjectCard rule). */
	const MARKER_OPTIONS = SHAPE_MARKERS.map((value) => ({ value, label: value }));

	const panelRows = $derived(
		[
			edit?.marker && {
				descriptor: { options: MARKER_OPTIONS, ...edit.marker },
				value: item.marker ?? ''
			},
			edit?.href && { descriptor: edit.href, value: item.href ?? '' },
			edit?.status && { descriptor: edit.status, value: !item.draft }
		].filter((row) => row !== undefined)
	);

	const frameSpec = $derived(
		edit && (panelRows.length > 0 || edit.removeOp || edit.record)
			? {
					label: edit.frameLabel ?? item.title ?? item.label ?? '',
					hasPanel: panelRows.length > 0,
					removeOp: edit.removeOp,
					record: edit.record
				}
			: undefined
	);
</script>

{#snippet title()}
	{#if shows(item.title, edit?.title)}
		<h3 class="title">
			{#if titleEditing}
				<Editable edit={edit?.title} value={item.title ?? ''}>
					{#snippet children(text, attrs)}<span {...attrs}>{text}</span>{/snippet}
				</Editable>
			{:else if door === 'external'}
				<a href={item.href} rel="external noopener">{item.title}</a>
			{:else if door === 'internal'}
				<Link href={item.href ?? ''}>{item.title}</Link>
			{:else}
				{item.title}
			{/if}
		</h3>
	{/if}
{/snippet}

{#snippet texts()}
	{#if shows(item.body, edit?.body)}
		<Editable edit={edit?.body} value={item.body ?? ''}>
			{#snippet children(text, attrs)}
				<p class="body" {...attrs}><InlineText {text} {attrs} /></p>
			{/snippet}
		</Editable>
	{/if}
	{#if shows(item.highlight, edit?.highlight)}
		<Editable edit={edit?.highlight} value={item.highlight ?? ''}>
			{#snippet children(text, attrs)}
				<p class="highlight" {...attrs}><InlineText {text} {attrs} /></p>
			{/snippet}
		</Editable>
	{/if}
{/snippet}

<div class={`feature ${variant}`} data-item={item.id}>
	<EditFrame spec={frameSpec}>
		{#snippet panel()}
			<EditPanel rows={panelRows} />
		{/snippet}
		{#if variant === 'links'}
			{#if item.draft}<DraftBadge />{/if}
			{#if titleEditing}
				<Editable edit={edit?.title} value={item.title ?? ''}>
					{#snippet children(text, attrs)}<span class="link-text" {...attrs}>{text}</span>{/snippet}
				</Editable>
			{:else if item.title && item.href}
				<ArrowLink href={item.href} text={item.title} />
			{:else if item.title}
				<span class="link-text"><InlineText text={item.title} /></span>
			{/if}
		{:else if variant === 'rail'}
			<LabelledBlock
				label={item.label ?? ''}
				{side}
				{tone}
				href={editing ? undefined : (item.href ?? undefined)}
			>
				{#if item.draft}<DraftBadge />{/if}
				{#if editing && edit?.label}
					<Editable edit={edit.label} value={item.label ?? ''}>
						{#snippet children(text, attrs)}<p class="label-edit" {...attrs}>{text}</p>{/snippet}
					</Editable>
				{/if}
				{@render title()}
				{@render texts()}
			</LabelledBlock>
		{:else}
			<div class="with-marker">
				{#if item.marker}
					<span class="shape"><ShapeMarker marker={item.marker} /></span>
				{/if}
				<div class="text">
					{#if item.draft}<DraftBadge />{/if}
					{#if shows(item.label, edit?.label)}
						<Editable edit={edit?.label} value={item.label ?? ''}>
							{#snippet children(text, attrs)}<p class="kicker" {...attrs}>{text}</p>{/snippet}
						</Editable>
					{/if}
					{@render title()}
					{@render texts()}
				</div>
			</div>
		{/if}
	</EditFrame>
</div>

<style>
	.feature {
		min-width: 0;
	}

	.with-marker {
		display: flex;
		align-items: flex-start;
		gap: var(--space-3);
	}

	.shape {
		flex: none;
		display: inline-flex;
	}

	.text {
		flex: 1;
		min-width: 0;
	}

	.title {
		margin: 0;
		font-size: var(--text-base);
		font-weight: 700;
		line-height: var(--leading-tight);
		color: var(--color-navy);
	}

	.title :global(a) {
		color: inherit;
	}

	.kicker,
	.label-edit {
		margin: 0 0 var(--space-1);
		font-size: var(--text-xs);
		font-weight: 700;
		text-transform: uppercase;
		color: var(--color-navy);
	}

	.body,
	.highlight {
		margin: var(--space-1) 0 0;
		font-size: var(--text-sm);
		line-height: var(--leading-body);
	}

	/* A rail's first text has the label beside it, not a title above it. */
	.rail .body:first-child,
	.rail .highlight:first-child {
		margin-top: 0;
	}

	.body {
		color: var(--color-ink);
	}

	/* The brand pink, not the mosaic's magenta: small text has to read at AA
	   (LabelledBlock's rule). */
	.highlight {
		font-weight: 700;
		color: var(--color-brand);
	}

	.link-text {
		font-size: var(--text-sm);
	}
</style>
