import { morphText, railPose, railProgress, span } from './section-rail.js';

/**
 * The sections of one page whose titles travel to the rail, painted
 * together — because what one label shows depends on its neighbour: when the
 * next section's heading starts its own travel, this section's label turns,
 * letter by letter, into the next one's words and fades as that title lands
 * on the rail, so the rail never wears two labels.
 *
 * It only measures and paints; the arithmetic is `./section-rail.ts`. Every
 * frame is a function of where the headings ARE — no timers, no state — so
 * scrolling back plays the same travel in reverse, and a resize, a late font
 * or an edited heading simply paints the next frame right.
 *
 * The TRAVELLER is a second drawing of the heading (`aria-hidden`, fixed to
 * the viewport); while it is out, the heading's own ink is hidden but the
 * heading stays the section's one name for assistive technology.
 */
export interface RailMember {
	/** The section's box: its end is where a last label stops. */
	root: HTMLElement;
	/** The host's heading element, once rendered. */
	heading: () => HTMLElement | null;
	/** A sticky, empty element on the rail: its `left` and its sticky `top` are where the label pins. */
	probe: HTMLElement;
	/** The second drawing. */
	traveller: HTMLElement;
	/** The title's words. */
	text: () => string;
	/** No travel at all (an editing host): the heading stays put. */
	still: () => boolean;
}

/** The weight a title wears on the rail. */
const RAIL_WEIGHT = 700;

/** The heading properties the traveller copies, so at rest it is the heading's twin. */
const COPIED = [
	'fontFamily',
	'fontSize',
	'fontStyle',
	'letterSpacing',
	'lineHeight',
	'color'
] as const;

export class SectionRailGroup {
	#members: RailMember[] = [];
	#frame = 0;
	#listening = false;
	#reduced: MediaQueryList | null = null;
	readonly #schedule = (): void => this.update();

	add(member: RailMember): () => void {
		this.#members.push(member);
		this.#listen();
		this.update();
		return () => {
			this.#members = this.#members.filter((one) => one !== member);
			this.#rest(member);
			if (this.#members.length === 0) this.#unlisten();
		};
	}

	/** Ask for a repaint on the next frame. */
	update(): void {
		if (typeof requestAnimationFrame === 'undefined' || this.#frame !== 0) return;
		this.#frame = requestAnimationFrame(() => {
			this.#frame = 0;
			this.#paint();
		});
	}

	#listen(): void {
		if (this.#listening || typeof window === 'undefined') return;
		this.#listening = true;
		this.#reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
		window.addEventListener('scroll', this.#schedule, { passive: true });
		window.addEventListener('resize', this.#schedule, { passive: true });
		void document.fonts?.ready.then(this.#schedule);
	}

	#unlisten(): void {
		if (!this.#listening) return;
		this.#listening = false;
		window.removeEventListener('scroll', this.#schedule);
		window.removeEventListener('resize', this.#schedule);
		if (this.#frame !== 0) cancelAnimationFrame(this.#frame);
		this.#frame = 0;
	}

	/** Put a member back as the server rendered it: the heading shown, the traveller away. */
	#rest(member: RailMember): void {
		member.traveller.style.opacity = '0';
		member.traveller.style.visibility = 'hidden';
		const heading = member.heading();
		if (heading) heading.style.opacity = '';
	}

	#paint(): void {
		const members = [...this.#members].sort((a, b) =>
			a.root.compareDocumentPosition(b.root) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
		);
		const reduced = this.#reduced?.matches ?? false;

		// First what every member measures, then what each one draws: a label
		// needs its NEXT neighbour's progress to know what it has become.
		const measured = members.map((member) => {
			const heading = member.heading();
			// No rail to stand on (a narrow screen hides it), an editing host,
			// or no heading yet: the section is as the server rendered it.
			if (!heading || member.still() || member.probe.offsetParent === null) return null;
			const style = getComputedStyle(heading);
			const range = document.createRange();
			range.selectNodeContents(heading);
			const ink = range.getBoundingClientRect();
			const probe = member.probe.getBoundingClientRect();
			const pinTop = parseFloat(getComputedStyle(member.probe).top) || 0;
			const raw = railProgress(ink.top, pinTop);
			return {
				member,
				heading,
				style,
				ink,
				rail: { x: probe.left, top: pinTop },
				railSize: parseFloat(getComputedStyle(member.probe).fontSize) || 14,
				progress: reduced ? (raw >= 0.5 ? 1 : 0) : raw
			};
		});

		measured.forEach((own, index) => {
			if (!own) {
				this.#rest(members[index]);
				return;
			}
			const { member, heading, style, ink } = own;
			const next = measured.slice(index + 1).find((one) => one !== null) ?? null;
			const handover = next ? next.progress : 0;

			if (own.progress <= 0 || handover >= 1) {
				this.#rest(member);
				return;
			}

			const size = parseFloat(style.fontSize) || 16;
			const pose = railPose(
				{
					heading: { x: ink.left, y: ink.top },
					rail: own.rail,
					width: ink.width,
					railScale: own.railSize / size,
					weights: { heading: parseFloat(style.fontWeight) || 400, rail: RAIL_WEIGHT },
					// A section followed by another hands its label over in place; a
					// last one lets it leave with the section's own end.
					floor: next ? Infinity : member.root.getBoundingClientRect().bottom
				},
				own.progress
			);

			const paint = member.traveller.style;
			for (const property of COPIED) paint[property] = style[property];
			paint.fontWeight = String(pose.weight);
			paint.transform = `translate(${pose.x}px, ${pose.y}px) rotate(${pose.angle}deg) scale(${pose.scale})`;
			paint.visibility = 'visible';
			// The label becomes the next title, then gives way to the one arriving.
			paint.opacity = String(1 - span(handover, 0.45, 0.9));
			const words =
				handover > 0 && next
					? morphText(member.text(), next.member.text(), span(handover, 0, 0.7))
					: member.text();
			if (member.traveller.textContent !== words) member.traveller.textContent = words;

			heading.style.opacity = '0';
		});
	}
}
