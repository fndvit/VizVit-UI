import { describe, expect, it } from 'vitest';
import { defaultMessages } from '../config/messages.js';
import { DOCUMENT_CATEGORIES } from '../content/types.js';
import { documentCategoryLabel, documentGroups } from './documents.js';

describe('documentGroups', () => {
	const rows = [
		{ id: 1, category: 'contract' as const },
		{ id: 2, category: 'agreement' as const },
		{ id: 3, category: 'contract' as const }
	];

	it('answers every category in the declared order, each keeping the order it was given', () => {
		const groups = documentGroups(rows);

		expect(groups.map((group) => group.category)).toEqual([...DOCUMENT_CATEGORIES]);
		expect(groups.map((group) => group.documents.map((row) => row.id))).toEqual([[2], [], [1, 3]]);
	});

	it('answers three empty groups for no documents', () => {
		expect(documentGroups([]).map((group) => group.documents)).toEqual([[], [], []]);
	});
});

describe('documentCategoryLabel', () => {
	it('has a distinct, non-empty label for every category', () => {
		const labels = DOCUMENT_CATEGORIES.map((category) =>
			documentCategoryLabel(category, defaultMessages)
		);

		expect(labels.every((label) => label.length > 0)).toBe(true);
		expect(new Set(labels).size).toBe(DOCUMENT_CATEGORIES.length);
	});
});
