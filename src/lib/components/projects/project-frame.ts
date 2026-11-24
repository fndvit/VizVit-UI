import type { ProjectCardData } from '../../content/types.js';
import type { EditFrameSpec, EditPanelProps } from '../../edit/chrome-props.js';
import type { ProjectEditMap } from './ProjectCard.svelte';

/**
 * A project's FRAME — the gear's rows and the pencil's target — for every
 * drawing of one: the card, the showcase, a collaboration's feature row, a
 * passion tile. Four components, one project, one panel: which scalars the
 * panel offers is a fact about the row, not about how it is drawn.
 *
 * Default kind options are the raw union members: no message keys exist for
 * them, and a host wanting worded labels passes `options` in its descriptor,
 * which wins over these (the milestone category select's spread rule).
 */
const KIND_OPTIONS = [
	{ value: 'collaboration', label: 'Collaboration' },
	{ value: 'passion', label: 'Passion' }
];

export function projectPanelRows(
	project: ProjectCardData,
	edit: ProjectEditMap | undefined
): EditPanelProps['rows'] {
	return [
		edit?.kind && {
			descriptor: { options: KIND_OPTIONS, ...edit.kind },
			value: project.kind as string
		},
		edit?.publishedOn && { descriptor: edit.publishedOn, value: project.publishedOn },
		edit?.externalUrl && { descriptor: edit.externalUrl, value: project.externalUrl },
		edit?.image && { descriptor: edit.image, value: project.imageUrl },
		edit?.status && { descriptor: edit.status, value: !project.draft }
	].filter((row) => row !== undefined);
}

/** The frame's spec, or none when the map opens neither a panel nor a record. */
export function projectFrame(
	project: ProjectCardData,
	edit: ProjectEditMap | undefined,
	rows: EditPanelProps['rows']
): EditFrameSpec | undefined {
	return edit && (rows.length > 0 || edit.record)
		? { label: edit.label ?? project.title, hasPanel: rows.length > 0, record: edit.record }
		: undefined;
}

/** A project's own story page; the card's, the feature's and the tile's one spelling. */
export function projectStoryHref(project: Pick<ProjectCardData, 'slug'>): string {
	return `/what-we-do/${project.slug}`;
}
