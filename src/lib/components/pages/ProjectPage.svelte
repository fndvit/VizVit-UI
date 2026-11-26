<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import type { ProjectArticleData, ProjectArticleEdit } from '../../content/types.js';
	import ActionLabel from '../../edit/ActionLabel.svelte';
	import Editable from '../../edit/Editable.svelte';
	import PageShell from '../layout/PageShell.svelte';
	import PagePreview from '../projects/PagePreview.svelte';
	import StoryBody from '../projects/StoryBody.svelte';
	import ShareRow from '../ui/ShareRow.svelte';
	import VerticalLabel from '../ui/VerticalLabel.svelte';

	/**
	 * A project's «behind the scenes»: the way back set on its side up the
	 * left edge, the kicker over the title, the excerpt as the opening
	 * paragraph, the story as blocks of text and pictures (`StoryBody`), the
	 * share row — and the live page's preview staying in view beside it all
	 * (`PagePreview`): every project has the column, the placeholder standing
	 * in where a screenshot or a destination is still owed.
	 *
	 * Whether a project HAS a page is the host's load's decision (`hasStory`:
	 * a project with neither story nor body 404s there).
	 */
	interface Props {
		project: ProjectArticleData;
		/**
		 * What a CMS may open on a project's own page: title and excerpt
		 * inline, each story block through `storyFor`, and the body — the one
		 * block of a project with no story yet — as rich text.
		 */
		edit?: ProjectArticleEdit;
	}

	let { project, edit }: Props = $props();

	const config = getUiConfig();
	const msg = $derived(config.messages);
</script>

<PageShell title={project.title} description={project.excerpt} variant="article">
	<div class="project">
		<p class="back">
			<ActionLabel
				edit={config.messageEdit?.('projects_backToWhatWeDo')}
				value={msg.projects_backToWhatWeDo()}
			>
				{#snippet control()}
					<VerticalLabel text={msg.projects_backToWhatWeDo()} href="/what-we-do" caps={false} />
				{/snippet}
			</ActionLabel>
		</p>

		<div class="story">
			<header>
				<Editable
					edit={config.messageEdit?.('projects_storyKicker')}
					value={msg.projects_storyKicker()}
				>
					{#snippet children(text, attrs)}<p class="kicker" {...attrs}>{text}</p>{/snippet}
				</Editable>
				<Editable edit={edit?.title} value={project.title}>
					{#snippet children(text, attrs)}<h1 {...attrs}>{text}</h1>{/snippet}
				</Editable>
				<Editable edit={edit?.excerpt} value={project.excerpt}>
					{#snippet children(text, attrs)}<p class="excerpt" {...attrs}>{text}</p>{/snippet}
				</Editable>
			</header>

			<StoryBody story={project.story} body={project.body} {edit} />

			<ShareRow title={project.title} />
		</div>

		<aside>
			<PagePreview href={project.externalUrl} imageUrl={project.previewImageUrl} />
		</aside>
	</div>
</PageShell>

<style>
	/* The design's page at 1440, on the site's 1180 column: the way back
	   stands 41 in from its left edge, the story starts 100 in, and the
	   capture is a 280 column down the right edge, level with the kicker. */
	.project {
		display: grid;
		grid-template-columns: 6.25rem minmax(0, 1fr) 17.5rem;
		align-items: start;
		color: var(--color-navy);
	}

	/* The way back stays beside the story for as long as it scrolls. */
	.back {
		margin: 0 0 0 2.5rem;
		position: sticky;
		top: calc(var(--vit-splash-offset) + var(--space-4));
	}

	.back :global(.vertical-label) {
		font-size: var(--vit-type-caption);
	}

	/* The story's blocks reach 686 of the column; the rest is air before
	   the capture. */
	.story {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
		min-width: 0;
		max-width: 42.875rem;
		padding-inline-end: var(--space-5);
	}

	.kicker {
		margin: 0.5rem 0 0;
		font-size: var(--vit-type-body);
		font-weight: var(--vit-weight-light);
		line-height: 1.2;
	}

	h1 {
		margin: 0 0 1rem;
		font-size: var(--vit-type-h2);
		font-weight: var(--vit-weight-medium);
		line-height: 1.2;
		color: var(--color-navy);
	}

	/* The opening paragraph, in the story's own narrow measure. */
	.excerpt {
		margin: 0;
		max-width: 19.0625rem;
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-thin);
		line-height: 1.2;
	}

	/* The preview's column is as tall as the story, so its sticky frame has
	   the whole story to travel. */
	aside {
		align-self: stretch;
	}

	@media (max-width: 900px) {
		.project {
			grid-template-columns: 1fr;
			gap: var(--space-4);
		}

		.back {
			position: static;
			margin: 0;
		}

		.story {
			max-width: none;
			padding-inline-end: 0;
		}

		/* On its side it would take a row of its own height; lay it flat. */
		.back :global(.vertical-label) {
			writing-mode: horizontal-tb;
			transform: none;
		}
	}
</style>
