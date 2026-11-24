// Sample domain data for stories AND component tests — excluded from the
// published tarball. Shared so a shape change breaks one fixture, not one per
// consumer.
import { PAGE_COPY_KEYS, type PageCopy, type PageId, type PageMedia } from './content/pages.js';
import type {
	CollaboratorData,
	CommentThreadData,
	DocumentData,
	JobOpeningData,
	MilestoneData,
	PageItemData,
	TimelineAreaData,
	ProjectArticleData,
	ProjectCardData,
	ReactionSummary,
	TeamMemberData,
	ThemeData,
	WeeklyArticleData,
	WeeklyCardData
} from './content/types.js';
import type { StoryBlock } from './content/story.js';
import type { WeeklyListServerData } from './utils/weekly-list-contract.js';

export const sampleWeekly: WeeklyCardData = {
	id: 12,
	number: 12,
	slug: 'el-planeta-enmig-d-una-galaxia',
	publishedOn: '2026-08-10',
	title: 'El planeta enmig d’una galàxia',
	excerpt:
		'Si la Terra fos una llentia, on cauria Neptú? Un exercici d’escala per entendre com de buit és el sistema solar.',
	imageUrl: '/images/placeholders/square.svg'
};

export const sampleProject: ProjectCardData = {
	id: 1,
	slug: 'air-quality-life-index',
	kind: 'collaboration',
	publishedOn: '2026-03-02',
	title: 'Air Quality Life Index',
	excerpt:
		'Visualització interactiva de l’impacte de la qualitat de l’aire en l’esperança de vida.',
	imageUrl: '/images/placeholders/wide.svg',
	externalUrl: null,
	hasStory: true,
	partner: 'Col·laboració amb la Universitat de Chicago',
	images: [
		{ url: '/images/placeholders/wide.svg', href: null, label: null },
		{ url: '/images/placeholders/square.svg', href: null, label: null },
		{ url: '/images/placeholders/wide.svg', href: null, label: null }
	]
};

export const sampleMember: TeamMemberData = {
	slug: 'nuria-serra',
	name: 'Núria Serra',
	role: 'Directora de dades',
	bio: 'Especialista en periodisme de dades i visualització de la informació pública.',
	photoUrl: '/images/placeholders/portrait.svg',
	isBoard: false
};

/**
 * Seven featured members with their figure settings set, the way the team
 * page's mockup scatters them. `sampleMember` above deliberately sets none,
 * so the defaults stay exercised.
 */
export const sampleTeam: TeamMemberData[] = [
	{ ...sampleMember, photoUrl: '/images/placeholders/cutout.svg', figureLegs: 'walking' },
	{
		...sampleMember,
		slug: 'pere-vidal',
		name: 'Pere Vidal',
		role: 'Editor',
		photoUrl: '/images/placeholders/cutout.svg',
		figureLegs: 'step',
		figureOffset: 40,
		figureSize: 110
	},
	{
		...sampleMember,
		slug: 'joana-mas',
		name: 'Joana Mas',
		role: 'Dissenyadora',
		photoUrl: '/images/placeholders/portrait.svg',
		figureHead: 'circle',
		figureLabelSide: 'left',
		figureLabelAlign: 'bottom',
		figureOffset: 120,
		figureSize: 95
	},
	{
		...sampleMember,
		slug: 'marc-roca',
		name: 'Marc Roca',
		role: 'Desenvolupador',
		photoUrl: '/images/placeholders/cutout.svg',
		figureArms: 'one-bent',
		figureLegs: 'walking',
		figureHeadScale: 115
	},
	{
		...sampleMember,
		slug: 'laia-font',
		name: 'Laia Font',
		role: 'Periodista',
		photoUrl: '',
		figureHead: 'drawn',
		figureHeadShape: 'cup',
		figureArms: 'raised',
		figureLegs: 'stride',
		figureLabelSide: 'left',
		figureLabelAlign: 'bottom',
		figureOffset: 80,
		figureSize: 85
	},
	{
		...sampleMember,
		slug: 'anna-serra',
		name: 'Anna Serra',
		role: 'Analista',
		photoUrl: '/images/placeholders/cutout.svg',
		figureLegs: 'kneel',
		figureOffset: 60
	},
	{
		...sampleMember,
		slug: 'oriol-pla',
		name: 'Oriol Pla',
		role: 'President',
		photoUrl: '/images/placeholders/cutout.svg',
		figureLabelSide: 'left',
		figureLabelAlign: 'bottom',
		figureOffset: 100,
		figureSize: 105
	}
];

export const sampleMilestones: MilestoneData[] = [
	{
		id: 1,
		occurredOn: '2024-02-12',
		category: 'foundation',
		title: 'Neix la Fundació VIT',
		body: 'Es constitueix la fundació amb la missió de fer transparent la informació pública.',
		imageUrls: ['/images/placeholders/photo-strip.svg'],
		linkUrl: null
	},
	{
		id: 2,
		occurredOn: '2025-06-03',
		category: 'education',
		title: 'Primer taller de dataviz a instituts',
		body: null,
		imageUrls: [],
		linkUrl: 'https://example.org'
	},
	{
		id: 3,
		occurredOn: '2026-01-20',
		category: 'lab',
		title: 'Llancem el laboratori de dades obertes',
		body: 'Un espai per prototipar visualitzacions amb dades públiques.',
		imageUrls: [],
		linkUrl: null
	},
	{
		id: 4,
		occurredOn: '2026-04-08',
		category: 'tools',
		title: 'Publiquem la primera eina oberta',
		body: null,
		imageUrls: ['/images/placeholders/square.svg'],
		linkUrl: null
	}
];

/**
 * The /timeline rail's set: three years, the three kinds and one entry with
 * none, a place, a month-only and a year-only date, and one entry about a
 * project (both of its links) beside one with a plain `linkUrl`.
 */
export const sampleTimeline: MilestoneData[] = [
	{
		id: 11,
		occurredOn: '2026-11-05',
		category: 'education',
		kind: 'appearance',
		location: 'Bolonya, Itàlia',
		title: 'Xerrada a Visualizing Climate 2026',
		body: 'Vam explicar la col·laboració amb l’Air Quality Life Index.',
		imageUrls: ['/images/placeholders/photo-strip.svg', '/images/placeholders/square.svg'],
		linkUrl: 'https://example.org/visualizing-climate'
	},
	{
		id: 12,
		occurredOn: '2026-10-28',
		category: 'lab',
		kind: 'passion',
		title: 'TresCincuenta.es',
		body: 'El repartiment dels escons, província a província.',
		imageUrls: ['/images/placeholders/square.svg'],
		linkUrl: null,
		project: {
			id: 3,
			title: 'TresCincuenta',
			externalUrl: 'https://trescincuenta.example.org',
			storyPath: '/what-we-do/trescincuenta'
		}
	},
	{
		id: 13,
		occurredOn: '2026-04-01',
		datePrecision: 'month',
		category: 'tools',
		kind: 'collaboration',
		title: 'Climate Disclosure Explorer',
		body: null,
		imageUrls: [],
		linkUrl: null
	},
	{
		id: 14,
		occurredOn: '2025-01-01',
		datePrecision: 'year',
		category: 'education',
		kind: 'appearance',
		location: 'Barcelona',
		title: 'Hackathon: humans in the loop',
		body: null,
		imageUrls: [],
		linkUrl: null
	},
	{
		id: 15,
		occurredOn: '2024-02-12',
		category: 'foundation',
		title: 'Neix la Fundació VIT',
		body: 'Es constitueix la fundació.',
		imageUrls: [],
		linkUrl: null
	}
];

/** The home timeline's three areas, with the collage sizes the mock shows. */
export const sampleAreas: TimelineAreaData[] = [
	{
		id: 1,
		category: 'lab',
		href: null,
		title: 'Laboratori',
		body: 'Prototipem visualitzacions amb dades públiques i les publiquem perquè **qualsevol** les pugui reutilitzar.',
		images: [
			{
				url: '/images/placeholders/wide.svg',
				href: '/what-we-do/air-quality-life-index',
				label: 'Air Quality Life Index'
			},
			{ url: '/images/placeholders/square.svg', href: 'https://example.org/story', label: null },
			{ url: '/images/placeholders/portrait.svg', href: null, label: null },
			{ url: '/images/placeholders/photo-strip.svg', href: null, label: null }
		]
	},
	{
		id: 2,
		category: 'education',
		href: null,
		title: 'Educació',
		body: 'Tallers a instituts i universitats per llegir el món amb dades.',
		images: [
			{ url: '/images/placeholders/photo-strip.svg', href: null, label: null },
			{ url: '/images/placeholders/square.svg', href: null, label: null },
			{ url: '/images/placeholders/wide.svg', href: null, label: null }
		]
	},
	{
		id: 3,
		category: 'tools',
		href: null,
		title: 'Eines',
		body: 'Programari obert per a redaccions i administracions.',
		images: []
	},
	{
		id: 4,
		category: null,
		href: '/what-we-do/observatori',
		title: 'Observatori',
		body: 'Una secció que no és cap categoria de la cronologia: enllaça on diu.',
		images: []
	}
];

export const sampleJobs: JobOpeningData[] = [
	{
		slug: 'dataviz-developer',
		title: 'Desenvolupador/a de visualització de dades',
		description: 'Busquem una persona per construir visualitzacions interactives amb Svelte i D3.',
		postedOn: '2026-07-15'
	}
];

/** A member as the team page's portrait draws them: on a tile, with something to say. */
export const samplePortraitMember: TeamMemberData = {
	...sampleMember,
	photoUrl: '/images/placeholders/cutout.svg',
	tile: 'quarter-magenta',
	quote: 'Les dades públiques són de tothom.'
};

/** The who-we-are page's own pictures, one list per declared slot. */
export const sampleWhoWeAreMedia: PageMedia<'who-we-are'> = {
	collaborators: [
		{ url: '/images/placeholders/wide.svg', href: null, label: null },
		{ url: '/images/placeholders/portrait.svg', href: null, label: null }
	]
};

export const sampleCollaborators: CollaboratorData[] = [
	{ personName: 'Joan Ribas', affiliation: 'Universitat de Barcelona', url: 'https://example.org' },
	{ personName: 'Marta Vidal', affiliation: 'Institut Català d’Estadística', url: null }
];

/**
 * One page's copy, every declared key filled with a string that NAMES the
 * key — so a page test can assert that `hero_title` rendered where the hero
 * title goes, and a misrouted block reads as its own key. `PAGE_COPY_KEYS`
 * drives it: a key added there is present here without an edit.
 */
export function samplePageCopy<P extends PageId>(page: P): PageCopy<P> {
	return Object.fromEntries(
		PAGE_COPY_KEYS[page].map((key: string) => [key, `Copy ${page} ${key}`])
	) as PageCopy<P>;
}

export const sampleProjectArticle: ProjectArticleData = {
	...sampleProject,
	body: 'Un projecte amb història.\n\n## Context\n\nEl segon bloc.',
	previewImageUrl: '/images/placeholders/wide.svg',
	externalUrl: 'https://aqli.example.org/index',
	story: []
};

/** A mixed story: text, a figure with its caption, a pair, an empty block an editor has yet to fill. */
export const sampleStory: StoryBlock[] = [
	{ type: 'text', text: 'Vam començar amb una pregunta.\n\n## Els esbossos\n\nPaper i llapis.' },
	{
		type: 'figure',
		images: [{ url: '/images/placeholders/portrait.svg' }],
		caption: 'El primer esbós del gràfic.',
		layout: 'left'
	},
	{
		type: 'figure',
		images: [
			{ url: '/images/placeholders/portrait.svg' },
			{ url: '/images/placeholders/cutout.svg' },
			{ url: '/images/placeholders/wide.svg' }
		],
		caption: null,
		layout: 'pair'
	},
	{ type: 'text', text: '' },
	{ type: 'text', text: 'I així va quedar.' }
];

/** The same project once its story is written: the body stays, and is no longer what the page reads. */
export const sampleProjectStory: ProjectArticleData = {
	...sampleProjectArticle,
	story: sampleStory
};

export const sampleWeeklyArticle: WeeklyArticleData = {
	...sampleWeekly,
	body: 'La Terra és una llentia.\n\nNeptú cau lluny.',
	instagramUrl: 'https://instagram.com/p/abc',
	sources: [
		{ label: 'NASA', url: 'https://nasa.example/planets' },
		{ label: 'ESA', url: 'https://esa.example/solar' }
	]
};

export const sampleThemes: ThemeData[] = [
	{ id: 1, slug: 'ciencia', name: 'Ciència', imageUrl: '/images/placeholders/square.svg' },
	{ id: 2, slug: 'salut', name: 'Salut', imageUrl: '/images/placeholders/portrait.svg' },
	{ id: 3, slug: 'medi-ambient', name: 'Medi ambient', imageUrl: '/images/placeholders/wide.svg' },
	{ id: 4, slug: 'altres', name: 'Altres', imageUrl: null }
];

/** The weeklies index as its server load renders it: one page, no filters. */
export const sampleWeeklyListServer: WeeklyListServerData = {
	weeklies: [sampleWeekly, { ...sampleWeekly, id: 11, number: 11, slug: 'onze', title: 'Onze' }],
	total: 2,
	page: 1,
	pageSize: 12,
	query: { q: '', theme: null, sort: 'desc' }
};

export const sampleReactions: ReactionSummary[] = [
	{ reaction: 'like', count: 3, mine: false },
	{ reaction: 'love', count: 1, mine: true },
	{ reaction: 'clap', count: 0, mine: false }
];

export const sampleComments: CommentThreadData[] = [
	{
		id: 1,
		displayName: 'Anna',
		body: 'Quina passada.',
		createdAt: '2026-08-11T10:00:00Z',
		reactions: [],
		replies: []
	}
];

/** A mission's three points: a shape, a title and a paragraph each (`FeatureList`, `marker`). */
export const sampleMissionItems: PageItemData[] = [
	{
		id: 1,
		label: null,
		marker: 'square-magenta',
		title: 'Alfabetització visual i de dades',
		body: 'Ensenyem a llegir i a fer gràfics, perquè les dades siguin de tothom.',
		highlight: null,
		href: null
	},
	{
		id: 2,
		label: null,
		marker: 'quarter-navy',
		title: 'Més transparència en les dades públiques',
		body: 'Obrim les dades que ja són públiques i les fem **comprensibles**.',
		highlight: null,
		href: null
	},
	{
		id: 3,
		label: null,
		marker: 'disc-cream',
		title: 'Referent de bones pràctiques',
		body: 'Publiquem com treballem perquè altres ho puguin repetir.',
		highlight: null,
		href: '/transparency'
	}
];

/** Services: a word down the edge, a sentence and its highlighted example (`rail`). */
export const sampleServiceItems: PageItemData[] = [
	{
		id: 11,
		label: 'Empower',
		marker: null,
		title: null,
		body: 'Formem els vostres equips i comunitats per analitzar i visualitzar dades.',
		highlight: 'Programes amb Observable per a municipis o escoles.',
		href: null
	},
	{
		id: 12,
		label: 'Visualize',
		marker: null,
		title: null,
		body: 'Convertim conjunts de dades complexos en visualitzacions a mida.',
		highlight: 'Pressupostos municipals com a eines interactives.',
		href: null
	}
];

/** A page's calls to action: a title and a destination each (`links`). */
export const sampleActionItems: PageItemData[] = [
	{
		id: 21,
		label: null,
		marker: null,
		title: 'Llegeix els **estatuts**',
		body: null,
		highlight: null,
		href: '/legal'
	},
	{
		id: 22,
		label: null,
		marker: null,
		title: 'Dona’ns suport a **Patreon**',
		body: null,
		highlight: null,
		href: 'https://example.org/patreon'
	}
];

/** /transparency's financial reports: a few lines per category, one of them with no file. */
export const sampleDocuments: DocumentData[] = [
	{
		id: 31,
		category: 'agreement',
		title: 'Conveni amb la Fundació UdG per al màster en eines visuals',
		url: 'https://example.org/docs/conveni-udg.pdf',
		signedOn: '2025-09-01'
	},
	{
		id: 32,
		category: 'agreement',
		title: 'Conveni de col·laboració amb l’Asociación Economía de la Salud',
		url: null,
		signedOn: null
	},
	{
		id: 33,
		category: 'grant',
		title: 'Ajut de la National Geographic Society per a la plataforma Photocamp',
		url: 'https://example.org/docs/ajut-natgeo.pdf',
		signedOn: '2025-04-12'
	},
	{
		id: 34,
		category: 'contract',
		title: 'Contracte de serveis amb la Universitat de Girona per a MPAth',
		url: 'https://example.org/docs/contracte-udg.pdf',
		signedOn: '2026-01-20'
	}
];
