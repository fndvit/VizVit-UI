/**
 * The arithmetic of a section title that TRAVELS to the rail — pure, so the
 * choreography has one tested owner and `SectionRailGroup` only measures and
 * paints.
 *
 * A title starts where its heading stands, level, in the heading's own type.
 * As the heading scrolls up to the line the rail pins at, the same words
 * pour round a corner and down the rail, and come to rest there on their
 * side, small and bold. Three things keep that from reading as a bar being
 * cranked round:
 *
 * - it GLIDES: what is drawn eases toward what the scroll asks for
 *   (`glide`), so a wheel tick is a nudge the title follows and settles
 *   after, never a jump — and it always settles exactly on the asked state;
 * - it is a RIBBON on a ROAD (`ribbonPoses`): the letters are a chain laid
 *   along one path — the heading's line, a rounded corner, the rail — and
 *   the chain is drawn back along it, first letter leading. Every letter
 *   stands ON the path and faces along it, so the title bends through the
 *   corner like a ribbon and its letters keep their order and their room;
 * - what changes, changes WHERE the letter is, not all at once: a letter
 *   shrinks and thickens as it rounds the corner, so the title is large and
 *   light on one side of the bend and small and bold on the other.
 *
 * The road is the section's own empty room — the heading's line and the
 * rail's column — and never rises above the higher of the heading's line
 * and the corner's last place.
 */

/**
 * How far before the pin line (px) a heading starts its travel, and how far
 * past it the travel is done.
 */
export const RAIL_TRAVEL = { before: 260, after: 40 } as const;

export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

export const lerp = (from: number, to: number, t: number): number => from + (to - from) * t;

/** Ease in and out with no kink at either end (smootherstep). */
export const ease = (t: number): number => {
	const x = clamp01(t);
	return x * x * x * (x * (x * 6 - 15) + 10);
};

/** `t` re-mapped so it runs 0→1 across [from, to] and holds outside. */
export const span = (t: number, from: number, to: number): number =>
	clamp01((t - from) / (to - from));

/**
 * How far along its travel the scroll ASKS a title to be: 0 while its
 * heading is still below the pin line by more than `RAIL_TRAVEL.before`, 1
 * once it has passed the line by `RAIL_TRAVEL.after`.
 */
export function railProgress(headingTop: number, pinTop: number): number {
	const start = pinTop + RAIL_TRAVEL.before;
	return clamp01((start - headingTop) / (RAIL_TRAVEL.before + RAIL_TRAVEL.after));
}

/** The time (ms) the drawn progress takes to close ~63% of its distance to the asked one. */
export const RAIL_GLIDE_MS = 150;

/** Closer than this, the drawn progress IS the asked one: the glide ends, exactly. */
export const RAIL_REST = 0.0015;

/**
 * One frame of inertia: `current` moved toward `target` by the share a
 * frame of `elapsed` ms closes — frame-rate independent, never overshooting,
 * and landing on `target` itself once within `RAIL_REST` of it.
 */
export function glide(current: number, target: number, elapsed: number): number {
	const next = current + (target - current) * (1 - Math.exp(-Math.max(elapsed, 0) / RAIL_GLIDE_MS));
	return Math.abs(target - next) < RAIL_REST ? target : next;
}

/** What a letter wears at one moment. Lengths in px, the angle in degrees. */
export interface GlyphPose {
	x: number;
	y: number;
	angle: number;
	scale: number;
	/** 0 the heading's weight, 1 the rail's bold — the share of the bold drawing shown. */
	bold: number;
}

/**
 * A point of the ROAD, `u` px along it, measured the way the words read and
 * from where the heading's line begins: the rail runs UP into a
 * quarter-circle of `radius` that turns right onto the heading's line.
 * `corner` is where the line begins — the bend stands wholly to its LEFT, in
 * the margin, so a letter standing in the heading is on the line, level,
 * whatever the radius. `u ≥ 0` is the line; below `−arc` it is the rail
 * (upright, a radius left of the corner); between, the bend.
 *
 * The point is a letter's BOTTOM-left corner — the foot of its box — and the
 * angle its turn about it: on the rail the words read upward. The letters
 * therefore stand on the OUTSIDE of the bend: rounding it they fan apart,
 * where letters hung inside it would crowd into one another.
 */
export function roadPoint(
	u: number,
	radius: number,
	corner: { x: number; y: number }
): { x: number; y: number; angle: number } {
	const arc = (Math.PI / 2) * radius;
	if (u >= 0) return { x: corner.x + u, y: corner.y, angle: 0 };
	if (arc <= 0 || u <= -arc) {
		return { x: corner.x - radius, y: corner.y + radius + (-arc - u), angle: -90 };
	}
	const t = (u + arc) / arc;
	const turn = (t * Math.PI) / 2;
	return {
		x: corner.x - radius * Math.cos(turn),
		y: corner.y + radius - radius * Math.sin(turn),
		angle: -90 * (1 - t)
	};
}

/** What the group measured of one title, for one frame. */
export interface RibbonGeometry {
	/** The heading's first letter: its left, and the FOOT of its line's box. */
	heading: { x: number; foot: number };
	/** Where the rail pins: the label's left edge, and the line its top hangs from. */
	rail: { x: number; top: number };
	/** The height of a letter's box at the heading's size, px. */
	height: number;
	/** Each letter's advance in the heading's own drawing, px. */
	light: readonly number[];
	/** Each letter's advance in the bold drawing, at the heading's size, px. */
	bold: readonly number[];
	/** The scale that makes the heading's type the rail's. */
	railScale: number;
	/** The bend's radius, px. */
	radius: number;
	/** The lowest the label's foot may stand — a last section's own end; `Infinity` for none. */
	floor: number;
}

/**
 * The bend OPENS as the title sets out — the corner is sharp while nothing
 * rounds it — and stays open: a bend that closed under the last letters
 * would flip them. Open, it stands a radius out in the margin, so the label
 * hangs a radius left of its place while the title pours; the whole road is
 * DRAWN IN by that radius as the last letters go, and the label comes to
 * rest at the rail's own x.
 */
const BEND_OPENS = 0.25;
const DRAWN_IN_FROM = 0.62;

/** The bend's radius at progress `p`, as a share of its full one. */
export const bend = (p: number): number => ease(span(p, 0, BEND_OPENS));

/** How far the road has been drawn in to the rail at progress `p`, as a share of the radius. */
export const drawnIn = (p: number): number => ease(span(p, DRAWN_IN_FROM, 1));

/**
 * From where in the travel the corner leaves the heading's line for its last
 * place — late, once the title has all but poured, so no letter still lying
 * on the line is carried up with it.
 */
const CORNER_SETTLES = 0.82;

/** The label's length on the rail, and where its foot stands. */
export function railLabel(geometry: RibbonGeometry): { length: number; foot: number } {
	const length = geometry.bold.reduce((sum, advance) => sum + advance, 0) * geometry.railScale;
	return { length, foot: Math.min(geometry.rail.top + length, geometry.floor) };
}

/**
 * Every letter's pose at progress `p` (the drawn one — `glide`'s).
 *
 * The letters are a chain on the road. The chain's HEAD (the first letter)
 * is drawn from where the heading starts, round the bend and down the rail
 * to the label's foot; each next letter stands one advance further along the
 * road than the one before it — the advance of its own size there, for a
 * letter shrinks from the heading's size to the rail's as it rounds the
 * bend, and its bold drawing comes in over the same stretch.
 *
 * A pose is the letter's bottom-left corner, its turn and its scale about
 * it. At 0 the chain is the heading, letter for letter; at 1 it is the label,
 * upright under the pin line, its left edge at the rail's x. The corner follows the
 * heading's line while the title pours round it, and moves to its last place
 * — a radius above the label's top — as the last letters go.
 */
export function ribbonPoses(geometry: RibbonGeometry, p: number): GlyphPose[] {
	const progress = clamp01(p);
	const drawn = ease(progress);
	const { length, foot } = railLabel(geometry);
	const radius = geometry.radius * bend(progress);
	const arc = (Math.PI / 2) * radius;
	// Where the letters' feet stand on the rail: the label's left edge plus
	// its own thickness, for upright they lean left of their feet.
	const upright = geometry.rail.x + geometry.height * geometry.railScale;
	// The corner's last place: a radius above the label's top and, the road
	// drawn in, a radius right of where the feet stand.
	const last = foot - length - geometry.radius;
	// Until then it follows the heading's line — and is never so high that
	// a letter lying on it would rise above the corner's last place.
	const line = Math.max(geometry.heading.foot, last + geometry.height);
	const open = Math.min(geometry.heading.x, upright);
	const corner = {
		x: lerp(open, upright + geometry.radius, drawnIn(progress)),
		y: lerp(line, last, ease(span(progress, CORNER_SETTLES, 1)))
	};

	let u = lerp(geometry.heading.x - open, -arc - length, drawn);
	return geometry.light.map((light, at) => {
		// How far round the bend this letter is; at rest on the rail, all the way.
		const round = progress >= 1 ? 1 : arc > 0 ? span(-u, 0, arc) : 0;
		const turned = ease(round);
		const place = roadPoint(u, radius, corner);
		u += lerp(light, geometry.bold[at] * geometry.railScale, turned);
		return {
			x: place.x,
			y: place.y,
			angle: place.angle,
			scale: lerp(1, geometry.railScale, turned),
			bold: ease(span(round, 0.3, 1))
		};
	});
}

/** How far along the next title's travel the label on the rail has wholly left. */
export const HANDOVER_GONE = 0.3;

/** The share of the hand-over the label's last-to-leave letter waits. */
const EXIT_STAGGER = 0.34;

/** `progress` as one letter of a staggered run lives it: the run's first leads, all rest together. */
const stagger = (progress: number, lag: number): number =>
	clamp01((clamp01(progress) - clamp01(lag) * EXIT_STAGGER) / (1 - EXIT_STAGGER));

/** How far up the rail, in label lengths, a leaving label slides. */
export const HANDOVER_SLIDE = 0.55;

/**
 * The label on the rail GIVING WAY to the next section's title: it slides
 * on up the rail and thins out, its last letters first, and is gone before
 * the first letter of the arriving title lands — the rail never wears two
 * labels, and never a word made of both. `handover` is the next title's own
 * progress; `lag` the letter's place in the leaving label (0 its first).
 */
export function exitPose(handover: number, lag: number): { slide: number; opacity: number } {
	// The last letter (the top of the label) leads the way out.
	const local = stagger(span(handover, 0, HANDOVER_GONE), 1 - clamp01(lag));
	return { slide: ease(local) * HANDOVER_SLIDE, opacity: 1 - ease(span(local, 0.05, 0.85)) };
}

/** The tiles beside the label come in one after another, behind the title's first letters. */
export function tilePresence(progress: number, index: number): number {
	const start = 0.3 + index * 0.09;
	return ease(span(progress, start, start + 0.5));
}
