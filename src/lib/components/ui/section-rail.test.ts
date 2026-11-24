import { describe, expect, it } from 'vitest';
import {
	RAIL_TRAVEL,
	morphText,
	railPose,
	railProgress,
	type RailGeometry
} from './section-rail.js';

describe('railProgress', () => {
	const pin = 100;

	it('is 0 until the heading nears the pin line and 1 once it is well past it', () => {
		expect(railProgress(pin + RAIL_TRAVEL.before + 300, pin)).toBe(0);
		expect(railProgress(pin + RAIL_TRAVEL.before, pin)).toBe(0);
		expect(railProgress(pin - RAIL_TRAVEL.after, pin)).toBe(1);
		expect(railProgress(pin - 900, pin)).toBe(1);
	});

	it('grows as the heading rises, and undoes itself on the way back', () => {
		const tops = [140, 120, 100, 60, 20, -20];
		const forward = tops.map((top) => railProgress(top, pin));
		expect([...forward].sort((a, b) => a - b)).toEqual(forward);
		expect(tops.toReversed().map((top) => railProgress(top, pin))).toEqual(forward.toReversed());
	});
});

describe('morphText', () => {
	const from = 'Our collaborations';
	const to = 'Our passion projects';

	it('is the first title at 0 and the second at 1', () => {
		expect(morphText(from, to, 0)).toBe(from);
		expect(morphText(from, to, 1)).toBe(to);
		expect(morphText(from, to, -1)).toBe(from);
		expect(morphText(from, to, 2)).toBe(to);
	});

	it('turns letter by letter from the reading start: a prefix of the new, the rest of the old', () => {
		const half = morphText('AAAAAA', 'BBBBBB', 0.5);
		expect(half).toBe('BBBAAA');
		let turned = 0;
		for (let step = 0; step <= 20; step++) {
			const text = morphText('AAAAAAAA', 'BBBB', step / 20);
			const count = Array.from(text).filter((letter) => letter === 'B').length;
			expect(count).toBeGreaterThanOrEqual(turned);
			turned = count;
		}
	});

	it('counts letters, not code units', () => {
		expect(morphText('ànima', 'col·laboració', 1)).toBe('col·laboració');
		expect(Array.from(morphText('日本語日本語', 'ABCDEF', 0.5))).toHaveLength(6);
	});
});

describe('railPose', () => {
	const geometry: RailGeometry = {
		heading: { x: 200, y: 400 },
		rail: { x: 40, top: 100 },
		width: 300,
		railScale: 0.4,
		weights: { heading: 300, rail: 700 },
		floor: Infinity
	};

	it('starts on the heading, level and at its own size', () => {
		expect(railPose(geometry, 0)).toEqual({
			x: 200,
			y: 400,
			angle: 0,
			scale: 1,
			weight: 300,
			opacity: 1
		});
	});

	it('ends on the rail: on its side, at the rail size, its foot a label-length under the pin line', () => {
		const pose = railPose(geometry, 1);
		expect(pose.x).toBe(40);
		expect(pose.y).toBe(100 + 300 * 0.4);
		expect(pose.angle).toBe(-90);
		expect(pose.scale).toBeCloseTo(0.4);
		expect(pose.weight).toBe(700);
	});

	it("never stands lower than its section's end", () => {
		expect(railPose({ ...geometry, floor: 150 }, 1).y).toBe(150);
	});
});
