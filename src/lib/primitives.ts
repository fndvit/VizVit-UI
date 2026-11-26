/**
 * Generic UI atoms: buttons, cards, text, media, list controls. Domain-free —
 * everything here renders whatever it is handed.
 */
export { default as ArrowLink } from './components/ui/ArrowLink.svelte';
export { default as BrandMark } from './components/ui/BrandMark.svelte';
export { default as Button } from './components/ui/Button.svelte';
export { default as CardMedia } from './components/ui/CardMedia.svelte';
export { default as CardTitle } from './components/ui/CardTitle.svelte';
export { default as CopyIntro } from './components/ui/CopyIntro.svelte';
export { default as DateText } from './components/ui/DateText.svelte';
export { default as DecorShapes } from './components/ui/DecorShapes.svelte';
export { default as FilterChips } from './components/ui/FilterChips.svelte';
export { default as GhostButton } from './components/ui/GhostButton.svelte';
export { default as Icon, type IconName } from './components/ui/Icon.svelte';
export {
	default as SocialIcon,
	SOCIAL_NETWORKS,
	socialName,
	type SocialNetwork
} from './components/ui/SocialIcon.svelte';
export { default as IconButton } from './components/ui/IconButton.svelte';
// The collage and the brand mosaic: décor and composition, no domain.
export { default as ImageCollage } from './components/ui/ImageCollage.svelte';
export { default as InlineText } from './components/ui/InlineText.svelte';
export { default as LabelledBlock } from './components/ui/LabelledBlock.svelte';
export { default as Link } from './components/ui/Link.svelte';
export { default as Logo } from './components/ui/Logo.svelte';
export { default as Modal } from './components/ui/Modal.svelte';
// A page's margin décor, from presets — `TileMosaic` clusters, no CMS data.
export { default as PageDecor } from './components/ui/PageDecor.svelte';
export {
	PAGE_DECOR_PRESETS,
	PAGE_DECOR_PRESET_NAMES,
	pageDecor
} from './components/ui/page-decor-presets.js';
export type { DecorCluster, PageDecorPreset } from './components/ui/page-decor-presets.js';
// The figure, in parts: the drawing and the callout arithmetic, the line
// body, the head's three modes, and the person that composes them.
export { default as FigureBody } from './components/ui/figure/FigureBody.svelte';
export { default as FigureHead } from './components/ui/figure/FigureHead.svelte';
export { default as PersonFigure } from './components/ui/figure/PersonFigure.svelte';
export {
	ARMS,
	LEGS,
	HEADS,
	NECK,
	SHOULDER,
	FIGURE_VIEWBOX,
	calloutPath,
	ARM_POSES,
	LEG_POSES,
	HEAD_MODES,
	HEAD_SHAPES,
	LABEL_SIDES,
	LABEL_ALIGNS,
	FIGURE_OFFSET,
	FIGURE_PERCENT,
	FIGURE_POSITION,
	FIGURE_LAYER
} from './components/ui/figure/paths.js';
export type {
	ArmsPose,
	HeadMode,
	HeadShape,
	LabelAlign,
	LabelSide,
	LegsPose
} from './components/ui/figure/paths.js';
export { default as Pagination } from './components/ui/Pagination.svelte';
export { default as RichText } from './components/ui/RichText.svelte';
// A list laid off the grid, from presets — index-driven, no stored positions.
export { default as Scatter } from './components/ui/Scatter.svelte';
export {
	SCATTER_COLUMNS,
	SCATTER_PRESETS,
	SCATTER_PRESET_NAMES,
	scatterPlace
} from './components/ui/scatter-presets.js';
export type { ScatterPlace, ScatterPreset } from './components/ui/scatter-presets.js';
export { default as SearchInput } from './components/ui/SearchInput.svelte';
export { default as SegmentedToggle } from './components/ui/SegmentedToggle.svelte';
// One mosaic tile as an icon, and the geometry it shares with `TileMosaic`.
// The marker NAMES are a stored vocabulary, so they are on `./contract` too.
export { default as ShapeMarker } from './components/ui/ShapeMarker.svelte';
export {
	MARKER_SHAPES,
	MARKER_TONES,
	SHAPE_MARKERS,
	TILE_HATCH,
	TILE_KINDS,
	TILE_UNIT,
	isShapeMarker,
	markerTile,
	shapeMarkerParts,
	tileShape,
	tileTurn
} from './components/ui/tile-shapes.js';
export type {
	MarkerShape,
	MarkerTone,
	ShapeMarkerName,
	TileKind,
	TileShape
} from './components/ui/tile-shapes.js';
export { default as ShareRow } from './components/ui/ShareRow.svelte';
export { default as StickySectionTitle } from './components/ui/StickySectionTitle.svelte';
export { default as TileMosaic } from './components/ui/TileMosaic.svelte';
export { default as VerticalLabel } from './components/ui/VerticalLabel.svelte';
