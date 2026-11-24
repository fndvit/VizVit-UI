<script lang="ts">
	import type { TeamMemberData } from '../../content/types.js';
	import Editable from '../../edit/Editable.svelte';
	import EditFrame from '../../edit/chrome/EditFrame.svelte';
	import EditPanel from '../../edit/chrome/EditPanel.svelte';
	import Placeable from '../../edit/chrome/Placeable.svelte';
	import type { PlaceableSpec, PlacementBounds } from '../../edit/chrome-props.js';
	import { getEditAdapter } from '../../edit/context.js';
	import { FIGURE_LAYER, FIGURE_PERCENT, FIGURE_POSITION } from '../ui/figure/paths.js';
	import CardMedia from '../ui/CardMedia.svelte';
	import ShapeMarker from '../ui/ShapeMarker.svelte';
	import { SHAPE_MARKERS, shapeMarkerParts } from '../ui/tile-shapes.js';
	import type { FigurePlacement } from './layout.js';
	import type { TeamMemberEditMap } from './TeamMemberCard.svelte';

	/**
	 * One team member as a PORTRAIT: the cut-out photo standing on a tile of
	 * the brand's mosaic, the name, the role and the bio beside it, and —
	 * when the row has one — a quote in a speech bubble above the head.
	 *
	 * The tile is the row's `tile`, a name from `SHAPE_MARKERS`: its shape in
	 * its hue over a ground the hue decides (`GROUND`), so one stored name is
	 * the whole two-colour picture. No tile, no ground: the photo alone.
	 *
	 * The bubble shows under the pointer AND on keyboard focus — a portrait
	 * with a quote is a tab stop for that reason — and is in the document
	 * either way, so a screen reader reads the quote in its place after the
	 * bio. While its text edits in place, a quote with a descriptor is always
	 * drawn, empty or not: the placeholder is the way in.
	 *
	 * `variant="board"` is the patronat's drawing: the photo in greyscale (a
	 * CSS filter — the stored picture keeps its colour), no tile, no role.
	 *
	 * On `TeamFigureField`'s canvas it stands where a figure would: it takes
	 * the same `placement` and `layers`, wears the same `vit-team-figure`
	 * class the canvas positions, and gets the same handles where the host
	 * saves placements. Alone, or in a `Scatter`, it ignores them.
	 */
	interface Props {
		member: TeamMemberData;
		variant?: 'team' | 'board';
		/** Marks fields editable where an edit adapter is active. */
		edit?: TeamMemberEditMap;
		/** Where the field's canvas puts it — resolved, auto places included. */
		placement?: FigurePlacement;
		/** The lowest and highest layer the field's OTHER portraits use. */
		layers?: PlacementBounds;
		class?: string;
	}

	let {
		member,
		variant = 'team',
		edit,
		placement,
		layers,
		class: className = ''
	}: Props = $props();

	const adapter = getEditAdapter();
	// Texts edit in place only where the frame does not hand the row to the
	// host's form — `EditFrame`'s own rule (one door per card), read here
	// because an EMPTY text is drawn only when it can be typed into.
	const editing = $derived(
		(adapter?.isEditing ?? false) &&
			!(edit?.record !== undefined && adapter?.openRecord !== undefined)
	);

	const board = $derived(variant === 'board');
	const tile = $derived(board ? null : (member.tile ?? null));
	const tone = $derived(tile ? shapeMarkerParts(tile).tone : null);
	const size = $derived(member.figureSize ?? 100);

	/** A text is drawn when it has a value, or when it can be given one. */
	const shows = (value: string | null | undefined, descriptor: unknown): boolean =>
		Boolean(value) || (editing && descriptor !== undefined);
	const quoteEditing = $derived(editing && edit?.quote !== undefined);
	const hasQuote = $derived(shows(member.quote, edit?.quote));

	/** The select's choices; a host's own `options` win (the ProjectCard rule). */
	const TILE_OPTIONS = SHAPE_MARKERS.map((value) => ({ value, label: value }));

	const panelRows = $derived(
		[
			edit?.name && { descriptor: edit.name, value: member.name },
			edit?.photo && { descriptor: edit.photo, value: member.photoUrl },
			edit?.tile &&
				!board && {
					descriptor: { options: TILE_OPTIONS, ...edit.tile },
					value: member.tile ?? ''
				}
		].filter((row) => row !== undefined && row !== false)
	);

	const frameSpec = $derived(
		edit && (panelRows.length > 0 || edit.record || edit.removeOp)
			? {
					label: edit.label ?? member.name,
					hasPanel: panelRows.length > 0,
					record: edit.record,
					removeOp: edit.removeOp
				}
			: undefined
	);

	const wrapperStyle = $derived(
		[
			`--vit-team-figure-scale: ${size / 100}`,
			...(placement
				? [
						`--vit-team-figure-x: ${placement.x}`,
						`--vit-team-figure-y: ${placement.y}`,
						`--vit-team-figure-z: ${placement.z}`
					]
				: [])
		].join('; ')
	);

	const placeSpec = $derived<PlaceableSpec | undefined>(
		edit?.record && placement
			? {
					label: edit.label ?? member.name,
					target: edit.record,
					placement,
					layers: layers ?? { min: placement.z, max: placement.z },
					bounds: {
						x: FIGURE_POSITION.x,
						y: FIGURE_POSITION.y,
						z: FIGURE_LAYER,
						size: FIGURE_PERCENT
					}
				}
			: undefined
	);
</script>

<div
	class="vit-team-figure vit-team-portrait {className}"
	class:board
	class:quote-open={quoteEditing}
	style={wrapperStyle}
>
	<Placeable spec={placeSpec}>
		<EditFrame spec={frameSpec}>
			{#snippet panel()}
				<EditPanel rows={panelRows} />
			{/snippet}
			<!-- A tab stop only when there is a quote to show: focus is the
			     keyboard's hover. -->
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<article tabindex={hasQuote && !quoteEditing ? 0 : undefined}>
				<div class="picture">
					{#if tile && tone}
						<span class={`tile ground-${tone}`}><ShapeMarker marker={tile} /></span>
					{/if}
					<CardMedia src={member.photoUrl} alt="" ratio="1 / 1" width="400" height="400" />
				</div>
				<div class="text">
					<h3>{member.name}</h3>
					{#if !board}
						<Editable edit={edit?.role} value={member.role}>
							{#snippet children(text, attrs)}<p class="role" {...attrs}>{text}</p>{/snippet}
						</Editable>
					{/if}
					{#if shows(member.bio, edit?.bio)}
						<Editable edit={edit?.bio} value={member.bio ?? ''}>
							{#snippet children(text, attrs)}<p class="bio" {...attrs}>{text}</p>{/snippet}
						</Editable>
					{/if}
				</div>
				{#if hasQuote}
					<Editable edit={edit?.quote} value={member.quote ?? ''}>
						{#snippet children(text, attrs)}
							<blockquote class="bubble" {...attrs}>{text}</blockquote>
						{/snippet}
					</Editable>
				{/if}
			</article>
		</EditFrame>
	</Placeable>
</div>

<style>
	.vit-team-portrait {
		position: relative;
		/* The picture's side; the field's base, like a figure's width. */
		--portrait-size: calc(var(--vit-team-figure-base, 8rem) * var(--vit-team-figure-scale, 1));
	}

	article {
		position: relative;
		display: grid;
		grid-template-columns: var(--portrait-size) minmax(0, var(--vit-portrait-text-width));
		gap: var(--space-2);
		align-items: start;
	}

	article:focus-visible {
		outline: 2px solid var(--color-navy);
		outline-offset: var(--space-1);
	}

	.picture {
		position: relative;
		width: var(--portrait-size);
		aspect-ratio: 1;
	}

	/* The tile fills the square; the cut-out stands on it. */
	.tile {
		position: absolute;
		inset: 0;
		display: block;
		--vit-marker-size: var(--portrait-size);
	}

	.ground-navy {
		background: var(--color-cream);
	}

	.ground-magenta {
		background: var(--color-navy);
	}

	.ground-cream {
		background: var(--color-wine);
	}

	.picture :global(img),
	.picture :global(.placeholder) {
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: top center;
	}

	.board .picture :global(img) {
		filter: grayscale(1);
	}

	.text {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		padding-top: var(--space-2);
	}

	h3 {
		margin: 0;
		font-size: var(--text-sm);
		font-weight: 700;
		line-height: 1.2;
	}

	.role {
		margin: 0;
		font-size: var(--text-sm);
		line-height: 1.2;
	}

	.bio {
		margin: var(--space-1) 0 0;
		font-size: var(--text-xs);
		line-height: 1.35;
		color: var(--color-ink);
	}

	/* The speech bubble: an outlined box above the head with a tail down to
	   it. In the document always; shown by hover, focus, or while its text
	   is being edited. */
	.bubble {
		position: absolute;
		bottom: calc(100% + var(--space-2));
		left: 0;
		z-index: 2;
		width: max-content;
		max-width: var(--vit-portrait-text-width);
		margin: 0;
		padding: var(--space-1) var(--space-2);
		border: 1px solid var(--color-navy);
		background: var(--color-surface);
		font-size: var(--text-xs);
		line-height: 1.35;
		opacity: 0;
		visibility: hidden;
		transition:
			opacity 0.15s ease,
			visibility 0.15s;
	}

	.bubble::after {
		content: '';
		position: absolute;
		top: 100%;
		left: calc(var(--portrait-size) / 2);
		width: var(--space-2);
		height: var(--space-2);
		border-right: 1px solid var(--color-navy);
		border-bottom: 1px solid var(--color-navy);
		background: var(--color-surface);
		transform: translate(-50%, -50%) rotate(45deg);
	}

	article:hover .bubble,
	article:focus .bubble,
	article:focus-within .bubble,
	.quote-open .bubble {
		opacity: 1;
		visibility: visible;
	}

	@media (prefers-reduced-motion: reduce) {
		.bubble {
			transition: none;
		}
	}
</style>
