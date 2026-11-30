<script lang="ts">
	import {
		TILE_HATCH,
		TILE_UNIT,
		markerTile,
		shapeMarkerParts,
		tileShape,
		tileTurn,
		type ShapeMarkerName
	} from './tile-shapes.js';

	/**
	 * ONE tile of the brand's mosaic as an icon: the square beside a mission
	 * point, the quarter circle beside an area, the node on a timeline's
	 * rail. Drawn from the same geometry `TileMosaic` scatters
	 * (`tile-shapes`), so a marker is a piece of that picture and not a
	 * second drawing of it.
	 *
	 * Décor: the title beside it carries the meaning, so it is `aria-hidden`
	 * and has no name. Its size is `--vit-marker-size`, set on it or on any
	 * ancestor — a list sets it once for its items.
	 */
	interface Props {
		/** Which tile, in which hue — a name from `SHAPE_MARKERS`, the value a row stores. */
		marker: ShapeMarkerName;
		/** Quarter turns, for the shapes that have an orientation (a quarter, a triangle, the hatching). */
		turn?: 0 | 1 | 2 | 3;
	}

	let { marker, turn = 0 }: Props = $props();

	const parts = $derived(shapeMarkerParts(marker));
	const shape = $derived(tileShape(markerTile(parts.shape)));

	// The pattern's id is the TONE's, not the instance's: two hatched markers
	// of one tone define the same pattern twice, which resolves to the first
	// and draws the same — `TileMosaic`'s rule, and for its reason (a
	// per-instance id would make two renders of one page differ).
	const hatchId = $derived(`vit-marker-hatch-${parts.tone}`);
</script>

<svg
	class={`marker ${parts.tone}`}
	viewBox={`0 0 ${TILE_UNIT} ${TILE_UNIT}`}
	aria-hidden="true"
	focusable="false"
	data-marker={marker}
>
	{#if shape.tag === 'rect' && shape.hatched}
		<defs>
			<pattern
				id={hatchId}
				width={TILE_HATCH.size}
				height={TILE_HATCH.size}
				patternUnits="userSpaceOnUse"
			>
				<path class="stripes" d={TILE_HATCH.d} stroke-width={TILE_HATCH.strokeWidth} />
			</pattern>
		</defs>
	{/if}
	<g transform={tileTurn(turn) || undefined}>
		{#if shape.tag === 'rect'}
			<rect
				class="shape"
				x={shape.x}
				y={shape.y}
				width={shape.size}
				height={shape.size}
				fill={shape.hatched ? `url(#${hatchId})` : undefined}
			/>
		{:else if shape.tag === 'circle'}
			<circle class="shape" cx={shape.cx} cy={shape.cy} r={shape.r} />
		{:else}
			<path class="shape" d={shape.d} />
		{/if}
	</g>
</svg>

<style>
	.marker {
		display: inline-block;
		flex: none;
		width: var(--vit-marker-size);
		height: var(--vit-marker-size);
		vertical-align: middle;
	}

	.navy {
		--marker-hue: var(--color-navy);
	}

	/* The design's markers wear the mosaic's deep magenta, not the mark's pink. */
	.magenta {
		--marker-hue: var(--color-wine);
	}

	.cream {
		--marker-hue: var(--color-cream);
	}

	.shape {
		fill: var(--marker-hue);
	}

	.stripes {
		stroke: var(--marker-hue);
	}
</style>
