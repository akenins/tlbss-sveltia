<script lang="ts">
	import type { FooterSettings } from '#lib/types.ts';

	let { footer, siteTitle }: { footer: FooterSettings; siteTitle: string } = $props();

	const dark = $derived(footer.dark ?? true);
	const title = $derived(footer.title || siteTitle);
	const columns = $derived((footer.columns ?? []).filter((c) => c?.heading));
	const copyright = $derived(
		footer.copyright?.replaceAll('{year}', String(new Date().getFullYear()))
	);

	const isExternal = (href: string) => /^https?:\/\//.test(href);
</script>

<footer id={footer.anchor || undefined} class="site-footer" class:dark>
	<div class="top">
		<div class="brand">
			{#if title}<span class="title">{title}</span>{/if}
			{#if footer.description}<p>{footer.description}</p>{/if}
		</div>

		{#each columns as column, i (i)}
			<div class="column">
				<h2>{column.heading}</h2>
				<ul>
					{#each (column.items ?? []).filter((item) => item?.label) as item, j (j)}
						<li>
							{#if item.href}
								<a
									href={item.href}
									target={isExternal(item.href) ? '_blank' : undefined}
									rel={isExternal(item.href) ? 'noopener' : undefined}
								>
									{item.label}{#if isExternal(item.href)}<span aria-hidden="true">&nbsp;↗</span>{/if}
								</a>
							{:else}
								{item.label}
							{/if}
						</li>
					{/each}
				</ul>
			</div>
		{/each}
	</div>

	{#if copyright}
		<div class="bottom">{copyright}</div>
	{/if}
</footer>

<style>
	.site-footer {
		--footer-bg: var(--color-surface);
		--footer-ink: var(--color-ink);
		--footer-muted: var(--color-muted);
		--footer-line: var(--color-line);
		/* Accent text on white fails contrast, so light footers use slate headings. */
		--footer-heading: var(--color-slate);

		border-top: 1px solid var(--color-line);
		background: var(--footer-bg);
		color: var(--footer-ink);
		scroll-margin-top: 24px;
	}

	.dark {
		--footer-bg: var(--color-navy);
		--footer-ink: #fff;
		--footer-muted: var(--color-navy-muted);
		--footer-line: rgba(255, 255, 255, 0.12);
		--footer-heading: var(--color-accent);
	}

	.top {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
		gap: 40px;
		max-width: var(--page-max);
		margin: 0 auto;
		padding: 64px var(--page-gutter) 28px;
	}

	.brand,
	.column {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.title {
		font: 700 26px / 1 var(--font-display);
		letter-spacing: 0.04em;
	}

	.brand p {
		margin: 0;
		font: 400 var(--text-button) / 1.55 var(--font-body);
		color: var(--footer-muted);
		white-space: pre-line;
	}

	h2 {
		margin: 0 0 2px;
		font: 600 12px / 1 var(--font-body);
		letter-spacing: var(--tracking-eyebrow);
		text-transform: uppercase;
		color: var(--footer-heading);
	}

	ul {
		display: flex;
		flex-direction: column;
		gap: 10px;
		margin: 0;
		padding: 0;
		list-style: none;
		font: 400 var(--text-button) / 1.5 var(--font-body);
	}

	a {
		color: var(--footer-ink);
		overflow-wrap: anywhere;
	}

	a:hover {
		text-decoration: underline;
		text-decoration-color: var(--color-accent);
		text-decoration-thickness: 2px;
		text-underline-offset: 3px;
	}

	a:focus-visible {
		outline: 3px solid var(--color-accent);
		outline-offset: 2px;
		border-radius: 2px;
	}

	.bottom {
		max-width: var(--page-max);
		margin: 0 auto;
		padding: 20px var(--page-gutter) 32px;
		border-top: 1px solid var(--footer-line);
		font: 400 13px / 1.4 var(--font-body);
		color: var(--footer-muted);
	}
</style>
