import devtoolsJson from 'vite-plugin-devtools-json';
import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import { sveltekit } from '@sveltejs/kit/vite';

export default defineConfig({
	plugins: [sveltekit(), devtoolsJson()],
	// `@sveltejs/svelte-scroller` ships raw `.svelte` with a `svelte` field and
	// no `exports`, so Vite's dependency pre-bundling cannot handle it — it has
	// to reach the Svelte plugin as source, or the browser project loads a
	// component compiled against a second Svelte runtime and dies on mount.
	optimizeDeps: { exclude: ['@sveltejs/svelte-scroller'] },
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'client',
					// Every browser test file shares ONE chromium. Left at the default
					// (one worker per core) a 12-core machine opens a dozen pages at
					// once and Playwright's real clicks queue behind each other: a
					// test that takes 50 ms alone took 9 s, and anything else running
					// on the machine pushed it past the 15 s timeout — which is how
					// `npm publish` failed its own gate on a different test each time.
					// Four is also the fastest setting measured (12 s against 14 s).
					maxWorkers: 4,
					// Vitest only lets projects differ in `maxWorkers` when they run
					// as separate groups: the node tests first, then the browser's.
					sequence: { groupOrder: 1 },
					browser: {
						enabled: true,
						provider: playwright(),
						instances: [{ browser: 'chromium', headless: true }]
					},
					include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
					exclude: ['src/lib/server/**']
				}
			},
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
