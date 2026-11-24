import {
	HANDOVER_GONE,
	clamp01,
	exitPose,
	glide,
	railLabel,
	railProgress,
	ribbonPoses,
	tilePresence,
	type RibbonGeometry
} from './section-rail.js';

/**
 * The sections of one page whose titles travel to the rail, painted
 * together — because what one label shows depends on its neighbour: when the
 * next section's title sets out, this section's label slides on up the rail
 * and thins out, and is gone before the arriving title lands, so the rail
 * never wears two labels.
 *
 * It only measures and paints; the arithmetic is `./section-rail.ts`. What
 * the SCROLL asks for is a function of where the headings are — no timers —
 * and what is DRAWN glides toward it frame by frame (`glide`), so the title
 * follows the wheel with a little inertia and settles exactly where the
 * scroll left it. The frame loop runs only while something is still on its
 * way; at rest nothing is scheduled. Scrolling back plays the same travel in
 * reverse, and a resize, a late font or an edited heading simply paints the
 * next frame right.
 *
 * The TRAVELLER is a second drawing of the heading (`aria-hidden`, fixed to
 * the viewport), letter by letter: each letter is placed by its own
 * transform, on one road and one advance behind the letter before it, so the
 * title rounds its corner as a ribbon. Two drawings of each letter are stacked — the
 * heading's weight and the rail's bold — and cross-fade, so the weight
 * changes without a single layout. While the traveller is out, the heading's
 * own ink is hidden but the heading stays the section's one name for
 * assistive technology.
 *
 * Beside the label stands a short column of mosaic tiles, flush with the
 * window's left edge: the group's, not a section's — it comes in behind the
 * first title's first letters, stays while labels change hands, and leaves
 * with the last section's end.
 */
export interface RailMember {
	/** The section's box: its end is where a last label stops. */
	root: HTMLElement;
	/** The host's heading element, once rendered. */
	heading: () => HTMLElement | null;
	/** A sticky, empty element on the rail: its `left` and its sticky `top` are where the label pins. */
	probe: HTMLElement;
	/** The second drawing's box; the group fills it with the letters. */
	traveller: HTMLElement;
	/** The column of tiles beside the label; the group shows one member's. */
	tiles: HTMLElement;
	/** The title's words. */
	text: () => string;
	/** No travel at all (an editing host): the heading stays put. */
	still: () => boolean;
}

/** The heading properties the traveller copies, so at rest it is the heading's twin. */
const COPIED = [
	'fontFamily',
	'fontSize',
	'fontStyle',
	'letterSpacing',
	'lineHeight',
	'color'
] as const;

/** The weight a title wears on the rail. */
const RAIL_WEIGHT = '700';

/** The room kept between the tiles and the bend the title rounds, and the least a tile may measure. */
const TILE_GAP = 6;
const TILE_MIN = 32;

/** The bend's radius, from the heading's type size: wide enough for its letters to round it apart. */
const bendRadius = (size: number): number => Math.min(Math.max(size * 1.2, 36), 52);

/** The clear room (px) an arriving title's line keeps under the label it is replacing. */
const HANDOVER_ROOM = 90;

/** The longest a frame may count for: a tab coming back does not leap. */
const FRAME_MAX = 64;

/** The letters of one traveller, as built for one text in one face. */
interface Ribbon {
	key: string;
	glyphs: string[];
	light: HTMLElement[];
	bold: HTMLElement[];
	/** Each letter's natural left inside its row, per drawing, and its advance. */
	lightLeft: number[];
	boldLeft: number[];
	lightAdvance: number[];
	boldAdvance: number[];
	/** The height of a letter's box. */
	height: number;
	/** How far below a letter box's top its text's own box begins. */
	inset: number;
}

export class SectionRailGroup {
	#members: RailMember[] = [];
	#frame = 0;
	#last = 0;
	#listening = false;
	#reduced: MediaQueryList | null = null;
	#drawn = new WeakMap<RailMember, number>();
	#ribbons = new WeakMap<RailMember, Ribbon>();
	#stale = false;
	readonly #schedule = (): void => this.update();
	readonly #remeasure = (): void => {
		this.#stale = true;
		this.update();
	};

	add(member: RailMember): () => void {
		this.#members.push(member);
		this.#listen();
		this.update();
		return () => {
			this.#members = this.#members.filter((one) => one !== member);
			this.#rest(member);
			this.#hideTiles(member);
			if (this.#members.length === 0) this.#unlisten();
		};
	}

	/** Ask for a repaint on the next frame. */
	update(): void {
		if (typeof requestAnimationFrame === 'undefined' || this.#frame !== 0) return;
		this.#frame = requestAnimationFrame((now) => {
			this.#frame = 0;
			const elapsed = this.#last === 0 ? 0 : Math.min(now - this.#last, FRAME_MAX);
			this.#last = now;
			// Still on its way: another frame. At rest: none, and the next
			// scroll starts a fresh clock.
			if (this.#paint(elapsed)) this.update();
			else this.#last = 0;
		});
	}

	#listen(): void {
		if (this.#listening || typeof window === 'undefined') return;
		this.#listening = true;
		this.#reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
		window.addEventListener('scroll', this.#schedule, { passive: true });
		window.addEventListener('resize', this.#remeasure, { passive: true });
		void document.fonts?.ready.then(this.#remeasure);
	}

	#unlisten(): void {
		if (!this.#listening) return;
		this.#listening = false;
		window.removeEventListener('scroll', this.#schedule);
		window.removeEventListener('resize', this.#remeasure);
		if (this.#frame !== 0) cancelAnimationFrame(this.#frame);
		this.#frame = 0;
		this.#last = 0;
	}

	/** Put a member back as the server rendered it: the heading shown, the traveller away. */
	#rest(member: RailMember): void {
		const paint = member.traveller.style;
		if (paint.visibility !== 'hidden') {
			paint.opacity = '0';
			paint.visibility = 'hidden';
			member.traveller.classList.remove('moving');
		}
		const heading = member.heading();
		if (heading && heading.style.opacity !== '') heading.style.opacity = '';
	}

	#hideTiles(member: RailMember): void {
		if (member.tiles.style.visibility !== 'hidden') member.tiles.style.visibility = 'hidden';
	}

	/**
	 * The letters of a member's title, built once per text and face: two rows
	 * (the heading's weight, the rail's bold), one box per letter in each.
	 */
	#ribbon(member: RailMember, style: CSSStyleDeclaration): Ribbon {
		const text = member.text();
		const key = [text, ...COPIED.map((property) => style[property]), style.fontWeight].join('|');
		const known = this.#ribbons.get(member);
		if (known && known.key === key && !this.#stale) return known;

		const paint = member.traveller.style;
		for (const property of COPIED) paint[property] = style[property];
		const glyphs = Array.from(text);
		const row = (weight: string, name: string): { box: HTMLElement; letters: HTMLElement[] } => {
			const box = document.createElement('span');
			box.className = `row ${name}`;
			box.style.fontWeight = weight;
			const letters = glyphs.map((glyph) => {
				const letter = document.createElement('span');
				letter.className = 'glyph';
				letter.textContent = glyph;
				return letter;
			});
			box.append(...letters);
			return { box, letters };
		};
		const light = row(style.fontWeight, 'light');
		const bold = row(RAIL_WEIGHT, 'bold');
		member.traveller.replaceChildren(light.box, bold.box);

		// Where a letter's own text box begins inside its line box: the
		// heading's letters are measured as text (a Range), these as boxes.
		let inset = 0;
		const first = light.letters.find((letter) => (letter.textContent ?? '').trim() !== '');
		if (first) {
			const range = document.createRange();
			range.selectNodeContents(first);
			inset = range.getBoundingClientRect().top - first.getBoundingClientRect().top;
		}
		const width = (letter: HTMLElement): number => letter.getBoundingClientRect().width;
		// Measured as laid out, before any transform of this frame: the rows
		// were just rebuilt, so every letter stands in its natural place.
		const ribbon: Ribbon = {
			key,
			glyphs,
			light: light.letters,
			bold: bold.letters,
			lightLeft: light.letters.map((letter) => letter.offsetLeft),
			boldLeft: bold.letters.map((letter) => letter.offsetLeft),
			lightAdvance: light.letters.map(width),
			boldAdvance: bold.letters.map(width),
			height: light.letters[0]?.offsetHeight ?? 0,
			inset
		};
		this.#ribbons.set(member, ribbon);
		return ribbon;
	}

	/** One frame. Answers whether anything is still on its way. */
	#paint(elapsed: number): boolean {
		const members = [...this.#members].sort((a, b) =>
			a.root.compareDocumentPosition(b.root) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
		);
		const reduced = this.#reduced?.matches ?? false;
		let moving = false;

		// First what every member measures, then what each one draws: a label
		// needs its NEXT neighbour's progress to know whether it is leaving.
		const measured = members.map((member) => {
			const heading = member.heading();
			// No rail to stand on (a narrow screen hides it), an editing host,
			// or no heading yet: the section is as the server rendered it.
			if (!heading || member.still() || member.probe.offsetParent === null) {
				this.#drawn.delete(member);
				return null;
			}
			const style = getComputedStyle(heading);
			const range = document.createRange();
			range.selectNodeContents(heading);
			const ink = range.getBoundingClientRect();
			const probeStyle = getComputedStyle(member.probe);
			const pinTop = parseFloat(probeStyle.top) || 0;
			const asked = railProgress(ink.top, pinTop);
			const before = this.#drawn.get(member);
			// Reduced motion: two states. A first paint: where the scroll is,
			// with no travel to get there.
			const progress = reduced
				? asked >= 0.5
					? 1
					: 0
				: before === undefined
					? asked
					: glide(before, asked, elapsed);
			this.#drawn.set(member, progress);
			if (progress !== (reduced ? progress : asked)) moving = true;
			return {
				member,
				heading,
				style,
				ink: { left: ink.left, top: ink.top },
				rail: { x: member.probe.getBoundingClientRect().left, top: pinTop },
				railSize: parseFloat(probeStyle.fontSize) || 14,
				radius: bendRadius(parseFloat(style.fontSize) || 16),
				progress,
				settled: reduced || progress === asked
			};
		});

		measured.forEach((own, index) => {
			if (!own) {
				this.#rest(members[index]);
				return;
			}
			const { member, heading, style } = own;
			const next = measured.slice(index + 1).find((one) => one !== null) ?? null;
			if (own.progress <= 0) {
				this.#rest(member);
				return;
			}

			const ribbon = this.#ribbon(member, style);
			const size = parseFloat(style.fontSize) || 16;
			const geometry: RibbonGeometry = {
				heading: { x: own.ink.left, foot: own.ink.top - ribbon.inset + ribbon.height },
				rail: own.rail,
				height: ribbon.height,
				light: ribbon.lightAdvance,
				bold: ribbon.boldAdvance,
				railScale: own.railSize / size,
				radius: bendRadius(size),
				// A section followed by another hands its label over in place; a
				// last one lets it leave with the section's own end.
				floor: next ? Infinity : member.root.getBoundingClientRect().bottom
			};
			const { length, foot } = railLabel(geometry);
			// The label gives way as the next title comes — by that title's own
			// progress, and sooner if this label is long enough for the title's
			// line to reach its foot first.
			const crowded = next ? clamp01((foot + HANDOVER_ROOM - next.ink.top) / HANDOVER_ROOM) : 0;
			const handover = next ? Math.max(next.progress, crowded * HANDOVER_GONE) : 0;
			// The label's first letter is the last to leave.
			if (exitPose(handover, 0).opacity <= 0) {
				this.#rest(member);
				return;
			}

			let along = 0;
			ribbonPoses(geometry, own.progress).forEach((pose, at) => {
				const leaving = exitPose(handover, length > 0 ? along / length : 0);
				along += ribbon.boldAdvance[at] * geometry.railScale;
				// A pose is the letter's foot; its box hangs from its top.
				const y = pose.y - ribbon.height - leaving.slide * length;
				const turn = `rotate(${pose.angle.toFixed(3)}deg) scale(${pose.scale.toFixed(4)})`;
				const light = ribbon.light[at].style;
				const bold = ribbon.bold[at].style;
				light.transform = `translate(${(pose.x - ribbon.lightLeft[at]).toFixed(2)}px, ${y.toFixed(2)}px) ${turn}`;
				bold.transform = `translate(${(pose.x - ribbon.boldLeft[at]).toFixed(2)}px, ${y.toFixed(2)}px) ${turn}`;
				light.opacity = ((1 - pose.bold) * leaving.opacity).toFixed(3);
				bold.opacity = (pose.bold * leaving.opacity).toFixed(3);
			});

			const paint = member.traveller.style;
			paint.visibility = 'visible';
			paint.opacity = '1';
			member.traveller.classList.toggle('moving', !own.settled || (next ? !next.settled : false));
			heading.style.opacity = '0';
		});

		this.#paintTiles(members, measured);
		this.#stale = false;
		return moving;
	}

	/**
	 * The tiles beside the label: drawn on the first travelling member's
	 * column, present as soon as that title is on its way and for as long as
	 * any label of the group is on the rail, leaving with the last section.
	 */
	#paintTiles(
		members: RailMember[],
		measured: ({
			member: RailMember;
			rail: { x: number; top: number };
			radius: number;
			progress: number;
		} | null)[]
	): void {
		const live = measured.filter((one) => one !== null);
		const host = live[0];
		for (const member of members) if (member !== host?.member) this.#hideTiles(member);
		if (!host) return;

		const column = host.member.tiles;
		const tiles = [...column.children] as HTMLElement[];
		// The size the sheet gives a tile, in px: the column's `max-width`.
		const wanted = parseFloat(getComputedStyle(column).maxWidth) || 72;
		// Clear of the bend: open, it stands a radius out in the margin.
		const side = Math.min(wanted, host.rail.x - host.radius - TILE_GAP);
		if (side < TILE_MIN || host.progress <= 0) {
			this.#hideTiles(host.member);
			return;
		}
		const last = live.at(-1)!;
		const floor = last.member.root.getBoundingClientRect().bottom;
		const top = Math.min(host.rail.top, floor - side * tiles.length);
		column.style.visibility = 'visible';
		column.style.width = `${side}px`;
		column.style.transform = `translate(0, ${top.toFixed(2)}px)`;
		tiles.forEach((tile, at) => {
			const here = tilePresence(host.progress, at);
			tile.style.transform = `translate(${((here - 1) * 100).toFixed(2)}%, 0)`;
			tile.style.opacity = here.toFixed(3);
		});
	}
}
