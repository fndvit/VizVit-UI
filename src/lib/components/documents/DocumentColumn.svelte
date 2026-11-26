<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import {
		DOCUMENT_CATEGORIES,
		type DocumentCategory,
		type DocumentData
	} from '../../content/types.js';
	import AddSlot from '../../edit/chrome/AddSlot.svelte';
	import DraftBadge from '../../edit/chrome/DraftBadge.svelte';
	import EditFrame from '../../edit/chrome/EditFrame.svelte';
	import EditPanel from '../../edit/chrome/EditPanel.svelte';
	import { collectionEditing } from '../../edit/collection.svelte.js';
	import { getEditAdapter } from '../../edit/context.js';
	import Editable from '../../edit/Editable.svelte';
	import type { CollectionRef } from '../../edit/types.js';
	import { documentCategoryLabel } from '../../utils/documents.js';
	import InlineText from '../ui/InlineText.svelte';
	import LabelledBlock from '../ui/LabelledBlock.svelte';
	import type { DocumentEditMap } from './DocumentList.svelte';

	/**
	 * ONE category of the financial reports: its name down the edge of a
	 * ruled block (`LabelledBlock`) and its documents as a list of lines. A
	 * line with a `url` is an outbound link to the file; one without is its
	 * title.
	 *
	 * Private to `DocumentList`, and a component of its own for one reason:
	 * each column is its own COLLECTION at this render site — the list's
	 * `collection` scoped by the category — so an editor's add slot under
	 * GRANTS makes a grant. `collectionEditing` is called once per component,
	 * so the column is where it is called.
	 */
	interface Props {
		category: DocumentCategory;
		documents: DocumentData[];
		/** The edge the label stands on; `top` sets it across the head of the list, on a rule. */
		side: 'left' | 'right' | 'top';
		tone: 'navy' | 'magenta' | 'teal';
		editFor?: (document: DocumentData) => DocumentEditMap | undefined;
		collection?: CollectionRef;
	}

	let { category, documents, side, tone, editFor, collection }: Props = $props();

	const config = getUiConfig();
	const msg = $derived(config.messages);
	const adapter = getEditAdapter();
	const editing = $derived(adapter?.isEditing ?? false);

	const list = collectionEditing<DocumentData, DocumentEditMap>(() => ({
		collection: collection ? { ...collection, scope: category } : undefined,
		editFor
	}));

	const label = $derived(documentCategoryLabel(category, msg));
	/** A column with nothing in it and nothing to add is not drawn at all. */
	const shown = $derived(documents.length > 0 || list.add !== undefined);

	/** The select's choices, worded like the columns; a host's own `options` win. */
	const categoryOptions = $derived(
		DOCUMENT_CATEGORIES.map((value) => ({ value, label: documentCategoryLabel(value, msg) }))
	);
</script>

{#snippet lines()}
	<ul aria-label={label}>
		{#each documents as document (document.id)}
			{@const edit = list.mapFor(document)}
			{@const rows = [
				edit?.category && {
					descriptor: { options: categoryOptions, ...edit.category },
					value: document.category
				},
				edit?.url && { descriptor: edit.url, value: document.url ?? '' },
				edit?.signedOn && { descriptor: edit.signedOn, value: document.signedOn ?? '' },
				edit?.status && { descriptor: edit.status, value: !document.draft }
			].filter((row) => row !== undefined)}
			<li>
				<!-- Inside the li — see CollaboratorList. -->
				<EditFrame
					spec={edit && (rows.length > 0 || edit.removeOp || edit.record)
						? {
								label: edit.label ?? document.title,
								hasPanel: rows.length > 0,
								removeOp: edit.removeOp,
								record: edit.record
							}
						: undefined}
				>
					{#snippet panel()}
						<EditPanel {rows} />
					{/snippet}
					{#if document.draft}<DraftBadge />{/if}
					{#if editing && edit?.title}
						<!-- Plain text while editing: a click places the caret
							     instead of leaving the page; the URL is a panel row. -->
						<Editable edit={edit.title} value={document.title}>
							{#snippet children(text, attrs)}<span {...attrs}>{text}</span>{/snippet}
						</Editable>
					{:else if document.url}
						<a href={document.url} rel="external noopener">
							<InlineText text={document.title} />
						</a>
					{:else}
						<span><InlineText text={document.title} /></span>
					{/if}
				</EditFrame>
			</li>
		{/each}
		{#if list.add}
			<li class="add-slot">
				<AddSlot op={list.add} />
			</li>
		{/if}
	</ul>
{/snippet}

{#if shown}
	<div class={`column ${category}`} data-category={category}>
		{#if side === 'top'}
			<!-- The label first in the document, as on a ruled block; the
			     list names itself by it. -->
			<div class={`topped ${tone}`}>
				<p class="top-label" aria-hidden="true">{label}</p>
				<div class="top-body">{@render lines()}</div>
			</div>
		{:else}
			<LabelledBlock {label} {side} {tone}>
				{@render lines()}
			</LabelledBlock>
		{/if}
	</div>
{/if}

<style>
	.column {
		min-width: 0;
	}

	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
	}

	/* A line: small body, Thin, on the face's own line, in a 307px column. */
	li {
		max-width: 19.1875rem;
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-thin);
		line-height: 1.2;
		color: var(--color-navy);
	}

	/* The label across the head of the list, on a rule in its hue. The
	   brand pink for magenta — `LabelledBlock`'s rule for small text. */
	.topped.navy {
		--block-hue: var(--color-navy);
	}

	.topped.magenta {
		--block-hue: var(--color-brand);
	}

	.topped.teal {
		--block-hue: var(--color-teal);
	}

	.top-label {
		margin: 0 0 0.375rem;
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-medium);
		line-height: 1.2;
		text-transform: uppercase;
		color: var(--block-hue);
	}

	.top-body {
		padding-top: 0.625rem;
		border-top: 1px solid var(--block-hue);
	}

	li :global(a) {
		color: inherit;
		text-decoration: none;
	}

	li :global(a:hover),
	li :global(a:focus-visible) {
		text-decoration: underline;
	}
</style>
