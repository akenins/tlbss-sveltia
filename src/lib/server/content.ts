import { nextCalendarEvent, torontoToday } from '#lib/calendar.ts';
import type { Block, Page, SchoolYear, SiteSettings } from '#lib/types.ts';

/**
 * Content is read from the JSON files Sveltia CMS writes into src/content.
 * The files are bundled at build time, so a content change (a commit from the
 * CMS) is published by rebuilding/redeploying the site.
 */

type PageFile = Omit<Page, 'slug'>;

const pageFiles = import.meta.glob<PageFile>('/src/content/pages/*.json', {
	eager: true,
	import: 'default'
});

const calendarFiles = import.meta.glob<Omit<SchoolYear, 'slug'>>(
	'/src/content/calendars/*.json',
	{ eager: true, import: 'default' }
);

const settingsFile = import.meta.glob<SiteSettings>('/src/content/settings/site.json', {
	eager: true,
	import: 'default'
});

export const HOME_SLUG = 'home';

function slugFromPath(path: string): string {
	return path.split('/').pop()!.replace(/\.json$/, '');
}

const pages: Map<string, Page> = new Map(
	Object.entries(pageFiles).map(([path, data]) => {
		const slug = slugFromPath(path);
		return [slug, { slug, ...data, blocks: data.blocks ?? [] }];
	})
);

const calendars: Map<string, SchoolYear> = new Map(
	Object.entries(calendarFiles).map(([path, data]) => {
		const slug = slugFromPath(path);
		return [slug, { slug, ...data, entries: data.entries ?? [] }];
	})
);

export function getCalendar(slug: string): SchoolYear | undefined {
	return calendars.get(slug);
}

/** Attaches data that blocks reference by id (e.g. a calendar's school year). */
function resolveBlock(block: Block): Block {
	if (block.type === 'calendar') {
		return { ...block, schoolYear: getCalendar(block.calendar) ?? null, today: torontoToday() };
	}
	if (block.type === 'hero') {
		return { ...block, calendarEvent: nextCalendarEvent([...calendars.values()], torontoToday()) };
	}
	return block;
}

export function getPage(slug: string): Page | undefined {
	const page = pages.get(slug);
	return page && { ...page, blocks: page.blocks.map(resolveBlock) };
}

export function getAllPages(): Page[] {
	return [...pages.keys()].map((slug) => getPage(slug)!);
}

export function getSiteSettings(): SiteSettings {
	const settings = Object.values(settingsFile)[0];
	return { ...settings, siteTitle: settings?.siteTitle ?? '', nav: settings?.nav ?? [] };
}
