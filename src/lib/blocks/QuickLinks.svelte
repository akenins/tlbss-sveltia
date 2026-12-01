<script lang="ts">
	import Eyebrow from '#lib/components/Eyebrow.svelte';
	import type { QuickLinksBlock } from '#lib/types.ts';

	let { anchor, eyebrow, heading, links = [] }: QuickLinksBlock = $props();

	const visibleLinks = $derived(links.filter((link) => link?.title && link?.href));

	const isExternal = (href: string) => /^https?:\/\//.test(href);
</script>

{#if visibleLinks.length}
	<section id={anchor || undefined} class="quick-links">
		{#if eyebrow || heading}
			<div class="head">
				{#if eyebrow}<Eyebrow>{eyebrow}</Eyebrow>{/if}
				{#if heading}<h2>{heading}</h2>{/if}
			</div>
		{/if}

		<ul class="grid">
			{#each visibleLinks as link, i (i)}
				<li>
					<a
						href={link.href}
						class="card"
						class:card--accent={link.highlight}
						target={isExternal(link.href) ? '_blank' : undefined}
						rel={isExternal(link.href) ? 'noopener' : undefined}
					>
						<span class="title">{link.title}</span>
						{#if link.text}<span class="text">{link.text}</span>{/if}
						<span class="arrow" aria-hidden="true">{isExternal(link.href) ? '↗' : '→'}</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/if}

<style>
	.quick-links {
		max-width: var(--page-max);
		margin: 0 auto;
		padding: var(--section-space) var(--page-gutter) 0;
		scroll-margin-top: 24px;
	}

	.head {
		display: flex;
		flex-direction: column;
		gap: 18px;
		margin-bottom: 36px;
	}

	h2 {
		margin: 0;
		font: 700 var(--text-display-lg) / 0.95 var(--font-display);
		text-transform: uppercase;
		color: var(--color-ink);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr));
		gap: 16px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
	}

	.card {
		display: flex;
		flex-direction: column;
		gap: 14px;
		width: 100%;
		min-height: 230px;
		padding: 26px;
		border: 1px solid var(--color-line);
		border-radius: 22px;
		background: var(--color-surface);
		transition:
			border-color 0.15s ease,
			background-color 0.15s ease;
	}

	.card:hover {
		border-color: var(--color-accent);
	}

	.card:focus-visible {
		outline: 3px solid var(--color-accent);
		outline-offset: 3px;
	}

	.card--accent {
		border-color: var(--color-accent);
		background: var(--color-accent);
	}

	.card--accent:hover {
		border-color: var(--color-accent-hover);
		background: var(--color-accent-hover);
	}

	.title {
		font: 700 28px / 1 var(--font-display);
		text-transform: uppercase;
		color: var(--color-ink);
	}

	.text {
		font: 400 var(--text-body) / 1.5 var(--font-body);
		color: var(--color-muted);
	}

	.card--accent .text {
		color: var(--color-ink);
	}

	.arrow {
		display: grid;
		place-items: center;
		width: 42px;
		height: 42px;
		margin-top: auto;
		border-radius: 50%;
		background: var(--color-canvas);
		font-size: 18px;
		color: var(--color-ink);
		transition: transform 0.15s ease;
	}

	.card:hover .arrow {
		transform: translateX(3px);
	}

	.card--accent .arrow {
		background: var(--color-ink);
		color: var(--color-accent);
	}
</style>
