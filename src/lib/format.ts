/** Latvian month abbreviations, matching the design ("SEPT", "MAIJS", …). */
const LV_MONTHS_SHORT = [
	'JAN',
	'FEB',
	'MAR',
	'APR',
	'MAIJS',
	'JŪN',
	'JŪL',
	'AUG',
	'SEPT',
	'OKT',
	'NOV',
	'DEC'
];

/**
 * Splits a `YYYY-MM-DD` date into day number and Latvian month abbreviation.
 * Parsed by hand so the day never shifts with the server's timezone.
 */
export function dayAndMonth(date: string | undefined): { day: number; month: string } | null {
	const match = date?.match(/^(\d{4})-(\d{2})-(\d{2})/);
	if (!match) return null;
	const month = LV_MONTHS_SHORT[Number(match[2]) - 1];
	if (!month) return null;
	return { day: Number(match[3]), month };
}

/** True when a CTA has both a label and a link (optional CMS objects can arrive empty). */
export function hasLink<T extends { label?: string; href?: string }>(
	cta: T | null | undefined
): cta is T & { label: string; href: string } {
	return Boolean(cta?.label && cta?.href);
}
