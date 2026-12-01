<script lang="ts">
	import Button from '#lib/components/Button.svelte';
	import Eyebrow from '#lib/components/Eyebrow.svelte';
	import { hasLink } from '#lib/format.ts';
	import type { CtaPanelBlock } from '#lib/types.ts';

	let { anchor, tone = 'accent', eyebrow, heading, columns = [] }: CtaPanelBlock = $props();

	const visibleColumns = $derived((columns ?? []).filter((c) => c?.title));
</script>

<section id={anchor || undefined} class="cta-panel">
	<div class="panel tone-{tone}">
		<div class="head">
			{#if eyebrow}<Eyebrow rule="ink">{eyebrow}</Eyebrow>{/if}
			<h2>{heading}</h2>
		</div>

		{#each visibleColumns as column, i (i)}
			<div class="column">
				<h3>{column.title}</h3>
				{#if column.text}<p>{column.text}</p>{/if}
				{#if hasLink(column.button)}
					<div class="action">
						<Button
							href={column.button.href}
							label={column.button.label}
							variant={column.button.style === 'dark' ? 'dark' : 'outline'}
							size="sm"
						/>
					</div>
				{/if}
			</div>
		{/each}
	</div>
</section>

<style>
	.cta-panel {
		max-width: var(--page-max);
		margin: 0 auto;
		padding: var(--section-space) var(--page-gutter) 0;
		scroll-margin-top: 24px;
	}

	.panel {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
		align-items: start;
		gap: 40px;
		padding: clamp(28px, 5vw, 64px);
		border-radius: var(--radius-xl);
		color: var(--color-ink);
	}

	.tone-accent {
		background: var(--color-accent);
	}

	.tone-soft {
		background: var(--color-accent-soft);
	}

	.head {
		display: flex;
		flex-direction: column;
		gap: 18px;
	}

	/* The eyebrow is slate by default; on these backgrounds use ink for contrast. */
	.head :global(.eyebrow) {
		color: var(--color-ink);
	}

	h2 {
		margin: 0;
		font: 700 var(--text-display-lg) / 0.95 var(--font-display);
		text-transform: uppercase;
	}

	.column {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding-top: 6px;
	}

	h3 {
		margin: 0;
		font: 700 26px / 1 var(--font-display);
		text-transform: uppercase;
	}

	p {
		margin: 0;
		font: 400 17px / 1.55 var(--font-body);
		white-space: pre-line;
	}

	.action {
		margin-top: 8px;
	}
</style>
