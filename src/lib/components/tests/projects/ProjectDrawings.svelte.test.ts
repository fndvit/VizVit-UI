import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { ProjectCardData } from '../../../content/types.js';
import ProjectFeature from '../../projects/ProjectFeature.svelte';
import ProjectShowcase from '../../projects/ProjectShowcase.svelte';
import ProjectTile from '../../projects/ProjectTile.svelte';

/**
 * The three drawings /what-we-do makes of a project. What each must get
 * right is what a reader can follow: a story link only where a story
 * exists (the route 404s a body-less project), the outbound door only where
 * the project has a site, and both doors reachable without a pointer.
 */

const base: ProjectCardData = {
	id: 1,
	slug: 'estudi',
	kind: 'collaboration',
	publishedOn: '2026-01-01',
	title: 'Estudi',
	excerpt: 'Un resum.',
	imageUrl: '/cover.jpg',
	externalUrl: null,
	hasStory: false,
	partner: null,
	images: []
};

const project = (over: Partial<ProjectCardData> = {}): ProjectCardData => ({ ...base, ...over });
const hrefs = (root: ParentNode) =>
	[...root.querySelectorAll('a')].map((a) => a.getAttribute('href'));
const sources = (root: ParentNode) =>
	[...root.querySelectorAll('img')].map((img) => img.getAttribute('src'));

describe('ProjectFeature', () => {
	it('lays the gallery out as the collage and leaves the cover out of it', () => {
		const images = ['/a.jpg', '/b.jpg', '/c.jpg'].map((url) => ({ url, href: null, label: null }));
		const { container } = render(ProjectFeature, { project: project({ images }) });

		expect(sources(container)).toEqual(['/a.jpg', '/b.jpg', '/c.jpg']);
	});

	it('shows the cover alone for a project with no gallery', () => {
		const { container } = render(ProjectFeature, { project: project() });

		expect(sources(container)).toEqual(['/cover.jpg']);
	});

	it('names the partner on its own line, and draws no line for a project without one', () => {
		const withPartner = render(ProjectFeature, {
			project: project({ partner: 'Col·laboració amb la UdG' })
		});
		expect(withPartner.container.querySelector('.partner')?.textContent).toBe(
			'Col·laboració amb la UdG'
		);

		const without = render(ProjectFeature, { project: project() });
		expect(without.container.querySelector('.partner')).toBeNull();
	});

	it('offers the story only where there is one', () => {
		const withStory = render(ProjectFeature, { project: project({ hasStory: true }) });
		expect(hrefs(withStory.container)).toEqual(['/what-we-do/estudi']);

		const without = render(ProjectFeature, {
			project: project({ externalUrl: 'https://x.example' })
		});
		expect(hrefs(without.container)).toEqual([]);
	});

	it('says which side its words stand on', () => {
		const { container } = render(ProjectFeature, { project: project(), align: 'left' });

		expect(container.querySelector('article')?.classList.contains('text-left')).toBe(true);
	});
});

describe('ProjectShowcase', () => {
	it('shows the cover, the title as a heading, the partner and the story link', () => {
		const { container } = render(ProjectShowcase, {
			project: project({ hasStory: true, partner: 'Amb National Geographic' })
		});

		expect(sources(container)).toEqual(['/cover.jpg']);
		expect(container.querySelector('h3')?.textContent).toBe('Estudi');
		expect(container.querySelector('.partner')?.textContent).toBe('Amb National Geographic');
		expect(hrefs(container)).toEqual(['/what-we-do/estudi']);
	});
});

describe('ProjectTile', () => {
	it('offers both doors as real links, the outbound one marked external', () => {
		const { container } = render(ProjectTile, {
			project: project({ hasStory: true, externalUrl: 'https://x.example/a' })
		});
		const doors = [...container.querySelectorAll<HTMLAnchorElement>('.doors a')];

		expect(doors.map((a) => a.getAttribute('href'))).toEqual([
			'https://x.example/a',
			'/what-we-do/estudi'
		]);
		expect(doors[0].getAttribute('rel')).toBe('external noopener');
	});

	it('shows the doors as focus arrives, so a keyboard sees where it is', async () => {
		const { container } = render(ProjectTile, {
			project: project({ externalUrl: 'https://x.example/a' })
		});
		const doors = container.querySelector<HTMLElement>('.doors');
		const door = container.querySelector<HTMLAnchorElement>('.doors a');
		if (!doors || !door) throw new Error('the tile rendered no doors');

		door.focus();

		await expect.poll(() => getComputedStyle(doors).opacity).toBe('1');
	});

	it('has no mask for a project that leads nowhere', () => {
		const { container } = render(ProjectTile, { project: project() });

		expect(container.querySelector('.doors')).toBeNull();
		expect(hrefs(container)).toEqual([]);
	});

	it.each(['left', 'right'] as const)('turns the title on its side at the %s', (title) => {
		const { container } = render(ProjectTile, { project: project(), title });

		expect(container.querySelector('h3 .vertical-label')?.textContent?.trim()).toBe('Estudi');
	});

	it.each(['above', 'below'] as const)('sets the title as a caption %s the picture', (title) => {
		const { container } = render(ProjectTile, { project: project(), title });

		expect(container.querySelector('h3 .vertical-label')).toBeNull();
		expect(container.querySelector('h3 .caption')?.textContent).toBe('Estudi');
	});
});
