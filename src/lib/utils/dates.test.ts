import { describe, expect, it } from 'vitest';
import { formatDateAt } from './dates.js';

/**
 * `formatDate` is exercised through `DateText`; this is the half only the
 * /timeline rail reads — a date printed at the precision its row knows.
 */
describe('formatDateAt', () => {
	it('prints the day in digits, the month in words, the year alone', () => {
		expect(formatDateAt('2026-11-05', 'day', 'ca')).toBe('05/11/2026');
		expect(formatDateAt('2026-04-01', 'month', 'ca')).toBe('abril del 2026');
		expect(formatDateAt('2026-04-01', 'month', 'en')).toBe('April 2026');
		expect(formatDateAt('2025-01-01', 'year', 'es')).toBe('2025');
	});

	it('reads the calendar day verbatim, whatever zone the runtime is in', () => {
		// A date-only value has no instant: the first of the year stays in its year.
		expect(formatDateAt('2026-01-01', 'day', 'en')).toBe('01/01/2026');
		expect(formatDateAt('2026-01-01', 'month', 'es')).toBe('enero de 2026');
	});
});
