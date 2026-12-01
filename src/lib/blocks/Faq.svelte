<script lang="ts">
	import Button from '#lib/components/Button.svelte';
	import Eyebrow from '#lib/components/Eyebrow.svelte';
	import { hasLink } from '#lib/format.ts';
	import { renderMarkdown } from '#lib/markdown.ts';
	import type { FaqBlock } from '#lib/types.ts';

	let { anchor, eyebrow, heading, contact, items = [] }: FaqBlock = $props();

	const questions = $derived(
		items
			.filter((item) => item?.question && item?.answer)
			.map((item) => ({ ...item, html: renderMarkdown(item.answer) }))
	);

	const showContact = $derived(Boolean(contact?.title));

	// FAQPage structured data, so search engines can show the questions directly.
	// `<` is escaped so answer HTML can't close the script tag.
	const jsonLd = $derived(
		JSON.stringify({
			'@context': 'https://schema.org',
			'@type': 'FAQPage',
			mainEntity: questions.map((q) => ({
				'@type': 'Question',
				name: q.question,
				acceptedAnswer: { '@type': 'Answer', text: q.html.trim() }
			}))
		}).replace(/</g, '\\u003c')
	);
</script>

<svelte:head>
	{#if questions.length}
		{@html `<script type="application/ld+json">${jsonLd}</script>`}
	{/if}
</svelte:head>

{#if questions.length}
	<section id={anchor || undefined} class="faq-section">
		<div class="aside">
			{#if eyebrow || heading}
				<div class="head">
					{#if eyebrow}<Eyebrow>{eyebrow}</Eyebrow>{/if}
					{#if heading}<h2>{heading}</h2>{/if}
				</div>
			{/if}

			{#if showContact && contact}
				<div class="contact">
					<h3>{contact.title}</h3>
					{#if contact.text}<p>{contact.text}</p>{/if}
					{#if hasLink(contact.button)}
						<div class="action">
							<Button href={contact.button.href} label={contact.button.label} size="sm" />
						</div>
					{/if}
				</div>
			{/if}
		</div>

		<div class="list">
			{#each questions as item, i (i)}
				<details class="item" open={item.open}>
					<summary>
						<span class="question">{item.question}</span>
						<span class="plus" aria-hidden="true">+</span>
					</summary>
					<div class="answer">{@html item.html}</div>
				</details>
			{/each}
		</div>
	</section>
{/if}

<style>
	.faq-section {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 48px;
		max-width: var(--page-max);
		margin: 0 auto;
		padding: var(--section-space) var(--page-gutter) 0;
		scroll-margin-top: 24px;
	}

	.aside {
		flex: 1 1 300px;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 28px;
	}

	.head {
		display: flex;
		flex-direction: column;
		gap: 18px;
	}

	h2 {
		margin: 0;
		font: 700 var(--text-display-lg) / 0.95 var(--font-display);
		text-transform: uppercase;
		color: var(--color-ink);
	}

	.contact {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 26px;
		border-radius: 22px;
		background: var(--color-accent-soft);
	}

	h3 {
		margin: 0;
		font: 700 28px / 1 var(--font-display);
		text-transform: uppercase;
		color: var(--color-ink);
	}

	.contact p {
		margin: 0;
		font: 400 var(--text-body) / 1.55 var(--font-body);
		color: var(--color-slate);
		white-space: pre-line;
	}

	.action {
		margin-top: 6px;
	}

	.list {
		flex: 2 1 460px;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.item {
		overflow: hidden;
		border: 1px solid var(--color-line);
		border-radius: var(--radius-md);
		background: var(--color-surface);
		transition: border-color 0.2s ease;
	}

	.item[open] {
		border-color: var(--color-accent);
	}

	summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 22px 22px 22px 26px;
		list-style: none;
		cursor: pointer;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary:focus-visible {
		outline: 2px solid var(--color-ink);
		outline-offset: -4px;
		border-radius: var(--radius-md);
	}

	.question {
		font: 700 26px / 1.05 var(--font-display);
		text-transform: uppercase;
		color: var(--color-ink);
	}

	.plus {
		flex: none;
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: 50%;
		background: var(--color-canvas);
		font-size: 22px;
		line-height: 1;
		color: var(--color-ink);
		transition:
			transform 0.2s ease,
			background-color 0.2s ease;
	}

	summary:hover .plus {
		background: var(--color-accent-soft);
	}

	.item[open] .plus {
		background: var(--color-accent);
		transform: rotate(45deg);
	}

	.answer {
		max-width: 640px;
		padding: 0 26px 26px;
		font: 400 var(--text-body) / 1.6 var(--font-body);
		color: var(--color-muted);
	}

	.answer :global(:is(p, ul, ol)) {
		margin: 0 0 0.75em;
	}

	.answer :global(:last-child) {
		margin-bottom: 0;
	}

	.answer :global(a) {
		color: var(--color-ink);
		text-decoration: underline;
		text-decoration-color: var(--color-accent);
		text-decoration-thickness: 2px;
		text-underline-offset: 3px;
	}

	@media (max-width: 640px) {
		.question {
			font-size: 22px;
		}

		summary {
			padding: 18px 16px 18px 20px;
		}

		.answer {
			padding: 0 20px 20px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.plus,
		.item {
			transition: none;
		}
	}
</style>
