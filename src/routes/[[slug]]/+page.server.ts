import { error, redirect } from '@sveltejs/kit';
import { HOME_SLUG, getPage } from '#lib/server/content.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	// The home page lives at `/`, not `/home`.
	if (params.slug === HOME_SLUG) redirect(308, '/');

	const page = getPage(params.slug ?? HOME_SLUG);
	if (!page) error(404, 'Page not found');

	return { page };
};
