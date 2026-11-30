// Type-only and erased at compile time, so the config ↔ edit type cycle is
// harmless — edit/types.js imports Locale from here the same way.
import type { EditDescriptor } from '../edit/types.js';
import type { EditMessages } from './edit-messages.js';

/**
 * The site's locales and their canonical member. Fixed rather than generic:
 * `ca` is load-bearing — it is the required key of every localized column
 * (see LocalizedText in ../edit/types.js) and the fallback `localize()`
 * resolves to — so widening the set is a deliberate package change, not a
 * consumer option.
 */
export const LOCALES = ['ca', 'en', 'es'] as const;
export type Locale = (typeof LOCALES)[number];
/**
 * Declared as the LITERAL, not widened to `Locale`. `Exclude<Locale, typeof
 * BASE_LOCALE>` is how a host names "the locales that are not canonical" —
 * the set a translations editor fills from the canonical one — and the
 * annotation threw that away, resolving it to `never`. A consumer that wants
 * the wide type can still write `const l: Locale = BASE_LOCALE`.
 */
export const BASE_LOCALE = 'ca' satisfies Locale;

/** One primary-navigation entry, rendered by Nav and repeated by Footer. */
export interface SiteLink {
	/** Present only where the nav is editable — structural ops need identity. */
	id?: string | number;
	href: string;
	label: string;
	/** The row's sort_order, for the CMS's order panel row. */
	order?: number;
}

/**
 * The strings the components render, as message *functions* so the app's
 * i18n runtime resolves the active locale at call time. The shape is a
 * structural subset of a Paraglide `messages` module — an app that compiles
 * these keys can pass its `m` object wholesale.
 *
 * Keys consumed only through this package still count as used: an app
 * pruning its message catalogue must keep every key named here.
 */
export interface UiMessages {
	common_readMore(): string;
	pagination_label(): string;
	pagination_previous(): string;
	pagination_next(): string;
	pagination_status(params: { page: number; pages: number }): string;
	share_label(): string;
	share_copyLink(): string;
	share_copied(): string;
	form_error_generic(): string;
	form_error_rateLimited(): string;
	form_error_unauthenticated(): string;
	form_error_forbidden(): string;
	form_error_unavailable(): string;
	weeklie_number(params: { number: number }): string;
	weeklies_sortLabel(): string;
	weeklies_sortDesc(): string;
	weeklies_sortAsc(): string;
	timeline_label(): string;
	nav_mainLabel(): string;
	nav_home(): string;
	nav_menuLabel(): string;
	account_navLabel(): string;
	lang_switcherLabel(): string;
	footer_rights(): string;
	/** The foundation's name beside the mark in the footer, with `**bold**` runs. */
	footer_name(): string;
	jobs_empty(): string;
	jobs_newsletterNudge(): string;
	login_title(): string;
	login_emailLabel(): string;
	login_passwordLabel(): string;
	login_submit(): string;
	login_divider(): string;
	login_magicLinkSubmit(): string;
	login_magicLinkSuccess(): string;
	login_googleSubmit(): string;
	login_error_invalidCredentials(): string;
	signup_title(): string;
	signup_nameLabel(): string;
	signup_passwordLabel(): string;
	signup_newsletterLabel(): string;
	signup_submit(): string;
	signup_success(): string;
	signup_termsPre(): string;
	signup_termsLink(): string;
	auth_tabsLabel(): string;
	auth_legalNotePre(): string;
	account_nameHeading(): string;
	account_nameLabel(): string;
	account_nameSubmit(): string;
	account_nameSuccess(): string;
	account_newsletterHeading(): string;
	account_newsletterStatusOn(params: { email: string }): string;
	account_newsletterStatusOff(): string;
	account_newsletterSubscribe(): string;
	account_newsletterUnsubscribe(): string;
	account_newsletterSuccessOn(): string;
	account_newsletterSuccessOff(): string;
	account_dataHeading(): string;
	account_dataDescription(): string;
	account_dataDownload(): string;
	account_logout(): string;
	account_deleteHeading(): string;
	account_deleteWarning(): string;
	account_deleteConfirmLabel(): string;
	account_deleteSubmit(): string;
	account_error_unavailable(): string;
	newsletter_title(): string;
	newsletter_intro(): string;
	/** The privacy line under the newsletter's way in. */
	newsletter_privacy(): string;
	newsletter_promptLoggedOut(): string;
	newsletter_subscribedNote(): string;
	comments_title(): string;
	comments_empty(): string;
	comments_bodyLabel(): string;
	comments_submit(): string;
	comments_replyLabel(): string;
	comments_replySubmit(): string;
	comments_loginPrompt(): string;
	comments_loginLink(): string;
	comments_signupLink(): string;
	/**
	 * OPTIONAL — the login/signup destinations, added after the catalogs these
	 * components first shipped with. A host without the keys keeps the
	 * built-in /login and /signup paths, byte-identically.
	 */
	comments_loginLinkHref?(): string;
	comments_signupLinkHref?(): string;
	reaction_like(): string;
	reaction_love(): string;
	reaction_clap(): string;
	reactions_groupLabel(): string;
	contact_categoryLabel(): string;
	contact_nameLabel(): string;
	contact_emailLabel(): string;
	contact_messageLabel(): string;
	contact_submit(): string;
	contact_success(): string;
	contact_invalid(): string;
	contact_category_collaborate(): string;
	contact_category_event(): string;
	contact_category_press(): string;
	contact_category_brand(): string;
	contact_category_other(): string;
	category_foundation(): string;
	category_lab(): string;
	category_education(): string;
	category_collaboration(): string;
	category_press(): string;
	category_tools(): string;
	/** The splash hero's «Scroll» hint under the mouse icon. */
	hero_scrollHint(): string;
	/** Accessible name of the home page's area timeline (the scrolly). */
	timeline_areasLabel(): string;
	/** «To our **{area} timeline**», the link under each area's paragraph; may carry `**` runs. */
	timeline_toArea(params: { area: string }): string;
	/** «To our full timeline →», the scrolly's closing link (paired with `common_seeAllHref`). */
	timeline_toFull(): string;
	/** «To the {project} project», the mask over a collage picture that leads to one. */
	timeline_toProject(params: { project: string }): string;
	/**
	 * The wording the PAGE MODULES read (`components/pages/*`), REQUIRED like
	 * every key but the *Href pair above.
	 *
	 * ⚠ Adding them was a compile-break for any host whose `messages` object
	 * lacked one — `messages` is all-or-nothing (see ./messages.js), so a
	 * catalog that compiled against 0.24 stops compiling here rather than
	 * rendering a hole. Both hosts already carried every key (the website's
	 * Paraglide catalog, vit-brain's `ui_messages` table) because the nine
	 * route files read them by hand before the pages moved in; the only thing
	 * that changed is that the package now names what it reads. The four
	 * `*Href` keys are destinations edited as wording (fndvit-website#11) —
	 * a link's text and address are one editorial gesture, so both are keys.
	 */
	nav_whoWeAre(): string;
	/** The word between a collaborator and what they collaborated in: «Ada **in** World water map». */
	collaborators_in(): string;
	nav_whatWeDo(): string;
	nav_getInvolved(): string;
	nav_weeklies(): string;
	common_seeAll(): string;
	common_seeAllHref(): string;
	cta_meetTeam(): string;
	cta_meetTeamHref(): string;
	cta_contactUs(): string;
	cta_contactUsHref(): string;
	weeklies_searchPlaceholder(): string;
	weeklies_exploreOne(): string;
	/** The home page's «Go to **weeklies**» link, with `**bold**` runs, and where it goes. */
	weeklies_go(): string;
	weeklies_goHref(): string;
	weeklies_filterLabel(): string;
	weeklies_searchResultsLabel(): string;
	weeklies_loadError(): string;
	weeklies_empty(): string;
	timeline_searchPlaceholder(): string;
	timeline_filterLabel(): string;
	timeline_empty(): string;
	/**
	 * The /timeline page (`TimelinePage`): the three chips, the format switch
	 * and its two options, the year scrubber's name, and the two links under
	 * an entry that is about a project. `timeline_goToProject` may carry `**`
	 * runs around the project's name, like `timeline_toProject`.
	 */
	milestone_kind_collaboration(): string;
	milestone_kind_passion(): string;
	milestone_kind_appearance(): string;
	/** /transparency's document title: the page has no single heading of its own. */
	nav_transparency(): string;
	/** The three columns of /transparency's financial reports, named in the plural. */
	document_category_agreement(): string;
	document_category_grant(): string;
	document_category_contract(): string;
	timeline_formatLabel(): string;
	timeline_formatExpanded(): string;
	timeline_formatShort(): string;
	timeline_yearsLabel(): string;
	timeline_goToProject(params: { project: string }): string;
	timeline_behindTheScenes(): string;
	back_label(): string;
	/**
	 * /what-we-do's links, each a sentence with `**bold**` runs (`ArrowLink`,
	 * and the mask over a passion project's picture): to a project's own
	 * story, to the project itself on its own site, and the two «See all»
	 * under the groups. Where the last two LEAD is not wording — it is
	 * `PROJECT_SEE_ALL_HREF`, the timeline filtered by the kind.
	 */
	projects_behindTheScenes(): string;
	projects_toProject(): string;
	projects_seeAllCollaborations(): string;
	projects_seeAllPassion(): string;
	/**
	 * A project's own page: the line over its title, and the way back up the
	 * page's left edge — a sentence with a `**bold**` run, set on its side
	 * (`VerticalLabel`).
	 */
	projects_storyKicker(): string;
	projects_backToWhatWeDo(): string;
	weeklie_sources(): string;
	weeklie_keepExploring(): string;
	/**
	 * Editorial state, as the panel's `flag` rows word it: a card's
	 * published/draft pair, an opening's open/closed pair. Catalog keys rather
	 * than editor strings because the CMS edits them per locale like any other
	 * wording — and required, like every key but the *Href pair, because
	 * `messages` is all-or-nothing (see ./messages.js).
	 */
	status_published(): string;
	status_draft(): string;
	status_open(): string;
	status_closed(): string;
}

/**
 * The catalog keys whose message takes NO parameters — the only ones edit
 * mode may offer as text, inline or in a panel: editing the RENDERED text of
 * a parameterized message (`pagination_status`, `weeklie_number`) would
 * overwrite its template with one interpolation. Derived from the message
 * signatures, so the rule is checked where a key is named; the optional
 * *Href pair qualifies like any other zero-argument message.
 */
export type ParameterlessKey = {
	[K in keyof UiMessages]-?: NonNullable<UiMessages[K]> extends () => string ? K : never;
}[keyof UiMessages];

/** The complement: keys whose message interpolates something. */
export type ParameterizedKey = Exclude<keyof UiMessages, ParameterlessKey>;

/**
 * A key a chrome PROPERTY may name: any string but one of the package's own
 * parameterized keys. Wider than `ParameterlessKey` on purpose — the site's
 * catalog has wording the components never render themselves (a search
 * placeholder is the host's), and that key the host vouches for; the
 * package refuses only what it can check.
 */
export type NotParameterized<K extends string> = K extends ParameterizedKey ? never : K;

/**
 * Everything the components read from their host app, resolved. Apps provide
 * a partial (`UiConfigInput`) through UiProvider; components read this
 * through `getUiConfig()`, which fills the gaps with identity/Catalan
 * defaults so the package renders standalone (stories, tests, previews).
 *
 * `locale()` and `url()` are function reads, not snapshots, so the provider's
 * reactive sources (an i18n runtime, the router's current URL) flow through:
 * a provider that passes a captured value freezes locale switching and
 * current-page highlighting.
 */
export interface UiConfig {
	/** Resolve a canonical internal path to a final href (e.g. locale prefixing). */
	href(path: string, options?: { locale?: Locale }): string;
	/** The locale being rendered. Reactive read. */
	locale(): Locale;
	locales: readonly Locale[];
	/** The URL being rendered, when the app has a router to ask. Reactive read. */
	url(): URL | undefined;
	/** Canonical (de-localized) pathname of a URL, for current-page checks. */
	canonicalPathname(url: URL): string;
	/** Appended to document titles and shown as the wordmark. */
	siteName: string;
	messages: UiMessages;
	/**
	 * The editor chrome's own strings (status announcements, panel wording) —
	 * resolved, Catalan by default. NOT part of `messages`: see
	 * `./edit-messages.js` for why the two catalogs must not mix.
	 */
	editMessages: EditMessages;
	/**
	 * Edit descriptor for one of THIS config's message strings, by catalog
	 * key — the interface-wording half of edit mode. Optional and undefined by
	 * default, so a read-only app (and every story/test) renders the messages
	 * as plain text. A CMS-shaped host supplies it alongside an EditAdapter.
	 * The key type is the rule: only a `ParameterlessKey` may edit as text.
	 */
	messageEdit?: (key: ParameterlessKey) => EditDescriptor | undefined;
}

/** What an app hands UiProvider: any subset; the rest keeps package defaults. */
export interface UiConfigInput {
	href?: UiConfig['href'];
	locale?: UiConfig['locale'];
	locales?: readonly Locale[];
	url?: UiConfig['url'];
	canonicalPathname?: UiConfig['canonicalPathname'];
	siteName?: string;
	messages?: UiMessages;
	editMessages?: EditMessages;
	messageEdit?: UiConfig['messageEdit'];
}
