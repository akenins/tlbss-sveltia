<script lang="ts">
	/**
	 * Pill link button from the design.
	 * - primary: accent fill with a round dark arrow badge
	 * - light: white fill (on dark/photo backgrounds)
	 * - dark: ink fill with an accent arrow badge
	 * - outline: ink border, fills ink on hover (on accent backgrounds)
	 */
	let {
		href,
		label,
		variant = 'primary',
		size = 'md',
		arrow = variant !== 'light' && variant !== 'outline'
	}: {
		href: string;
		label: string;
		variant?: 'primary' | 'light' | 'dark' | 'outline';
		/** md: hero buttons; sm: buttons inside sections. */
		size?: 'md' | 'sm';
		arrow?: boolean;
	} = $props();
</script>

<a {href} class="btn btn--{variant} btn--{size}" class:has-arrow={arrow}>
	{label}
	{#if arrow}
		<span class="badge" aria-hidden="true">→</span>
	{/if}
</a>

<style>
	.btn {
		display: inline-flex;
		align-items: center;
		gap: 12px;
		height: 52px;
		padding: 0 24px;
		border-radius: var(--radius-pill);
		font: 600 var(--text-button) / 1 var(--font-body);
		white-space: nowrap;
		transition: background-color 0.15s ease;
	}

	.has-arrow {
		padding: 8px 8px 8px 24px;
	}

	.badge {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: 50%;
		font-size: 17px;
	}

	.btn--sm {
		height: 50px;
		padding: 0 22px;
	}
	.btn--sm.has-arrow {
		padding: 8px 8px 8px 22px;
	}
	.btn--sm .badge {
		width: 34px;
		height: 34px;
		font-size: 16px;
	}

	.btn--primary {
		background: var(--color-accent);
		color: var(--color-ink);
	}
	.btn--primary:hover {
		background: var(--color-accent-hover);
	}
	.btn--primary .badge {
		background: var(--color-ink);
		color: var(--color-accent);
	}

	.btn--light {
		background: var(--color-surface);
		color: var(--color-ink);
	}
	.btn--light:hover {
		background: var(--color-canvas);
	}
	.btn--light .badge {
		background: var(--color-ink);
		color: var(--color-accent);
	}

	.btn--dark {
		background: var(--color-ink);
		color: #fff;
	}
	.btn--dark:hover {
		background: var(--color-navy);
	}
	.btn--dark .badge {
		background: var(--color-accent);
		color: var(--color-ink);
	}

	.btn--outline {
		border: 1.5px solid var(--color-ink);
		color: var(--color-ink);
	}
	.btn--outline:hover {
		background: var(--color-ink);
		color: var(--color-accent);
	}

	.btn:focus-visible {
		outline: 3px solid var(--color-accent);
		outline-offset: 3px;
	}
</style>
