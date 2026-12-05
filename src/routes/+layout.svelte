<script lang="ts">
	import '#lib/styles/tokens.css';
	import favicon from '#lib/assets/favicon.svg';
	import { page } from '$app/state';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import { hasLink } from '#lib/format.ts';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	const settings = $derived(data.settings);
	// When a page opens with a Hero, the nav floats over the hero photo.
	const overHero = $derived(page.data.page?.blocks?.[0]?.type === 'hero');
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<header class="site-header" class:over-hero={overHero}>
	<nav class="pill" aria-label="Galvenā navigācija">
		<a class="brand" href="/">
			{#if settings.logo}
				<img src={settings.logo} alt={settings.siteTitle} />
			{:else}
				<span>{settings.siteTitle}</span>
			{/if}
		</a>

		{#if settings.nav.length}
			<div class="links">
				<!-- Keyed by position: editors can add two links with the same URL. -->
				{#each settings.nav as link, i (i)}
					<a href={link.href} aria-current={page.url.pathname === link.href ? 'page' : undefined}>
						{link.label}
					</a>
				{/each}
			</div>
		{/if}

		{#if hasLink(settings.navCta)}
			<a class="cta" href={settings.navCta.href}>{settings.navCta.label}</a>
		{/if}
	</nav>
</header>

<main>
	{@render children()}
</main>

{#if settings.footer}
	<SiteFooter footer={settings.footer} siteTitle={settings.siteTitle} />
{/if}

<style>
	.site-header {
		max-width: var(--page-max-wide);
		margin: 0 auto;
		padding: 20px 20px 0;
	}

	/* Sit inside the hero frame: 20px page inset + 18px inside the frame. */
	.site-header.over-hero {
		position: absolute;
		inset: 0 0 auto;
		z-index: 10;
		padding: 38px 38px 0;
	}

	.pill {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 8px 8px 8px 16px;
		border-radius: var(--radius-pill);
		background: var(--color-surface);
		box-shadow: var(--shadow-nav);
	}

	.brand {
		flex: none;
		display: flex;
		align-items: center;
		font: 700 24px / 1 var(--font-display);
		letter-spacing: 0.04em;
	}

	.brand img {
		display: block;
		height: 40px;
		width: auto;
		max-width: 140px;
		object-fit: contain;
	}

	.links {
		flex: 1 1 auto;
		min-width: 0;
		display: flex;
		justify-content: center;
		gap: 2px;
		overflow-x: auto;
		white-space: nowrap;
		scrollbar-width: none;
		font: 600 var(--text-nav) / 1 var(--font-body);
	}

	.links a {
		padding: 10px 14px;
		border-radius: var(--radius-pill);
		color: var(--color-slate);
	}

	.links a:hover {
		background: var(--color-canvas);
	}

	.links a[aria-current='page'] {
		background: var(--color-accent-soft);
		color: var(--color-ink);
	}

	.cta {
		flex: none;
		margin-left: auto;
		padding: 13px 22px;
		border-radius: var(--radius-pill);
		background: var(--color-accent);
		font: 600 var(--text-nav) / 1 var(--font-body);
		white-space: nowrap;
	}

	.cta:hover {
		background: var(--color-accent-hover);
	}

	/* Space below the last block, above the footer. */
	main {
		padding-bottom: var(--section-space);
	}

	@media (max-width: 640px) {
		.site-header {
			padding: 12px 12px 0;
		}

		.site-header.over-hero {
			padding: 24px 24px 0;
		}
	}
</style>
