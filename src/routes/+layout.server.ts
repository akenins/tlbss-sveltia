import { getSiteSettings } from '#lib/server/content.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = () => {
	return { settings: getSiteSettings() };
};
