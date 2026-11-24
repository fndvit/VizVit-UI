/**
 * The arithmetic of a section title that TRAVELS to the rail — pure, so the
 * choreography has one tested owner and `SectionRailGroup` only measures and
 * paints.
 *
 * A title starts where its heading stands, level, in the heading's own type.
 * As the heading scrolls up to the line the rail pins at, the same words turn
 * onto their side, shrink to the rail's size and come to rest at the left
 * edge. Scrolling back undoes it: every value is a function of where the
 * heading is, never of time.
 */

/**
 * How far before the pin line (px) a heading starts to turn, and how far past
 * it the turn is done. Most of the travel happens BEFORE the line: a title
 * turning about its corner sweeps the room above it, and past the line that
 * room is the site's header.
 */
export const RAIL_TRAVEL = { before: 200, after: 40 } as const;

export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

export const lerp = (from: number, to: number, t: number): number => from + (to - from) * t;

/** Ease in and out — the travel leaves and lands gently. */
export const ease = (t: number): number => {
	const x = clamp01(t);
	return x * x * (3 - 2 * x);
};

/** `t` re-mapped so it runs 0→1 across [from, to] and holds outside. */
export const span = (t: number, from: number, to: number): number =>
	clamp01((t - from) / (to - from));

/**
 * How far along its travel a title is: 0 while its heading is still below
 * the pin line by more than `RAIL_TRAVEL.before`, 1 once it has passed the
 * line by `RAIL_TRAVEL.after`.
 */
export function railProgress(headingTop: number, pinTop: number): number {
	const start = pinTop + RAIL_TRAVEL.before;
	return clamp01((start - headingTop) / (RAIL_TRAVEL.before + RAIL_TRAVEL.after));
}

/**
 * The rail's words while one section hands over to the next: the next
 * title's letters replace this one's from the reading start, so the label
 * BECOMES the other rather than being covered by it. `t` 0 is `from`, 1 is
 * `to`; in between, a prefix of `to` followed by what is left of `from`.
 */
export function morphText(from: string, to: string, t: number): string {
	const a = Array.from(from);
	const b = Array.from(to);
	const length = Math.max(a.length, b.length);
	const turned = Math.round(clamp01(t) * length);
	if (turned <= 0) return from;
	if (turned >= length) return to;
	return [...b.slice(0, turned), ...a.slice(turned)].join('');
}

/** What a traveller wears at one moment. Lengths in px, the angle in degrees. */
export interface RailPose {
	x: number;
	y: number;
	angle: number;
	scale: number;
	weight: number;
	opacity: number;
}

export interface RailGeometry {
	/** The heading's top-left, in the viewport. */
	heading: { x: number; y: number };
	/** Where the rail pins: its left edge and the line its label hangs from. */
	rail: { x: number; top: number };
	/** The title's width as the heading sets it, and the scale that makes it the rail's size. */
	width: number;
	railScale: number;
	weights: { heading: number; rail: number };
	/** The lowest the label's foot may stand — the section's own end; `Infinity` for none. */
	floor: number;
}

/**
 * The pose at progress `p`. The traveller's origin is its top-left corner
 * and it turns anticlockwise about it, so on the rail the words read upward
 * and the origin is the label's FOOT: `rail.top` plus the label's length.
 */
export function railPose(geometry: RailGeometry, p: number): RailPose {
	const t = ease(p);
	const scale = lerp(1, geometry.railScale, t);
	const foot = Math.min(geometry.rail.top + geometry.width * geometry.railScale, geometry.floor);
	return {
		x: lerp(geometry.heading.x, geometry.rail.x, t),
		y: lerp(geometry.heading.y, foot, t),
		angle: lerp(0, -90, t),
		scale,
		weight: Math.round(lerp(geometry.weights.heading, geometry.weights.rail, t)),
		opacity: 1
	};
}
