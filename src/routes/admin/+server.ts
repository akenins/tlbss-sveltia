import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

// Sveltia CMS is a static page in static/admin. Send `/admin` and `/admin/` there.
export const GET: RequestHandler = () => redirect(307, '/admin/index.html');
