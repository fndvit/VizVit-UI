import { describe, expect, it } from 'vitest';
import {
	HANDOVER_GONE,
	RAIL_GLIDE_MS,
	RAIL_REST,
	RAIL_TRAVEL,
	ease,
	exitPose,
	glide,
	railLabel,
	railProgress,
	bend,
	drawnIn,
	ribbonPoses,
	roadPoint,
	tilePresence,
	type RibbonGeometry
} from './section-rail.js';

const STEPS = Array.from({ length: 101 }, (_, index) => index / 100);
const LAGS = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];

describe('railProgress', () => {
	const pin = 100;

	it('is 0 until the heading nears the pin line and 1 once it is well past it', () => {
		expect(railProgress(pin + RAIL_TRAVEL.before + 300, pin)).toBe(0);
		expect(railProgress(pin + RAIL_TRAVEL.before, pin)).toBe(0);
		expect(railProgress(pin - RAIL_TRAVEL.after, pin)).toBe(1);
		expect(railProgress(pin - 900, pin)).toBe(1);
	});

	it('grows as the heading rises, and undoes itself on the way back', () => {
		const tops = [320, 260, 200, 140, 90, 40];
		const forward = tops.map((top) => railProgress(top, pin));
		expect([...forward].sort((a, b) => a - b)).toEqual(forward);
		expect(tops.toReversed().map((top) => railProgress(top, pin))).toEqual(forward.toReversed());
	});
});

describe('ease', () => {
	it('rests exactly at both ends and never runs backwards', () => {
		expect(ease(0)).toBe(0);
		expect(ease(1)).toBe(1);
		expect(ease(-3)).toBe(0);
		expect(ease(3)).toBe(1);
		const values = STEPS.map(ease);
		expect([...values].sort((a, b) => a - b)).toEqual(values);
	});
});

describe('glide', () => {
	it('closes on the asked progress without ever passing it, at any frame rate', () => {
		for (const frame of [4, 8, 16.7, 33, 64]) {
			let drawn = 0;
			let previous = 0;
			for (let elapsed = 0; elapsed < 4000; elapsed += frame) {
				drawn = glide(drawn, 1, frame);
				expect(drawn).toBeGreaterThanOrEqual(previous);
				expect(drawn).toBeLessThanOrEqual(1);
				previous = drawn;
			}
			expect(drawn).toBe(1);
		}
	});

	it('comes to rest EXACTLY on the asked state, in either direction', () => {
		for (const [from, to] of [
			[0, 0.37],
			[1, 0.37],
			[0.2, 0],
			[0.8, 1]
		]) {
			let drawn = from;
			for (let frame = 0; frame < 400; frame++) drawn = glide(drawn, to, 16);
			expect(drawn).toBe(to);
		}
	});

	it('does not move when it is already there, and a frame of no time moves nothing', () => {
		expect(glide(0.5, 0.5, 16)).toBe(0.5);
		expect(glide(0.2, 0.9, 0)).toBe(0.2);
		expect(glide(0.5, 0.5 + RAIL_REST / 2, 16)).toBe(0.5 + RAIL_REST / 2);
	});

	it('is frame-rate independent: one frame of 32ms is two of 16ms', () => {
		expect(glide(0, 1, 32)).toBeCloseTo(glide(glide(0, 1, 16), 1, 16), 10);
		expect(glide(0, 1, RAIL_GLIDE_MS)).toBeCloseTo(1 - 1 / Math.E, 10);
	});
});

describe('roadPoint', () => {
	const corner = { x: 100, y: 300 };
	const radius = 60;
	const arc = (Math.PI / 2) * radius;

	it('is the heading’s line from the corner on: level, at the line’s height, whatever the radius', () => {
		expect(roadPoint(0, radius, corner)).toEqual({ x: 100, y: 300, angle: 0 });
		expect(roadPoint(400, radius, corner)).toEqual({ x: 500, y: 300, angle: 0 });
		expect(roadPoint(0, 5, corner)).toEqual({ x: 100, y: 300, angle: 0 });
	});

	it('is the rail below the bend: upright, a radius out in the margin, lower the further back', () => {
		const start = roadPoint(-arc, radius, corner);
		expect(start.x).toBeCloseTo(40, 10);
		expect(start.y).toBeCloseTo(360, 10);
		expect(start.angle).toBe(-90);
		const lower = roadPoint(-arc - 50, radius, corner);
		expect(lower.x).toBe(40);
		expect(lower.y).toBeCloseTo(410, 10);
		expect(lower.angle).toBe(-90);
	});

	it('has no break and no kink: a small step along it is a small step on the page', () => {
		let before = roadPoint(-200, radius, corner);
		for (let u = -199; u <= 300; u += 1) {
			const here = roadPoint(u, radius, corner);
			expect(Math.hypot(here.x - before.x, here.y - before.y)).toBeLessThanOrEqual(1.0001);
			expect(Math.abs(here.angle - before.angle)).toBeLessThan(2);
			expect(here.angle).toBeGreaterThanOrEqual(before.angle);
			before = here;
		}
	});

	it('with no radius it is a plain corner', () => {
		expect(roadPoint(40, 0, corner)).toEqual({ x: 140, y: 300, angle: 0 });
		expect(roadPoint(-40, 0, corner)).toEqual({ x: 100, y: 340, angle: -90 });
	});
});

describe('bend and drawnIn', () => {
	it('the corner is sharp while nothing rounds it, opens, and stays open', () => {
		expect(bend(0)).toBe(0);
		expect(bend(0.25)).toBe(1);
		expect(bend(1)).toBe(1);
		const values = STEPS.map(bend);
		expect([...values].sort((a, b) => a - b)).toEqual(values);
	});

	it('the road is drawn in to the rail only as the last letters go', () => {
		expect(drawnIn(0)).toBe(0);
		expect(drawnIn(0.6)).toBe(0);
		expect(drawnIn(1)).toBe(1);
		const values = STEPS.map(drawnIn);
		expect([...values].sort((a, b) => a - b)).toEqual(values);
	});
});

describe('ribbonPoses', () => {
	const light = [26, 20, 14, 10, 20, 22, 12, 12, 22, 20, 22, 14, 22, 14, 12, 22, 20, 18];
	const bold = light.map((advance) => advance * 1.08);
	const PIN = 132;
	const HEIGHT = 41;
	const geometry: RibbonGeometry = {
		heading: { x: 136, foot: 384 + HEIGHT },
		rail: { x: 136, top: PIN },
		height: HEIGHT,
		light,
		bold,
		railScale: 14 / 36,
		radius: 58,
		floor: Infinity
	};
	/** Where the letters' feet stand on the rail. */
	const upright = 136 + HEIGHT * (14 / 36);
	/** The heading's line rises as the page scrolls; the travel is tied to it. */
	const during = (p: number): RibbonGeometry => ({
		...geometry,
		heading: {
			x: 136,
			foot: PIN + RAIL_TRAVEL.before - p * (RAIL_TRAVEL.before + RAIL_TRAVEL.after) + HEIGHT
		}
	});
	const offsets = (advances: readonly number[]): number[] =>
		advances.map((_, at) => advances.slice(0, at).reduce((sum, advance) => sum + advance, 0));

	it('starts as the heading, letter for letter: level, at its size, in its weight', () => {
		const poses = ribbonPoses(geometry, 0);
		const lefts = offsets(light);
		poses.forEach((pose, at) => {
			expect(pose).toEqual({ x: 136 + lefts[at], y: 384 + HEIGHT, angle: 0, scale: 1, bold: 0 });
		});
	});

	it('ends as the label: upright, small and bold, its left edge at the rail’s x and its top on the pin line', () => {
		const { length, foot } = railLabel(geometry);
		expect(foot).toBe(PIN + length);
		const lefts = offsets(bold);
		ribbonPoses(during(1), 1).forEach((pose, at) => {
			expect(pose.x).toBeCloseTo(upright, 8);
			expect(pose.y).toBeCloseTo(foot - lefts[at] * geometry.railScale, 8);
			expect(pose.angle).toBe(-90);
			expect(pose.scale).toBeCloseTo(geometry.railScale, 10);
			expect(pose.bold).toBe(1);
		});
		// Wherever the heading has scrolled to by then.
		const gone = ribbonPoses({ ...geometry, heading: { x: 136, foot: -900 } }, 1);
		expect(gone[0].y).toBeCloseTo(foot, 8);
	});

	it("never stands lower than its section's end", () => {
		const floored = { ...during(1), floor: 150 };
		expect(railLabel(floored).foot).toBe(150);
		expect(ribbonPoses(floored, 1)[0].y).toBeCloseTo(150, 8);
	});

	it('is a ribbon: the letters keep their order along the road and never pile up', () => {
		for (const p of STEPS) {
			const poses = ribbonPoses(during(p), p);
			for (let at = 1; at < poses.length; at++) {
				const gap = Math.hypot(poses[at].x - poses[at - 1].x, poses[at].y - poses[at - 1].y);
				// At least the room the smaller drawing of the letter before needs
				// along a chord of the bend.
				expect(gap, `p ${p}, letter ${at}`).toBeGreaterThan(
					bold[at - 1] * geometry.railScale * 0.85
				);
				// Further along the road: never more upright than the one behind
				// is… no — the one AHEAD on the rail is the more turned.
				expect(poses[at].angle).toBeGreaterThanOrEqual(poses[at - 1].angle);
				expect(poses[at].scale).toBeGreaterThanOrEqual(poses[at - 1].scale - 1e-9);
			}
		}
	});

	it('bends: mid-travel the first letters are upright on the rail while the last still lie level', () => {
		const poses = ribbonPoses(during(0.5), 0.5);
		expect(poses[0].angle).toBe(-90);
		expect(poses.at(-1)!.angle).toBe(0);
		const turning = poses.filter((pose) => pose.angle > -90 && pose.angle < 0);
		expect(turning.length).toBeGreaterThanOrEqual(2);
	});

	it('each letter only ever turns, shrinks and thickens — never back', () => {
		const frames = STEPS.map((p) => ribbonPoses(geometry, p));
		light.forEach((_, at) => {
			const angles = frames.map((poses) => poses[at].angle);
			const scales = frames.map((poses) => poses[at].scale);
			const bolds = frames.map((poses) => poses[at].bold);
			expect([...angles].sort((a, b) => b - a)).toEqual(angles);
			expect([...scales].sort((a, b) => b - a)).toEqual(scales);
			expect([...bolds].sort((a, b) => a - b)).toEqual(bolds);
		});
	});

	it('stays in its own room: the margin a radius out, the line, the rail — and no letter’s box ever rises above the corner’s last place', () => {
		const { length, foot } = railLabel(geometry);
		const last = foot - length - geometry.radius;
		const width = light.reduce((sum, advance) => sum + advance, 0);
		for (const p of STEPS) {
			// As the scroll has it, and with the heading long gone (a fast scroll).
			for (const now of [during(p), { ...geometry, heading: { x: 136, foot: -400 } }]) {
				for (const pose of ribbonPoses(now, p)) {
					expect(pose.x).toBeGreaterThanOrEqual(136 - geometry.radius - 1e-9);
					expect(pose.x).toBeLessThanOrEqual(upright + geometry.radius + width);
					// The feet never above the corner's last place…
					expect(pose.y).toBeGreaterThanOrEqual(last - 1e-9);
					// …and a letter still lying level has its whole box below it.
					if (pose.angle === 0 && pose.scale === 1) {
						expect(pose.y - HEIGHT).toBeGreaterThanOrEqual(last - 1e-9);
					}
				}
			}
		}
	});

	it('a nudge of progress is a nudge of every letter: nothing jumps', () => {
		let before = ribbonPoses(during(0), 0);
		for (let step = 1; step <= 400; step++) {
			const p = step / 400;
			const now = ribbonPoses(during(p), p);
			now.forEach((pose, at) => {
				expect(Math.hypot(pose.x - before[at].x, pose.y - before[at].y)).toBeLessThan(8);
				expect(Math.abs(pose.angle - before[at].angle)).toBeLessThan(6);
			});
			before = now;
		}
	});
});

describe('exitPose — the hand-over', () => {
	it('a label nobody is replacing stands whole and still', () => {
		for (const lag of LAGS) expect(exitPose(0, lag)).toEqual({ slide: 0, opacity: 1 });
	});

	it('is wholly gone by HANDOVER_GONE, and stays gone', () => {
		for (const lag of LAGS) {
			for (const handover of [HANDOVER_GONE, 0.6, 0.8, 1]) {
				expect(exitPose(handover, lag).opacity).toBe(0);
			}
		}
	});

	it('only ever fades and slides further as the next title comes', () => {
		for (const lag of LAGS) {
			const poses = STEPS.map((step) => exitPose(step, lag));
			const opacities = poses.map((pose) => pose.opacity);
			const slides = poses.map((pose) => pose.slide);
			expect([...opacities].sort((a, b) => b - a)).toEqual(opacities);
			expect([...slides].sort((a, b) => a - b)).toEqual(slides);
		}
	});

	it('the old label is gone while the new title has barely started round the corner', () => {
		for (const handover of STEPS) {
			const leaving = Math.max(...LAGS.map((lag) => exitPose(handover, lag).opacity));
			if (leaving > 0.02) expect(handover).toBeLessThan(HANDOVER_GONE);
		}
		// By then the arriving title's line is still far below the pin line —
		// the room a short label hangs in.
		const line = RAIL_TRAVEL.before - HANDOVER_GONE * (RAIL_TRAVEL.before + RAIL_TRAVEL.after);
		expect(line).toBeGreaterThan(150);
	});
});

describe('tilePresence', () => {
	it('no tile before the title is on its way, all three once it has landed, in order', () => {
		for (const index of [0, 1, 2]) {
			expect(tilePresence(0, index)).toBe(0);
			expect(tilePresence(0.25, index)).toBe(0);
			expect(tilePresence(1, index)).toBe(1);
			const values = STEPS.map((step) => tilePresence(step, index));
			expect([...values].sort((a, b) => a - b)).toEqual(values);
		}
		expect(tilePresence(0.6, 0)).toBeGreaterThan(tilePresence(0.6, 1));
		expect(tilePresence(0.6, 1)).toBeGreaterThan(tilePresence(0.6, 2));
	});
});
