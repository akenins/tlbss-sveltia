import type { CalendarEntry, SchoolYear } from '#lib/types.ts';

/*
 * Date helpers for the school calendar. Dates are plain `YYYY-MM-DD` strings
 * and all arithmetic is done in UTC, so results never shift with the
 * visitor's or server's timezone.
 */

export const LV_MONTHS = [
	'Janvāris',
	'Februāris',
	'Marts',
	'Aprīlis',
	'Maijs',
	'Jūnijs',
	'Jūlijs',
	'Augusts',
	'Septembris',
	'Oktobris',
	'Novembris',
	'Decembris'
];

/** Monday-first weekday initials. */
export const LV_WEEKDAYS = ['P', 'O', 'T', 'C', 'Pk', 'S', 'Sv'];

const pad = (n: number) => String(n).padStart(2, '0');

export function isoDate(year: number, monthIndex: number, day: number): string {
	return `${year}-${pad(monthIndex + 1)}-${pad(day)}`;
}

function toUtc(date: string): Date {
	const [y, m, d] = date.split('-').map(Number);
	return new Date(Date.UTC(y, m - 1, d));
}

function fromUtc(date: Date): string {
	return isoDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

export function isValidDate(date: string | undefined): date is string {
	return Boolean(date && /^\d{4}-\d{2}-\d{2}$/.test(date) && !isNaN(toUtc(date).getTime()));
}

export function isSaturday(date: string): boolean {
	return toUtc(date).getUTCDay() === 6;
}

/** Today's date at the school (America/Toronto) as YYYY-MM-DD. */
export function torontoToday(now = new Date()): string {
	return new Intl.DateTimeFormat('en-CA', {
		timeZone: 'America/Toronto',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit'
	}).format(now);
}

export interface CalendarMonth {
	year: number;
	/** 0–11 */
	month: number;
	name: string;
	/** YYYY-MM */
	key: string;
}

/** Every month from the first to the last school day. */
export function monthsOf(year: SchoolYear): CalendarMonth[] {
	if (!isValidDate(year.firstDay) || !isValidDate(year.lastDay)) return [];
	const start = toUtc(year.firstDay);
	const end = toUtc(year.lastDay);
	const months: CalendarMonth[] = [];
	let y = start.getUTCFullYear();
	let m = start.getUTCMonth();
	while (y < end.getUTCFullYear() || (y === end.getUTCFullYear() && m <= end.getUTCMonth())) {
		months.push({ year: y, month: m, name: LV_MONTHS[m], key: `${y}-${pad(m + 1)}` });
		m++;
		if (m === 12) {
			m = 0;
			y++;
		}
		if (months.length > 24) break; // guard against bad data
	}
	return months;
}

/**
 * Normalises entries: drops ones without a valid date, fixes reversed ranges,
 * sorts by date. Entries without a title are kept (a plain Pizza day, or a
 * "No school" day that still has to stop that Saturday being a school day).
 */
export function cleanEntries(entries: CalendarEntry[]): CalendarEntry[] {
	return entries
		.filter((e) => isValidDate(e.date))
		.map((e) => {
			const end = isValidDate(e.endDate) && e.endDate > e.date ? e.endDate : undefined;
			return { ...e, endDate: end };
		})
		.sort((a, b) => a.date.localeCompare(b.date));
}

export function entryEnd(entry: CalendarEntry): string {
	return entry.endDate ?? entry.date;
}

export function entryCovers(entry: CalendarEntry, date: string): boolean {
	return entry.date <= date && date <= entryEnd(entry);
}

/** Whether an entry overlaps the given month (YYYY-MM). */
export function entryInMonth(entry: CalendarEntry, monthKey: string): boolean {
	return entry.date.slice(0, 7) <= monthKey && monthKey <= entryEnd(entry).slice(0, 7);
}

/** Every date covered by the entries, mapped to the entries on it. */
export function entriesByDate(entries: CalendarEntry[]): Map<string, CalendarEntry[]> {
	const map = new Map<string, CalendarEntry[]>();
	for (const entry of entries) {
		const end = toUtc(entryEnd(entry));
		for (let day = toUtc(entry.date), n = 0; day <= end && n < 370; n++) {
			const key = fromUtc(day);
			map.set(key, [...(map.get(key) ?? []), entry]);
			day = new Date(day.getTime() + 86_400_000);
		}
	}
	return map;
}

/**
 * A school day is a Saturday from the first to the last school day that no
 * "no school" entry covers.
 */
export function isSchoolDay(year: SchoolYear, date: string, onDate: CalendarEntry[] = []): boolean {
	return (
		isSaturday(date) &&
		year.firstDay <= date &&
		date <= year.lastDay &&
		!onDate.some((e) => e.status === 'noSchool')
	);
}

/** The next school day on or after `today`, or null when the year is over. */
export function nextSchoolDay(
	year: SchoolYear,
	byDate: Map<string, CalendarEntry[]>,
	today: string
): string | null {
	if (!isValidDate(year.firstDay) || !isValidDate(year.lastDay)) return null;
	let day = toUtc(today > year.firstDay ? today : year.firstDay);
	// Move to the first Saturday on or after the start.
	day = new Date(day.getTime() + ((6 - day.getUTCDay() + 7) % 7) * 86_400_000);
	const last = toUtc(year.lastDay);
	while (day <= last) {
		const key = fromUtc(day);
		if (isSchoolDay(year, key, byDate.get(key))) return key;
		day = new Date(day.getTime() + 7 * 86_400_000);
	}
	return null;
}

/** Day-of-month cells for a month, Monday first; `null` pads the first week. */
export function monthGrid({ year, month }: CalendarMonth): (string | null)[] {
	const first = new Date(Date.UTC(year, month, 1));
	const offset = (first.getUTCDay() + 6) % 7;
	const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
	return [
		...Array<null>(offset).fill(null),
		...Array.from({ length: days }, (_, i) => isoDate(year, month, i + 1))
	];
}

/** "12. sept." / "19. dec. – 2. jan." style label for an entry. */
export function formatEntryDate(entry: CalendarEntry): string {
	const fmt = (date: string) => {
		const d = toUtc(date);
		return `${d.getUTCDate()}. ${LV_MONTHS[d.getUTCMonth()].toLowerCase()}`;
	};
	return entry.endDate ? `${fmt(entry.date)} – ${fmt(entry.endDate)}` : fmt(entry.date);
}

/**
 * The first titled "event" entry across all school years that hasn't ended by
 * `today`, or null when there is none. (The hero shows the title, so untitled
 * events are skipped.)
 */
export function nextCalendarEvent(years: SchoolYear[], today: string): CalendarEntry | null {
	const upcoming = years
		.flatMap((year) => cleanEntries(year.entries))
		.filter((e) => e.status === 'event' && e.title?.trim() && entryEnd(e) >= today)
		.sort((a, b) => a.date.localeCompare(b.date));
	return upcoming[0] ?? null;
}
