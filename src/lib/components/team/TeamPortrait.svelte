<script lang="ts">
	import type { TeamMemberData } from '../../content/types.js';
	import Editable from '../../edit/Editable.svelte';
	import EditFrame from '../../edit/chrome/EditFrame.svelte';
	import EditPanel from '../../edit/chrome/EditPanel.svelte';
	import Placeable from '../../edit/chrome/Placeable.svelte';
	import type { PlaceableSpec, PlacementBounds } from '../../edit/chrome-props.js';
	import { getEditAdapter } from '../../edit/context.js';
	import { FIGURE_LAYER, FIGURE_PERCENT, FIGURE_POSITION } from '../ui/figure/paths.js';
	import {
		SHAPE_MARKERS,
		TILE_HATCH,
		TILE_UNIT,
		markerTile,
		shapeMarkerParts,
		tileShape
	} from '../ui/tile-shapes.js';
	import { portraitTile, quotePieces } from './portrait-tiles.js';
	import type { FigurePlacement } from './layout.js';
	import type { TeamMemberEditMap } from './TeamMemberCard.svelte';

	/**
	 * One team member as a PORTRAIT: the cut-out photo standing on a tile of
	 * the brand's mosaic, the name, the role and the bio beside it, and —
	 * when the row has one — a quote in a speech bubble above the head.
	 *
	 * The PHOTO is a cut-out: a picture with a transparent background, drawn
	 * whole (`contain`, standing on the tile's bottom edge) and a little
	 * taller than the tile, so the head rises above it as in the design. It
	 * is shown in greyscale by a CSS filter — the stored picture keeps its
	 * colour. A picture without transparency still draws; it simply covers
	 * its tile.
	 *
	 * The TILE is always there for the team: one of the mosaic's two-colour
	 * squares, drawn from the member's slug (`portraitTile`) — random to the
	 * eye, the same on every render. A stored `tile` (a name from
	 * `SHAPE_MARKERS`) fixes the shape and its hue; the ground and the turn
	 * are still drawn.
	 *
	 * The BUBBLE shows under the pointer AND on keyboard focus — a portrait
	 * with a quote is a tab stop for that reason — and is in the document
	 * either way, so a screen reader reads the quote in its place after the
	 * bio. It arrives the way a chat message does: the bubble pops out of
	 * its tail, three dots type for a moment, then the quote lands piece by
	 * piece while the photo leans in and the tile turns. All of it is CSS on
	 * the server's markup; under reduced motion the bubble simply shows.
	 * While its text edits in place, a quote with a descriptor is always
	 * drawn, empty or not, as plain text: the placeholder is the way in.
	 *
	 * `variant="board"` is the patronat's drawing: no tile, no role.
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
	const tile = $derived(board ? null : portraitTile(member.slug, member.tile));
	const tileTone = $derived(tile ? shapeMarkerParts(tile.marker).tone : null);
	const tileDrawing = $derived(
		tile ? tileShape(markerTile(shapeMarkerParts(tile.marker).shape)) : null
	);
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
					{#if tile && tileTone && tileDrawing}
						<span class="tile">
							<svg
								class={`ground-${tile.ground}`}
								viewBox={`0 0 ${TILE_UNIT} ${TILE_UNIT}`}
								aria-hidden="true"
								focusable="false"
								data-marker={tile.marker}
								data-ground={tile.ground}
							>
								{#if tileDrawing.tag === 'rect' && tileDrawing.hatched}
									<defs>
										<pattern
											id={`vit-portrait-hatch-${tileTone}`}
											width={TILE_HATCH.size}
											height={TILE_HATCH.size}
											patternUnits="userSpaceOnUse"
											patternTransform="scale(1.8)"
										>
											<path
												class={`stripes tone-${tileTone}`}
												d={TILE_HATCH.d}
												stroke-width={TILE_HATCH.strokeWidth}
											/>
										</pattern>
									</defs>
								{/if}
								<rect class="ground" width={TILE_UNIT} height={TILE_UNIT} />
								<g class="turn" style={`--tile-turn: ${tile.turn * 90}deg`}>
									{#if tileDrawing.tag === 'rect'}
										<rect
											class={tileDrawing.hatched ? 'shape' : `shape tone-${tileTone}`}
											width={tileDrawing.size}
											height={tileDrawing.size}
											fill={tileDrawing.hatched
												? `url(#vit-portrait-hatch-${tileTone})`
												: undefined}
										/>
									{:else if tileDrawing.tag === 'circle'}
										<circle
											class={`shape tone-${tileTone}`}
											cx={tileDrawing.cx}
											cy={tileDrawing.cy}
											r={tileDrawing.r}
										/>
									{:else}
										<path class={`shape tone-${tileTone}`} d={tileDrawing.d} />
									{/if}
								</g>
							</svg>
						</span>
					{/if}
					{#if member.photoUrl}
						<img class="photo" src={member.photoUrl} alt="" width="400" height="472" />
					{/if}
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
							{#if quoteEditing}
								<blockquote class="bubble" {...attrs}>{text}</blockquote>
							{:else}
								<!-- No whitespace between the pieces: the quote's own spaces are pieces. -->
								<blockquote class="bubble" {...attrs}>
									<span class="typing" aria-hidden="true"><i></i><i></i><i></i></span
									>{#each quotePieces(text) as piece, index (index)}<span
											class="piece"
											style={`--i: ${index}`}>{piece}</span
										>{/each}
								</blockquote>
							{/if}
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
		/* How far the cut-out's head rises above its tile. */
		--portrait-rise: calc(var(--portrait-size) * 0.18);
		/* The tile's fourth ground: the navy, deepened — the design's darkest square. */
		--portrait-deep: color-mix(in srgb, var(--color-navy) 55%, black);
		--portrait-ease: cubic-bezier(0.2, 1.5, 0.35, 1);
	}

	/* The one under the pointer (or the focus) draws above its neighbours:
	   its bubble crosses them. Above any layer the canvas gives. */
	.vit-team-portrait:hover,
	.vit-team-portrait:focus-within {
		z-index: 1000 !important;
	}

	article {
		position: relative;
		display: grid;
		grid-template-columns: var(--portrait-size) minmax(0, var(--vit-portrait-text-width));
		/* The design's 14px between the tile and the column of text. */
		gap: 0.875rem;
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
		overflow: hidden;
	}

	.tile svg {
		display: block;
		width: 100%;
		height: 100%;
	}

	.ground-cream .ground {
		fill: var(--color-cream);
	}

	.ground-navy .ground {
		fill: var(--color-navy);
	}

	.ground-magenta .ground {
		fill: var(--color-wine);
	}

	.ground-deep .ground {
		fill: var(--portrait-deep);
	}

	.shape.tone-navy {
		fill: var(--color-navy);
	}

	/* The design's tiles wear the mosaic's deep magenta, not the mark's pink. */
	.shape.tone-magenta {
		fill: var(--color-wine);
	}

	.shape.tone-cream {
		fill: var(--color-cream);
	}

	.stripes {
		fill: none;
	}

	.stripes.tone-navy {
		stroke: var(--color-navy);
	}

	.stripes.tone-magenta {
		stroke: var(--color-wine);
	}

	.stripes.tone-cream {
		stroke: var(--color-cream);
	}

	.turn {
		transform-box: view-box;
		transform-origin: center;
		transform: rotate(var(--tile-turn, 0deg));
		transition: transform 0.7s var(--portrait-ease);
	}

	/* The cut-out: whole, standing on the tile's bottom edge, its head above
	   the tile. No background of its own — the tile shows through. */
	.photo {
		position: absolute;
		left: 0;
		bottom: 0;
		display: block;
		width: 100%;
		height: calc(100% + var(--portrait-rise));
		object-fit: contain;
		object-position: bottom center;
		filter: grayscale(1);
		transform-origin: bottom center;
		transition: transform 0.5s var(--portrait-ease);
	}

	/* The text starts level with the tile's top edge, as drawn; every line
	   of it is the design's small body size — the name Bold, the role
	   Light, the bio Thin — on the face's own line height. */
	.text {
		display: flex;
		flex-direction: column;
		color: var(--color-navy);
		font-size: var(--vit-type-caption);
		line-height: 1.2;
	}

	h3 {
		margin: 0;
		font-size: inherit;
		font-weight: var(--vit-weight-bold);
		line-height: inherit;
	}

	.role {
		margin: 0;
		font-weight: var(--vit-weight-light);
	}

	.bio {
		margin: 0.625rem 0 0;
		font-weight: var(--vit-weight-thin);
	}

	/* The board has no role between the name and the bio: they run on. */
	.board .bio {
		margin-top: 0;
	}

	/* The speech bubble: an outlined box above the head with a pointed tail
	   down to it. In the document always; shown by hover, focus, or while
	   its text is being edited. It grows out of the tail's tip. */
	.bubble {
		--tail-x: calc(var(--portrait-size) / 2);
		--tail-width: 0.9rem;
		--tail-height: 1.1rem;
		position: absolute;
		bottom: calc(100% + var(--portrait-rise) + var(--tail-height));
		left: 0;
		z-index: 2;
		width: max-content;
		max-width: var(--vit-portrait-text-width);
		margin: 0;
		padding: var(--space-1) var(--space-2);
		border: 1.5px solid var(--color-navy);
		background: var(--color-surface);
		font-size: var(--text-xs);
		line-height: 1.35;
		opacity: 0;
		visibility: hidden;
		transform: translateY(0.4rem) scale(0.85);
		transform-origin: var(--tail-x) calc(100% + var(--tail-height));
		transition:
			opacity 0.18s ease,
			transform 0.18s ease,
			visibility 0s 0.18s;
	}

	/* The tail: a navy point with the bubble's ground laid over it, a line's
	   width smaller — an outline that joins the box's own. */
	.bubble::before,
	.bubble::after {
		content: '';
		position: absolute;
		top: 100%;
		left: var(--tail-x);
		width: var(--tail-width);
		height: var(--tail-height);
		background: var(--color-navy);
		clip-path: polygon(0 0, 100% 0, 50% 100%);
		transform: translateX(-50%);
	}

	.bubble::after {
		top: calc(100% - 2px);
		width: calc(var(--tail-width) - 4px);
		height: calc(var(--tail-height) - 3px);
		background: var(--color-surface);
	}

	/* The three dots of someone typing, over where the quote will land. */
	.typing {
		position: absolute;
		top: 50%;
		left: var(--space-2);
		display: flex;
		gap: 0.25rem;
		opacity: 0;
		transform: translateY(-50%);
		pointer-events: none;
	}

	.typing i {
		width: 0.35rem;
		height: 0.35rem;
		border-radius: 50%;
		background: var(--color-navy);
	}

	article:hover .bubble,
	article:focus .bubble,
	article:focus-within .bubble,
	.quote-open .bubble {
		opacity: 1;
		visibility: visible;
		transform: none;
		transition: none;
	}

	@media (prefers-reduced-motion: no-preference) {
		article:hover .bubble,
		article:focus .bubble,
		article:focus-within .bubble {
			animation:
				bubble-pop 0.55s var(--portrait-ease) both,
				bubble-float 3.2s ease-in-out 0.55s infinite;
		}

		article:hover .typing,
		article:focus .typing,
		article:focus-within .typing {
			animation: typing-show 0.95s ease both;
		}

		article:hover .typing i,
		article:focus .typing i,
		article:focus-within .typing i {
			animation: typing-dot 0.5s ease-in-out 2 both;
		}

		.typing i:nth-child(2) {
			animation-delay: 0.12s !important;
		}

		.typing i:nth-child(3) {
			animation-delay: 0.24s !important;
		}

		/* The quote lands piece by piece once the dots are done; a long one
		   stops staggering after forty pieces rather than keep a reader waiting. */
		article:hover .piece,
		article:focus .piece,
		article:focus-within .piece {
			animation: piece-in 0.32s ease both;
			animation-delay: calc(0.9s + min(var(--i), 40) * 38ms);
		}

		article:hover .photo,
		article:focus .photo,
		article:focus-within .photo {
			transform: translateY(-2.5%) scale(1.04) rotate(-1.5deg);
		}

		article:hover .turn,
		article:focus .turn,
		article:focus-within .turn {
			transform: rotate(calc(var(--tile-turn, 0deg) + 90deg));
		}
	}

	@keyframes bubble-pop {
		0% {
			opacity: 0;
			transform: translateY(0.6rem) scale(0.15) rotate(-10deg);
		}

		55% {
			opacity: 1;
			transform: translateY(-0.15rem) scale(1.06) rotate(2deg);
		}

		78% {
			transform: scale(0.98) rotate(-1deg);
		}

		100% {
			opacity: 1;
			transform: none;
		}
	}

	@keyframes bubble-float {
		0%,
		100% {
			transform: none;
		}

		50% {
			transform: translateY(-0.2rem);
		}
	}

	@keyframes typing-show {
		0%,
		25% {
			opacity: 0;
		}

		40%,
		82% {
			opacity: 1;
		}

		100% {
			opacity: 0;
		}
	}

	@keyframes typing-dot {
		0%,
		100% {
			transform: none;
		}

		50% {
			transform: translateY(-0.3rem);
		}
	}

	@keyframes piece-in {
		from {
			opacity: 0;
			filter: blur(3px);
		}

		to {
			opacity: 1;
			filter: none;
		}
	}
</style>
