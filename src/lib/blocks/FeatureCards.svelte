<script lang="ts">
	import Eyebrow from '#lib/components/Eyebrow.svelte';
	import type { FeatureCardsBlock } from '#lib/types.ts';

	let { anchor, eyebrow, heading, numbered = true, cards = [] }: FeatureCardsBlock = $props();

	const visibleCards = $derived(cards.filter((card) => card?.title));
</script>

{#if visibleCards.length}
	<section id={anchor || undefined} class="feature-cards">
		{#if eyebrow || heading}
			<div class="head">
				{#if eyebrow}<Eyebrow>{eyebrow}</Eyebrow>{/if}
				{#if heading}<h2>{heading}</h2>{/if}
			</div>
		{/if}

		<ul class="grid">
			{#each visibleCards as card, i (i)}
				<li>
					<svelte:element
						this={card.href ? 'a' : 'article'}
						href={card.href || undefined}
						class="card"
						class:card--accent={card.highlight}
						class:card--link={card.href}
					>
						{#if card.image}
							<img src={card.image} alt={card.imageAlt ?? ''} loading="lazy" />
						{:else}
							<div class="placeholder" aria-hidden="true"></div>
						{/if}
						<div class="body">
							{#if numbered}
								<span class="number" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
							{/if}
							<h3>{card.title}</h3>
							{#if card.text}<p>{card.text}</p>{/if}
						</div>
					</svelte:element>
				</li>
			{/each}
		</ul>
	</section>
{/if}

<style>
	.feature-cards {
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
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
		gap: 20px;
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
		width: 100%;
		overflow: hidden;
		border: 1px solid var(--color-line);
		border-radius: var(--radius-lg);
		background: var(--color-surface);
		color: var(--color-ink);
		transition:
			border-color 0.15s ease,
			transform 0.15s ease,
			box-shadow 0.15s ease;
	}

	.card--accent {
		border-color: var(--color-accent);
		background: var(--color-accent);
	}

	.card--link:hover {
		border-color: var(--color-accent);
		transform: translateY(-2px);
		box-shadow: var(--shadow-card);
	}

	.card--accent.card--link:hover {
		border-color: var(--color-accent-hover);
		background: var(--color-accent-hover);
	}

	.card--link:focus-visible {
		outline: 3px solid var(--color-accent);
		outline-offset: 3px;
	}

	img,
	.placeholder {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 10;
		object-fit: cover;
		background: var(--color-line);
	}

	.card--accent .placeholder {
		background: var(--color-accent-hover);
	}

	.body {
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding: 26px 26px 30px;
	}

	.number {
		font: 700 15px / 1 var(--font-display);
		letter-spacing: 0.08em;
		color: var(--color-slate);
	}

	h3 {
		margin: 0;
		font: 700 30px / 1 var(--font-display);
		text-transform: uppercase;
		color: var(--color-ink);
	}

	p {
		margin: 0;
		font: 400 var(--text-body) / 1.55 var(--font-body);
		color: var(--color-muted);
	}

	.card--accent .number,
	.card--accent p {
		color: var(--color-ink);
	}
</style>
