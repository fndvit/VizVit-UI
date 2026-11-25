import type { UiMessages } from '../config/types.js';
import type { ShapeMarkerName } from '../components/ui/tile-shapes.js';
import type { MilestoneCategory, MilestoneData, MilestoneKind } from '../content/types.js';

/**
 * Category → series token, fixed slot order (dataviz rule: slot 1 is brand
 * teal, slots are never reordered). Labels always accompany the color dot,
 * so color is never the only encoding. The --series-* tokens ship in
 * tokens.css.
 *
 * Keyed, not positional, so a member added to `MILESTONE_CATEGORIES` fails to
 * compile here rather than silently taking slot 6 — and so the display order
 * is `MILESTONE_CATEGORIES`' to decide, not a side effect of this literal's
 * key order, which is what the panel select used to read.
 */
export const MILESTONE_CATEGORY_COLOR: Record<MilestoneCategory, string> = {
	foundation: 'var(--series-1)',
	lab: 'var(--series-2)',
	education: 'var(--series-3)',
	collaboration: 'var(--series-4)',
	press: 'var(--series-5)',
	tools: 'var(--series-6)'
};

/** The category's label in the host app's copy. */
export function milestoneCategoryLabel(category: MilestoneCategory, messages: UiMessages): string {
	switch (category) {
		case 'education':
			return messages.category_education();
		case 'lab':
			return messages.category_lab();
		case 'foundation':
			return messages.category_foundation();
		case 'collaboration':
			return messages.category_collaboration();
		case 'press':
			return messages.category_press();
		case 'tools':
			return messages.category_tools();
	}
}

/**
 * Kind → the colour an entry's TITLE wears on the /timeline rail: navy for a
 * collaboration, teal for a passion project, orange for an appearance, as
 * the design draws them. Keyed, so a fourth kind fails to compile here. An
 * entry with no kind keeps the ink colour.
 *
 * The title is never the only carrier: the chips name the kinds, and an
 * entry's kind is announced in its label (`milestoneKindLabel`).
 */
export const MILESTONE_KIND_COLOR: Record<MilestoneKind, string> = {
	collaboration: 'var(--color-navy)',
	passion: 'var(--color-teal)',
	appearance: 'var(--color-orange)'
};

/**
 * Category → the mosaic tile that marks an entry on the rail. The AREA
 * decides the shape (the three areas of the home page keep one each, as
 * its design draws them: a magenta square for the lab, a cream disc for
 * education, a navy quarter for the tools); the rest take the remaining tiles. Keyed for the same reason
 * as the colour map above.
 */
export const MILESTONE_CATEGORY_MARKER: Record<MilestoneCategory, ShapeMarkerName> = {
	foundation: 'square-navy',
	lab: 'square-magenta',
	education: 'disc-cream',
	collaboration: 'triangle-navy',
	press: 'hatch-navy',
	tools: 'quarter-navy'
};

/** The tile an area with no category wears — a free section an editor added. */
export const AREA_DEFAULT_MARKER: ShapeMarkerName = 'hatch-navy';

/**
 * The tile that marks one AREA of the foundation's work where it is listed
 * (/transparency): its category's, so an area wears the shape its entries
 * wear on the rail — and the default for a section that is no category's.
 * Derived, never stored: `timeline_areas` has no marker column.
 */
export function areaMarker(area: { category: MilestoneCategory | null }): ShapeMarkerName {
	return area.category ? MILESTONE_CATEGORY_MARKER[area.category] : AREA_DEFAULT_MARKER;
}

/** The kind's label in the host app's copy. */
export function milestoneKindLabel(kind: MilestoneKind, messages: UiMessages): string {
	switch (kind) {
		case 'collaboration':
			return messages.milestone_kind_collaboration();
		case 'passion':
			return messages.milestone_kind_passion();
		case 'appearance':
			return messages.milestone_kind_appearance();
	}
}

/**
 * The /timeline page's client-side filter: both axes exact, either absent.
 * The whole history is loaded (the same choice the transparency list made),
 * so a chip filters in the browser and only the URL is mirrored.
 */
export function matchesTimelineFilter(
	milestone: Pick<MilestoneData, 'kind' | 'category'>,
	filter: { kind: MilestoneKind | null; category: MilestoneCategory | null }
): boolean {
	if (filter.kind && milestone.kind !== filter.kind) return false;
	if (filter.category && milestone.category !== filter.category) return false;
	return true;
}

/** One year of the rail: its entries newest first, each with the side it stands on. */
export interface TimelineYear<M> {
	year: string;
	entries: { milestone: M; side: 'left' | 'right' }[];
}

/**
 * The rail's shape from a flat list: NEWEST FIRST whatever order the host
 * loaded (the home slice and the transparency list read oldest first),
 * grouped by year, sides alternating down the WHOLE rail rather than per
 * year — so a year with one entry does not put every year's first on the
 * same side. Ties on the date keep the host's order (a stable sort).
 */
export function timelineYears<M extends Pick<MilestoneData, 'occurredOn'>>(
	milestones: readonly M[]
): TimelineYear<M>[] {
	const newestFirst = [...milestones].sort((a, b) =>
		a.occurredOn < b.occurredOn ? 1 : a.occurredOn > b.occurredOn ? -1 : 0
	);
	const years: TimelineYear<M>[] = [];
	newestFirst.forEach((milestone, index) => {
		const year = milestone.occurredOn.slice(0, 4);
		let group = years[years.length - 1];
		if (!group || group.year !== year) {
			group = { year, entries: [] };
			years.push(group);
		}
		group.entries.push({ milestone, side: index % 2 === 0 ? 'left' : 'right' });
	});
	return years;
}

/**
 * The month an entry stands in, counted from year 0 — or null when the row
 * only knows its year (`datePrecision: 'year'`): such an entry is in no
 * month, so it is consecutive with nothing.
 */
function monthOf(milestone: Pick<MilestoneData, 'occurredOn' | 'datePrecision'>): number | null {
	if (milestone.datePrecision === 'year') return null;
	return Number(milestone.occurredOn.slice(0, 4)) * 12 + Number(milestone.occurredOn.slice(5, 7));
}

/**
 * One year's entries as the year scrubber dots them: in RUNS of consecutive
 * months. Two neighbouring entries share a run when they fall in the same
 * month or in months next to each other; a month or more with nothing in it
 * ends the run, and the scrubber leaves a space there — so the column of
 * dots is a picture of when the year was busy, not only of how busy it was.
 * An entry that only knows its year is a run of its own.
 *
 * The order is the rail's (`timelineYears`: newest first), so the dots read
 * down the scrubber the way the entries read down the page.
 */
export function timelineDotGroups<M extends Pick<MilestoneData, 'occurredOn' | 'datePrecision'>>(
	milestones: readonly M[]
): { year: string; groups: M[][] }[] {
	return timelineYears(milestones).map(({ year, entries }) => {
		const groups: M[][] = [];
		let previous: number | null = null;
		for (const { milestone } of entries) {
			const month = monthOf(milestone);
			const joins =
				groups.length > 0 && month !== null && previous !== null && previous - month <= 1;
			if (joins) groups[groups.length - 1].push(milestone);
			else groups.push([milestone]);
			previous = month;
		}
		return { year, groups };
	});
}

/** The id a year's band carries on the rail — what the year scrubber's links point at. */
export function timelineYearId(year: string): string {
	return `timeline-year-${year}`;
}

/** The id an entry carries on the rail — what a scrubber dot points at. */
export function timelineEntryId(id: number | string): string {
	return `timeline-entry-${id}`;
}
