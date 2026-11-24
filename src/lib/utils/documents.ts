import type { UiMessages } from '../config/types.js';
import { DOCUMENT_CATEGORIES, type DocumentCategory, type DocumentData } from '../content/types.js';

/** The category's column heading — a plural («Agreements») — in the host app's copy. */
export function documentCategoryLabel(category: DocumentCategory, messages: UiMessages): string {
	switch (category) {
		case 'agreement':
			return messages.document_category_agreement();
		case 'grant':
			return messages.document_category_grant();
		case 'contract':
			return messages.document_category_contract();
	}
}

/** One column of the list: a category and its documents, in the order they arrived. */
export interface DocumentGroup<Row extends Pick<DocumentData, 'category'>> {
	category: DocumentCategory;
	documents: Row[];
}

/**
 * The documents as the list draws them: one group per category, in
 * `DOCUMENT_CATEGORIES`' order, each keeping the store's order. EVERY
 * category answers, an empty one too — whether an empty column is drawn is
 * the list's decision (a reader gets none, an editor gets its add slot).
 */
export function documentGroups<Row extends Pick<DocumentData, 'category'>>(
	documents: readonly Row[]
): DocumentGroup<Row>[] {
	return DOCUMENT_CATEGORIES.map((category) => ({
		category,
		documents: documents.filter((document) => document.category === category)
	}));
}
