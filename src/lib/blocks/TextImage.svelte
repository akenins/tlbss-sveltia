<script lang="ts">
	import Button from '#lib/components/Button.svelte';
	import Eyebrow from '#lib/components/Eyebrow.svelte';
	import { hasLink } from '#lib/format.ts';
	import { renderMarkdown } from '#lib/markdown.ts';
	import type { TextImageBlock } from '#lib/types.ts';

	let {
		anchor,
		eyebrow,
		heading,
		highlight,
		body,
		cta,
		image,
		imageAlt,
		imagePosition = 'right',
		badge
	}: TextImageBlock = $props();

	const html = $derived(renderMarkdown(body));

	// Split the heading around the highlighted words, if they appear in it.
	const headingParts = $derived.by(() => {
		const words = highlight?.trim();
		const at = words ? heading.indexOf(words) : -1;
		if (!words || at === -1) return null;
		return { before: heading.slice(0, at), words, after: heading.slice(at + words.length) };
	});

	const badgeValue = $derived(badge?.value?.trim());
	const badgeLabel = $derived(badge?.label?.trim());
	const showBadge = $derived(Boolean(badgeValue || badgeLabel));
</script>

<section id={anchor || undefined} class="text-image" class:image-left={imagePosition === 'left'}>
	<div class="text">
		{#if eyebrow}
			<Eyebrow>{eyebrow}</Eyebrow>
		{/if}

		<h2>
			{#if headingParts}
				{headingParts.before}<mark>{headingParts.words}</mark>{headingParts.after}
			{:else}
				{heading}
			{/if}
		</h2>

		{#if html}
			<div class="body">{@html html}</div>
		{/if}

		{#if hasLink(cta)}
			<div class="action">
				<Button href={cta.href} label={cta.label} size="sm" />
			</div>
		{/if}
	</div>

	{#if image || showBadge}
		<div class="media">
			{#if image}
				<img src={image} alt={imageAlt ?? ''} loading="lazy" />
			{:else}
				<div class="placeholder" aria-hidden="true"></div>
			{/if}

			{#if showBadge}
				<div class="badge">
					{#if badgeValue}<span class="badge-value">{badgeValue}</span>{/if}
					{#if badgeLabel}<span class="badge-label">{badgeLabel}</span>{/if}
				</div>
			{/if}
		</div>
	{/if}
</section>

<style>
	.text-image {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 440px), 1fr));
		align-items: center;
		gap: 56px;
		max-width: var(--page-max);
		margin: 0 auto;
		padding: var(--section-space) var(--page-gutter) 40px;
		scroll-margin-top: 24px;
	}

	.text {
		display: flex;
		flex-direction: column;
		gap: 22px;
	}

	.image-left .media {
		order: -1;
	}

	h2 {
		margin: 0;
		font: 700 var(--text-display-lg) / 0.95 var(--font-display);
		text-transform: uppercase;
		color: var(--color-ink);
	}

	mark {
		padding: 0 4px;
		color: inherit;
		background: linear-gradient(
			transparent 58%,
			var(--color-accent) 58%,
			var(--color-accent) 92%,
			transparent 92%
		);
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
	}

	.body {
		display: flex;
		flex-direction: column;
		gap: 22px;
		max-width: 560px;
		font: 400 var(--text-body-lg) / 1.65 var(--font-body);
		color: var(--color-slate);
		text-wrap: pretty;
	}

	.body :global(:is(p, ul, ol)) {
		margin: 0;
	}

	.body :global(a) {
		color: var(--color-ink);
		text-decoration: underline;
		text-decoration-color: var(--color-accent);
		text-decoration-thickness: 2px;
		text-underline-offset: 3px;
	}

	.action {
		margin-top: 6px;
	}

	.media {
		position: relative;
	}

	img,
	.placeholder {
		display: block;
		width: 100%;
		aspect-ratio: 5 / 4;
		object-fit: cover;
		border-radius: var(--radius-lg);
		background: var(--color-line);
		box-shadow: var(--shadow-card);
	}

	.badge {
		position: absolute;
		left: -18px;
		bottom: -22px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 4px;
		width: 120px;
		height: 120px;
		padding: 12px;
		border-radius: 50%;
		background: var(--color-accent);
		color: var(--color-ink);
		text-align: center;
		box-shadow: 0 10px 30px rgba(19, 26, 34, 0.15);
	}

	.badge-value {
		font: 700 38px / 1 var(--font-display);
	}

	.badge-label {
		font: 600 var(--text-kicker) / 1.2 var(--font-body);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		white-space: pre-line;
	}

	@media (max-width: 640px) {
		.text-image {
			gap: 40px;
			padding-top: 72px;
		}

		.badge {
			left: -8px;
			width: 104px;
			height: 104px;
		}

		.badge-value {
			font-size: 32px;
		}
	}
</style>
