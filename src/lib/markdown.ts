import { marked } from 'marked';

/**
 * Renders CMS markdown to HTML. Content comes from trusted editors
 * (people with repo access), so the output is not sanitised.
 */
export function renderMarkdown(source: string | undefined | null): string {
	return source ? marked.parse(source, { async: false }) : '';
}
