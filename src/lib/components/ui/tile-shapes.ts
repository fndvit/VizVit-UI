/**
 * The brand's tiles, as geometry: what `TileMosaic` scatters over a grid and
 * what `ShapeMarker` draws ONE of, as an icon beside a title or a node on a
 * rail. One owner for the shapes — the mosaic spelled them inline, and a
 * marker drawn from a second spelling would be a second brand.
 *
 * And the MARKER vocabulary: the names a host stores in a column (a page
 * item's `marker`, a timeline area's), so its zod enum and its CHECK
 * constraint derive from `SHAPE_MARKERS` the way `projects.kind` derives from
 * `PROJECT_KINDS`. That is why this is a zero-import leaf and not a
 * component's `<script module>`: `./contract` re-exports it, and that door
 * may reach no Svelte file.
 */

/** The cell size in viewBox units — every shape below is drawn in it. */
export const TILE_UNIT = 100;

/** Every tile the mosaic can draw. */
export const TILE_KINDS = ['square', 'quarter', 'half', 'triangle', 'disc', 'hatched'] as const;
export type TileKind = (typeof TILE_KINDS)[number];

/**
 * One tile as the SVG element that draws it, its corner at (x, y). A union of
 * the three elements rather than one path for all: the mosaic's markup — and
 * the tests that read `x`, `cy` and `d` off it — is a rect, a circle or a
 * path, and stays so.
 */
export type TileShape =
	| { tag: 'rect'; x: number; y: number; size: number; hatched: boolean }
	| { tag: 'circle'; cx: number; cy: number; r: number }
	| { tag: 'path'; d: string };

const U = TILE_UNIT;

export function tileShape(kind: TileKind, x = 0, y = 0): TileShape {
	switch (kind) {
		case 'square':
			return { tag: 'rect', x, y, size: U, hatched: false };
		case 'hatched':
			return { tag: 'rect', x, y, size: U, hatched: true };
		case 'disc':
			return { tag: 'circle', cx: x + U / 2, cy: y + U / 2, r: U / 2 };
		case 'quarter':
			return { tag: 'path', d: `M${x} ${y} h${U} A${U} ${U} 0 0 1 ${x} ${y + U} Z` };
		case 'half':
			return {
				tag: 'path',
				d: `M${x} ${y + U / 2} A${U / 2} ${U / 2} 0 0 1 ${x + U} ${y + U / 2} Z`
			};
		case 'triangle':
			return { tag: 'path', d: `M${x} ${y} h${U} v${U} Z` };
	}
}

/** The `transform` of a tile turned `turn` quarter turns about its own centre; `''` for none. */
export function tileTurn(turn: number, x = 0, y = 0): string {
	return turn === 0 ? '' : `rotate(${turn * 90} ${x + U / 2} ${y + U / 2})`;
}

/** The hatching: a `<pattern>` of this size holding this path, stroked this wide. */
export const TILE_HATCH = {
	size: 12,
	d: 'M-3 3 L3 -3 M0 12 L12 0 M9 15 L15 9',
	strokeWidth: 3
} as const;

/** The shapes a marker can be — the tiles that read as an icon at a title's size. */
export const MARKER_SHAPES = ['square', 'quarter', 'disc', 'hatch', 'triangle'] as const;
export type MarkerShape = (typeof MARKER_SHAPES)[number];

/** The hues a marker can wear. */
export const MARKER_TONES = ['navy', 'magenta', 'cream'] as const;
export type MarkerTone = (typeof MARKER_TONES)[number];

export type ShapeMarkerName = `${MarkerShape}-${MarkerTone}`;

/**
 * Every marker, by the name a row stores: `<shape>-<tone>`, shapes in
 * `MARKER_SHAPES` order and tones in `MARKER_TONES` order within each. A
 * tuple of whole names rather than two columns, so a host stores one value
 * and offers one select.
 */
export const SHAPE_MARKERS: readonly ShapeMarkerName[] = MARKER_SHAPES.flatMap((shape) =>
	MARKER_TONES.map((tone): ShapeMarkerName => `${shape}-${tone}`)
);

export function isShapeMarker(value: unknown): value is ShapeMarkerName {
	return typeof value === 'string' && (SHAPE_MARKERS as readonly string[]).includes(value);
}

/** A marker's two halves. The name is the stored fact; the halves are how it is drawn. */
export function shapeMarkerParts(marker: ShapeMarkerName): {
	shape: MarkerShape;
	tone: MarkerTone;
} {
	const [shape, tone] = marker.split('-') as [MarkerShape, MarkerTone];
	return { shape, tone };
}

/** The tile a marker shape is drawn as — only the hatching goes by another name. */
export function markerTile(shape: MarkerShape): TileKind {
	return shape === 'hatch' ? 'hatched' : shape;
}
