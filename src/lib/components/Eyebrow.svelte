<script lang="ts">
	import type { Snippet } from 'svelte';

	/** Small uppercase label with an accent rule, used above headings. */
	let {
		children,
		tone = 'dark',
		rule = 'accent'
	}: { children: Snippet; tone?: 'dark' | 'light'; rule?: 'accent' | 'ink' } = $props();
</script>

<div class="eyebrow tone-{tone} rule-{rule}">
	<span class="rule" aria-hidden="true"></span>
	{@render children()}
</div>

<style>
	.eyebrow {
		display: flex;
		align-items: center;
		gap: 10px;
		font: 600 var(--text-eyebrow) / 1 var(--font-body);
		letter-spacing: var(--tracking-eyebrow);
		text-transform: uppercase;
	}

	.tone-dark {
		color: var(--color-slate);
	}

	.tone-light {
		color: #fff;
	}

	.rule {
		flex: none;
		width: 28px;
		height: 3px;
		border-radius: 2px;
		background: var(--color-accent);
	}

	.rule-ink .rule {
		background: var(--color-ink);
	}
</style>
