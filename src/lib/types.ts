/**
 * Content types. Keep these in sync with static/admin/config.yml.
 */

/** A link button. Optional CMS objects may arrive empty, so check both fields. */
export interface Cta {
	label?: string;
	href?: string;
}

/** Hero: photo banner with heading, buttons and a "next event" card. */
export interface HeroBlock {
	type: 'hero';
	eyebrow?: string;
	heading: string;
	lede?: string;
	image?: string;
	primaryCta?: Cta | null;
	secondaryCta?: Cta | null;
	/** Shown as typed. When `label` and `kicker` are both empty, `calendarEvent` is shown instead. */
	nextEvent?: {
		/** YYYY-MM-DD */
		date?: string;
		label?: string;
		kicker?: string;
	} | null;
	/** Added on the server: the next "event" entry from the school calendars. */
	calendarEvent?: CalendarEntry | null;
}

/** Two columns: heading, markdown text and button beside an image with an optional badge. */
export interface TextImageBlock {
	type: 'textImage';
	anchor?: string;
	eyebrow?: string;
	heading: string;
	/** Part of `heading` to mark with the accent highlight. */
	highlight?: string;
	body?: string;
	cta?: Cta | null;
	image?: string;
	imageAlt?: string;
	imagePosition?: 'left' | 'right';
	badge?: {
		value?: string;
		label?: string;
	} | null;
}

export interface FeatureCard {
	image?: string;
	imageAlt?: string;
	title: string;
	text?: string;
	href?: string;
	highlight?: boolean;
}

/** Heading with a row of image cards. */
export interface FeatureCardsBlock {
	type: 'featureCards';
	anchor?: string;
	eyebrow?: string;
	heading?: string;
	numbered?: boolean;
	cards: FeatureCard[];
}

export interface QuickLink {
	title: string;
	text?: string;
	href: string;
	highlight?: boolean;
}

/** Heading with a grid of clickable link cards. */
export interface QuickLinksBlock {
	type: 'quickLinks';
	anchor?: string;
	eyebrow?: string;
	heading?: string;
	links: QuickLink[];
}

export interface CtaPanelColumn {
	title: string;
	text?: string;
	button?: (Cta & { style?: 'outline' | 'dark' }) | null;
}

/** Coloured panel: heading plus up to three columns of text and buttons. */
export interface CtaPanelBlock {
	type: 'ctaPanel';
	anchor?: string;
	tone?: 'accent' | 'soft';
	eyebrow?: string;
	heading: string;
	columns?: CtaPanelColumn[];
}

export interface FaqItem {
	question: string;
	/** Markdown. */
	answer: string;
	open?: boolean;
}

/** Expanding questions and answers, with an optional contact box. */
export interface FaqBlock {
	type: 'faq';
	anchor?: string;
	eyebrow?: string;
	heading?: string;
	contact?: {
		title?: string;
		text?: string;
		button?: Cta | null;
	} | null;
	items: FaqItem[];
}

export type CalendarStatus = 'event' | 'noSchool' | 'pizza' | 'storyCorner' | 'note';

export interface CalendarEntry {
	/** YYYY-MM-DD */
	date: string;
	/** YYYY-MM-DD, inclusive. Optional. */
	endDate?: string;
	status: CalendarStatus;
	/** Optional in the CMS (it can't require it per type). When empty, the type's name is shown. */
	title?: string;
}

/** A school year from src/content/calendars. */
export interface SchoolYear {
	slug: string;
	title: string;
	/** YYYY-MM-DD */
	firstDay: string;
	/** YYYY-MM-DD */
	lastDay: string;
	entries: CalendarEntry[];
}

/** Interactive school calendar. `calendar` is the slug of a school year. */
export interface CalendarBlock {
	type: 'calendar';
	anchor?: string;
	eyebrow?: string;
	heading: string;
	calendar: string;
	labels?: Partial<Record<'schoolDay' | CalendarStatus, string>>;
	emptyText?: string;
	note?: string;
	/** Added on the server: the referenced school year. */
	schoolYear?: SchoolYear | null;
	/** Added on the server: today's date in Toronto (YYYY-MM-DD), so SSR and hydration agree. */
	today?: string;
}

/** Rich text block: markdown body. */
export interface RichTextBlock {
	type: 'richText';
	body: string;
}

/** Union of every Page Builder block. Add new block interfaces here. */
export type Block =
	| HeroBlock
	| TextImageBlock
	| FeatureCardsBlock
	| QuickLinksBlock
	| FaqBlock
	| CtaPanelBlock
	| CalendarBlock
	| RichTextBlock;

export type BlockType = Block['type'];

export interface Page {
	slug: string;
	title: string;
	description?: string;
	blocks: Block[];
}

export interface NavLink {
	label: string;
	href: string;
}

export interface FooterSettings {
	dark?: boolean;
	anchor?: string;
	title?: string;
	description?: string;
	columns?: {
		heading: string;
		/** A line is plain text unless it has an href. */
		items?: { label: string; href?: string }[];
	}[];
	/** `{year}` is replaced with the current year. */
	copyright?: string;
}

export interface SiteSettings {
	siteTitle: string;
	logo?: string;
	nav: NavLink[];
	navCta?: Cta | null;
	footer?: FooterSettings | null;
}
