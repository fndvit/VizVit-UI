<script module lang="ts">
	import type { RemovableMap } from '../../edit/collection.svelte.js';
	import type { EditDescriptor, PropertyDescriptor, RecordTarget } from '../../edit/types.js';

	/**
	 * Which of one document's fields are editable at this render site: the
	 * localized title inline (EditDescriptor); the category, the file's URL,
	 * the date and the editorial state through the frame's panel
	 * (PropertyDescriptor); and the host's record form behind the pencil. The
	 * list injects `removeOp` from its `collection`, like every other list.
	 */
	export interface DocumentEditMap extends RemovableMap {
		title?: EditDescriptor;
		/** A `select` row; its options are filled from `DOCUMENT_CATEGORIES` unless the host names its own. Changing it moves the line to another column. */
		category?: PropertyDescriptor;
		/** Where the file is (a `url` row); cleared, the line is no link. */
		url?: PropertyDescriptor;
		/** A `date` row; cleared, the date is unknown. */
		signedOn?: PropertyDescriptor;
		/** Editorial-state `flag` row; on while the document is not a draft. */
		status?: PropertyDescriptor;
		/** The host's full form for this row: the frame's pencil. */
		record?: RecordTarget & { id: string | number };
		/** Accessible name for the frame — usually the document's title. */
		label?: string;
	}
</script>

<script lang="ts">
	import type { DocumentCategory, DocumentData } from '../../content/types.js';
	import type { CollectionRef } from '../../edit/types.js';
	import { documentGroups } from '../../utils/documents.js';
	import DocumentColumn from './DocumentColumn.svelte';

	/**
	 * The foundation's public documents as /transparency's «Financial
	 * reports» draws them: one labelled column per category
	 * (`DOCUMENT_CATEGORIES`' order — agreements, grants, contracts), set at
	 * two heights rather than on one line: the agreements with their label
	 * up the left edge, the grants lower under a label of their own on a
	 * rule, the contracts with theirs down the right edge. One column on a narrow screen, in the same order.
	 *
	 * The rows are the website's `documents`, in their stored order within a
	 * category. A category with no document draws nothing for a reader; an
	 * editor still gets it, because its add slot is how its first document is
	 * made — the column's collection is the list's, scoped by the category
	 * (`{ entity: 'documents', scope: 'grant' }`).
	 */
	interface Props {
		documents: DocumentData[];
		/**
		 * Edit descriptors per document — a function because each row needs
		 * its own identity. Returning undefined leaves that row read-only.
		 */
		editFor?: (document: DocumentData) => DocumentEditMap | undefined;
		/**
		 * Names the documents' collection. Set alongside an adapter with
		 * `applyOp`, it turns on each column's add slot (scoped by its
		 * category) and each frame's remove.
		 */
		collection?: CollectionRef;
	}

	let { documents, editFor, collection }: Props = $props();

	const groups = $derived(documentGroups(documents));

	/** How each column is drawn: the hue of its label and rule, and the edge they stand on. */
	const DRAWING: Record<
		DocumentCategory,
		{ side: 'left' | 'right' | 'top'; tone: 'navy' | 'magenta' | 'teal' }
	> = {
		agreement: { side: 'left', tone: 'navy' },
		grant: { side: 'top', tone: 'teal' },
		contract: { side: 'right', tone: 'magenta' }
	};
</script>

<div class="documents">
	{#each groups as group (group.category)}
		<DocumentColumn
			category={group.category}
			documents={group.documents}
			side={DRAWING[group.category].side}
			tone={DRAWING[group.category].tone}
			{editFor}
			{collection}
		/>
	{/each}
</div>

<style>
	.documents {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		/* A 344px block on a 393px step. */
		gap: var(--space-4) 3rem;
		align-items: start;
	}

	/* As drawn: the agreements and the contracts start level, the grants
	   hang 127px lower between them, and the contracts lean in towards the
	   grants. Keyed on the category, not the position, so a column a reader
	   does not get leaves the others where they were. */
	.documents > :global(.grant) {
		margin-top: 7.9rem;
	}

	.documents > :global(.contract) {
		margin-left: -3.25rem;
	}

	@media (max-width: 900px) {
		.documents {
			grid-template-columns: minmax(0, 1fr);
		}

		.documents > :global(.grant) {
			margin-top: 0;
		}

		.documents > :global(.contract) {
			margin-left: 0;
		}
	}
</style>
