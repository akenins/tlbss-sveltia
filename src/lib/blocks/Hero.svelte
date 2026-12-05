<script lang="ts">
	import Button from '#lib/components/Button.svelte';
	import Eyebrow from '#lib/components/Eyebrow.svelte';
	import { dayAndMonth, hasLink } from '#lib/format.ts';
	import type { HeroBlock } from '#lib/types.ts';

	let {
		eyebrow,
		heading,
		lede,
		image,
		primaryCta,
		secondaryCta,
		nextEvent,
		calendarEvent
	}: HeroBlock = $props();

	// The editor's text wins. With label and kicker both empty, show the next
	// event from the school calendar instead.
	const event = $derived.by(() => {
		if (nextEvent?.label?.trim() || nextEvent?.kicker?.trim()) return nextEvent;
		if (calendarEvent) {
			return { date: calendarEvent.date, label: calendarEvent.title, kicker: 'Nākamais pasākums' };
		}
		return null;
	});
	const eventDate = $derived(dayAndMonth(event?.date));
	const showEvent = $derived(Boolean(eventDate && event?.label));
</script>

<section class="hero">
	<div class="frame" style:background-image={image ? `url("${image}")` : undefined}>
		<div class="scrim" aria-hidden="true"></div>

		<div class="content">
			<div class="intro">
				{#if eyebrow}
					<Eyebrow tone="light">{eyebrow}</Eyebrow>
				{/if}

				<h1>{heading}</h1>

				{#if lede}
					<p class="lede">{lede}</p>
				{/if}

				{#if hasLink(primaryCta) || hasLink(secondaryCta)}
					<div class="actions">
						{#if hasLink(primaryCta)}
							<Button href={primaryCta.href} label={primaryCta.label} variant="primary" />
						{/if}
						{#if hasLink(secondaryCta)}
							<Button href={secondaryCta.href} label={secondaryCta.label} variant="light" />
						{/if}
					</div>
				{/if}
			</div>

			{#if showEvent && eventDate && event}
				<aside class="event" aria-label="Nākamais pasākums">
					<time class="date" datetime={event.date}>
						<span class="day">{eventDate.day}</span>
						<span class="month">{eventDate.month}</span>
					</time>
					<div class="event-text">
						{#if event.kicker}
							<span class="kicker">{event.kicker}</span>
						{/if}
						<span class="event-label">{event.label}</span>
					</div>
				</aside>
			{/if}
		</div>
	</div>
</section>

<style>
	.hero {
		max-width: var(--page-max-wide);
		margin: 0 auto;
		padding: 20px 20px 0;
	}

	.frame {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		min-height: 660px;
		/* Leaves room for the site nav, which floats over the top of the hero. */
		padding-top: 120px;
		border-radius: var(--radius-xl);
		overflow: hidden;
		background: var(--color-hero-fallback) center / cover no-repeat;
	}

	.scrim {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			90deg,
			rgba(19, 26, 34, 0.78) 0%,
			rgba(19, 26, 34, 0.45) 45%,
			rgba(19, 26, 34, 0.05) 80%
		);
	}

	.content {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 32px;
		padding: 0 clamp(24px, 5vw, 64px) clamp(28px, 5vw, 56px);
	}

	.intro {
		display: flex;
		flex-direction: column;
		gap: 22px;
		max-width: 720px;
	}

	h1 {
		margin: 0;
		font: 700 var(--text-display-xl) / 0.9 var(--font-display);
		letter-spacing: 0.005em;
		text-transform: uppercase;
		color: #fff;
		overflow-wrap: break-word;
	}

	.lede {
		margin: 0;
		max-width: 520px;
		font: 400 var(--text-lede) / 1.5 var(--font-body);
		color: #fff;
		text-wrap: pretty;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}

	.event {
		display: flex;
		align-items: center;
		gap: 16px;
		max-width: 340px;
		padding: 18px;
		border-radius: var(--radius-md);
		background: var(--color-surface);
		box-shadow: var(--shadow-float);
	}

	.date {
		flex: none;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: 64px;
		height: 68px;
		border-radius: var(--radius-sm);
		background: var(--color-accent);
		color: var(--color-ink);
	}

	.day {
		font: 700 30px / 1 var(--font-display);
	}

	.month {
		font: 600 var(--text-kicker) / 1 var(--font-body);
		letter-spacing: 0.1em;
	}

	.event-text {
		display: flex;
		flex-direction: column;
		gap: 5px;
	}

	.kicker {
		font: 600 var(--text-kicker) / 1 var(--font-body);
		letter-spacing: var(--tracking-eyebrow);
		text-transform: uppercase;
		color: var(--color-muted);
	}

	.event-label {
		font: 700 22px / 1.05 var(--font-display);
		text-transform: uppercase;
		color: var(--color-ink);
	}

	@media (max-width: 640px) {
		.hero {
			padding: 12px 12px 0;
		}

		.frame {
			min-height: 560px;
			border-radius: var(--radius-lg);
		}
	}
</style>
