<script lang="ts">
	import { renderMarkdown } from '#lib/markdown.ts';
	import type { RichTextBlock } from '#lib/types.ts';

	let { body }: RichTextBlock = $props();

	const html = $derived(renderMarkdown(body));
</script>

<section class="rich-text">
	{@html html}
</section>

<style>
	.rich-text {
		max-width: 760px;
		margin: 0 auto;
		padding: 64px var(--page-gutter) 0;
		font: 400 var(--text-body-lg) / 1.65 var(--font-body);
		color: var(--color-slate);
	}

	.rich-text :global(:is(h1, h2, h3)) {
		margin: 0 0 0.4em;
		font-family: var(--font-display);
		font-weight: 700;
		line-height: 0.95;
		text-transform: uppercase;
		color: var(--color-ink);
	}

	.rich-text :global(h1),
	.rich-text :global(h2) {
		font-size: var(--text-display-lg);
	}

	.rich-text :global(h3) {
		font-size: 30px;
	}

	.rich-text :global(a) {
		color: var(--color-ink);
		text-decoration: underline;
		text-decoration-color: var(--color-accent);
		text-decoration-thickness: 2px;
		text-underline-offset: 3px;
	}
</style>
