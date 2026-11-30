import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import SegmentedToggle from '../../ui/SegmentedToggle.svelte';
// The components read the package's tokens (a rule's hue, the sticky offset):
// without the sheet a `var()` is invalid and the rule it sits in is dropped.
import '../../../styles/tokens.css';

const options = [
	{ value: 'expanded', label: 'Expanded' },
	{ value: 'short', label: 'Short' }
];
const base = { options, label: 'Timeline format' };

describe('SegmentedToggle', () => {
	it('is a named radio group with exactly one option chosen', async () => {
		render(SegmentedToggle, { ...base, value: 'expanded', onchange: vi.fn() });

		await expect
			.element(page.getByRole('radiogroup', { name: 'Timeline format' }))
			.toBeInTheDocument();
		await expect.element(page.getByRole('radio', { name: 'Expanded' })).toBeChecked();
		await expect.element(page.getByRole('radio', { name: 'Short' })).not.toBeChecked();
	});

	it('shows its caption without announcing the name twice', () => {
		const shown = render(SegmentedToggle, { ...base, value: 'short', onchange: vi.fn() });
		const caption = shown.container.querySelector('.caption')!;
		expect(caption.textContent).toBe('Timeline format');
		expect(caption.getAttribute('aria-hidden')).toBe('true');

		const hidden = render(SegmentedToggle, {
			...base,
			value: 'short',
			caption: false,
			onchange: vi.fn()
		});
		expect(hidden.container.querySelector('.caption')).toBeNull();
		expect(hidden.container.querySelector('[role="radiogroup"]')?.getAttribute('aria-label')).toBe(
			'Timeline format'
		);
	});

	it('reports the option clicked, and nothing for the one already chosen', async () => {
		const onchange = vi.fn();
		render(SegmentedToggle, { ...base, value: 'expanded', onchange });

		await page.getByRole('radio', { name: 'Expanded' }).click();
		expect(onchange).not.toHaveBeenCalled();

		await page.getByRole('radio', { name: 'Short' }).click();
		expect(onchange).toHaveBeenCalledExactlyOnceWith('short');
	});

	it('is one tab stop — the chosen option', () => {
		const { container } = render(SegmentedToggle, { ...base, value: 'short', onchange: vi.fn() });
		const stops = [...container.querySelectorAll<HTMLElement>('[role="radio"]')].map(
			(radio) => radio.tabIndex
		);
		expect(stops).toEqual([-1, 0]);
	});

	it('stays reachable when the value names no option: the first takes the tab stop', () => {
		const { container } = render(SegmentedToggle, { ...base, value: 'gone', onchange: vi.fn() });
		const radios = [...container.querySelectorAll<HTMLElement>('[role="radio"]')];
		expect(radios.map((radio) => radio.tabIndex)).toEqual([0, -1]);
		expect(radios.map((radio) => radio.getAttribute('aria-checked'))).toEqual(['false', 'false']);
	});

	it('moves the choice with the arrows, wrapping, and jumps with Home and End', async () => {
		const onchange = vi.fn();
		const three = [...options, { value: 'years', label: 'Years' }];
		const { container } = render(SegmentedToggle, {
			options: three,
			label: 'Timeline format',
			value: 'expanded',
			onchange
		});
		const radios = [...container.querySelectorAll<HTMLElement>('[role="radio"]')];

		radios[0]!.focus();
		await userEvent.keyboard('{ArrowRight}');
		expect(onchange).toHaveBeenLastCalledWith('short');
		expect(document.activeElement).toBe(radios[1]);

		// The value is the host's: unchanged here, so focus leads and the
		// next key steps on from where focus is.
		await userEvent.keyboard('{End}');
		expect(onchange).toHaveBeenLastCalledWith('years');
		expect(document.activeElement).toBe(radios[2]);

		await userEvent.keyboard('{ArrowDown}');
		expect(document.activeElement).toBe(radios[0]);

		await userEvent.keyboard('{ArrowLeft}');
		expect(onchange).toHaveBeenLastCalledWith('years');
		expect(document.activeElement).toBe(radios[2]);

		await userEvent.keyboard('{Home}');
		expect(document.activeElement).toBe(radios[0]);
	});
});
