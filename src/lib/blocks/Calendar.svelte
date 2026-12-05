<script lang="ts">
	import { onMount } from 'svelte';
	import { dev } from '$app/env';
	import Eyebrow from '#lib/components/Eyebrow.svelte';
	import {
		LV_WEEKDAYS,
		cleanEntries,
		entriesByDate,
		entryCovers,
		entryInMonth,
		formatEntryDate,
		isSaturday,
		isSchoolDay,
		monthGrid,
		monthsOf,
		nextSchoolDay,
		torontoToday
	} from '#lib/calendar.ts';
	import { dayAndMonth } from '#lib/format.ts';
	import type { CalendarBlock, CalendarEntry, CalendarStatus } from '#lib/types.ts';

	let {
		anchor,
		eyebrow,
		heading,
		labels,
		emptyText,
		note,
		schoolYear,
		today: serverToday
	}: CalendarBlock = $props();

	const STATUSES: CalendarStatus[] = ['event', 'noSchool', 'pizza', 'storyCorner', 'note'];

	const text = $derived({
		schoolDay: labels?.schoolDay || 'Skolas diena',
		event: labels?.event || 'Sarīkojums',
		noSchool: labels?.noSchool || 'Mācības nenotiek',
		pizza: labels?.pizza || 'Picas diena',
		storyCorner: labels?.storyCorner || 'Stāstu Stūris',
		note: labels?.note || 'Piezīme'
	});

	/** An entry's title, or its type's name when the title is empty (e.g. a plain Pizza day). */
	function titleOf(entry: CalendarEntry): string {
		return entry.title?.trim() || text[entry.status];
	}

	/**
	 * The small line under an entry's title: its type and date range. The type is
	 * left out when it's already the title line.
	 */
	function tagOf(entry: CalendarEntry): string {
		const parts = [entry.title?.trim() && text[entry.status], entry.endDate && formatEntryDate(entry)];
		return parts.filter(Boolean).join(' · ');
	}

	// The server renders with its own "today"; the browser then swaps in the
	// current date, so a cached or prerendered page never shows a stale day.
	let browserToday = $state<string | null>(null);
	onMount(() => {
		browserToday = torontoToday();
	});
	const today = $derived(browserToday ?? serverToday ?? '');

	const entries = $derived(cleanEntries(schoolYear?.entries ?? []));
	const byDate = $derived(entriesByDate(entries));
	const months = $derived(schoolYear ? monthsOf(schoolYear) : []);
	const nextDay = $derived(schoolYear && today ? nextSchoolDay(schoolYear, byDate, today) : null);

	/** Opens on the month of the next school day (or the nearest end of the year). */
	const defaultMonthIndex = $derived.by(() => {
		if (!schoolYear || !months.length) return 0;
		const target = nextDay ?? (today < schoolYear.firstDay ? schoolYear.firstDay : schoolYear.lastDay);
		return Math.max(0, months.findIndex((m) => m.key === target.slice(0, 7)));
	});

	let pickedMonth = $state<number | null>(null);
	let pickedDate = $state<string | null>(null);

	const monthIndex = $derived(pickedMonth ?? defaultMonthIndex);
	const month = $derived(months[monthIndex]);
	/** The day whose entries are emphasised in the list. */
	const focusDate = $derived(pickedDate ?? nextDay);

	const monthEntries = $derived(month ? entries.filter((e) => entryInMonth(e, month.key)) : []);

	const yearLabel = $derived.by(() => {
		if (!months.length) return '';
		const first = months[0].year;
		const last = months[months.length - 1].year;
		return first === last ? String(first) : `${first} / ${String(last).slice(2)}`;
	});

	// On phones the month list is a horizontal row: keep the active month visible
	// (scrolls only the row, never the page).
	let monthList = $state<HTMLElement>();
	$effect(() => {
		void monthIndex;
		const active = monthList?.querySelector<HTMLElement>('[aria-pressed="true"]');
		if (!monthList || !active || monthList.scrollWidth <= monthList.clientWidth) return;
		monthList.scrollTo({
			// The list is the tab's offsetParent on phones (position: relative).
			left: active.offsetLeft - (monthList.clientWidth - active.offsetWidth) / 2,
			behavior: 'smooth'
		});
	});

	function showMonth(index: number) {
		pickedMonth = Math.min(Math.max(index, 0), months.length - 1);
		pickedDate = null;
	}

	function statusesOn(onDate: CalendarEntry[]): CalendarStatus[] {
		return STATUSES.filter((s) => onDate.some((e) => e.status === s));
	}

	function dayLabel(date: string, onDate: CalendarEntry[], school: boolean): string {
		const day = Number(date.slice(8));
		const parts = [`${day}. ${month?.name.toLowerCase()}`];
		if (date === nextDay) parts.push('nākamā skolas diena');
		if (school) parts.push(text.schoolDay);
		for (const e of onDate) {
			parts.push(e.title?.trim() ? `${text[e.status]}: ${e.title.trim()}` : text[e.status]);
		}
		return parts.join(', ');
	}

	/** Clicking a list item focuses its first day in the visible month. */
	function focusEntry(entry: CalendarEntry) {
		const monthStart = `${month.key}-01`;
		pickedDate = entry.date < monthStart ? monthStart : entry.date;
	}
</script>

{#if schoolYear && month}
	<section id={anchor || undefined} class="calendar">
		<div class="head">
			<div class="titles">
				{#if eyebrow}<Eyebrow>{eyebrow}</Eyebrow>{/if}
				<h2>{heading}</h2>
			</div>
			<ul class="legend" aria-label="Apzīmējumi">
				<li><span class="swatch-school" aria-hidden="true"></span>{text.schoolDay}</li>
				{#each STATUSES as status (status)}
					<li><span class="dot dot--{status}" aria-hidden="true"></span>{text[status]}</li>
				{/each}
			</ul>
		</div>

		<div class="panel">
			<!-- Months -->
			<nav class="months" aria-label="Mēneši">
				<span class="year">{yearLabel}</span>
				<div class="month-list" bind:this={monthList}>
					{#each months as m, i (m.key)}
						<button
							type="button"
							class="month-tab"
							aria-pressed={i === monthIndex}
							onclick={() => showMonth(i)}
						>
							{m.name}
						</button>
					{/each}
				</div>
			</nav>

			<!-- Month grid -->
			<div class="grid-pane">
				<div class="grid-head">
					<h3 aria-live="polite">{month.name} {month.year}</h3>
					<div class="arrows">
						<button
							type="button"
							class="arrow"
							aria-label="Iepriekšējais mēnesis"
							disabled={monthIndex === 0}
							onclick={() => showMonth(monthIndex - 1)}>←</button
						>
						<button
							type="button"
							class="arrow arrow--next"
							aria-label="Nākamais mēnesis"
							disabled={monthIndex === months.length - 1}
							onclick={() => showMonth(monthIndex + 1)}>→</button
						>
					</div>
				</div>

				<div class="grid">
					{#each LV_WEEKDAYS as weekday (weekday)}
						<span class="weekday" aria-hidden="true">{weekday}</span>
					{/each}
					{#each monthGrid(month) as date, i (date ?? `pad-${i}`)}
						{#if date}
							{@const onDate = byDate.get(date) ?? []}
							{@const school = isSchoolDay(schoolYear, date, onDate)}
							{@const inYear = schoolYear.firstDay <= date && date <= schoolYear.lastDay}
							{@const saturday = isSaturday(date) && inYear}
							{@const statuses = statusesOn(onDate)}
							{@const classes = [
								'day',
								saturday && 'day--saturday',
								statuses.includes('noSchool') && 'day--off',
								date === nextDay && 'day--next',
								date === pickedDate && 'day--picked'
							]}
							{#if saturday || onDate.length}
								<button
									type="button"
									class={classes}
									aria-label={dayLabel(date, onDate, school)}
									aria-pressed={date === pickedDate}
									onclick={() => (pickedDate = date)}
								>
									<span>{Number(date.slice(8))}</span>
									<span class="dots" aria-hidden="true">
										{#each statuses as status (status)}
											<span class="dot dot--{status}"></span>
										{/each}
									</span>
								</button>
							{:else}
								<span class={classes}>
									<span>{Number(date.slice(8))}</span>
									<span class="dots"></span>
								</span>
							{/if}
						{:else}
							<span class="day day--pad" aria-hidden="true"></span>
						{/if}
					{/each}
				</div>
			</div>

			<!-- Entries -->
			<div class="entries">
				<h3>{month.name}</h3>
				{#if monthEntries.length}
					<ul class="entry-list">
						<!-- Keyed by position: editors can add two entries with the same date and title. -->
						{#each monthEntries as entry, i (i)}
							{@const badge = dayAndMonth(entry.date)}
							{@const focused = focusDate ? entryCovers(entry, focusDate) : false}
							{@const tag = tagOf(entry)}
							<li>
								<button
									type="button"
									class="entry entry--{entry.status}"
									class:entry--focused={focused}
									onclick={() => focusEntry(entry)}
								>
									<span class="badge" aria-hidden="true">
										<span class="badge-day">{badge?.day}</span>
										<span class="badge-month">{badge?.month}</span>
									</span>
									<span class="entry-text">
										<span class="entry-title">{titleOf(entry)}</span>
										{#if tag}
											<span class="entry-tag">
												<span class="dot dot--{entry.status}" aria-hidden="true"></span>
												{tag}
											</span>
										{/if}
									</span>
								</button>
							</li>
						{/each}
					</ul>
				{:else if emptyText}
					<p class="empty">{emptyText}</p>
				{/if}

				{#if note}
					<p class="note">{note}</p>
				{/if}
			</div>
		</div>
	</section>
{:else if dev}
	<p class="missing">
		Calendar block: school year <code>{schoolYear === null ? 'not found' : 'has no valid dates'}</code>.
	</p>
{/if}

<style>
	.calendar {
		max-width: var(--page-max);
		margin: 0 auto;
		padding: var(--section-space) var(--page-gutter) 0;
		scroll-margin-top: 24px;
	}

	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 24px;
		margin-bottom: 36px;
	}

	.titles {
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

	h3 {
		margin: 0;
		font: 700 28px / 1 var(--font-display);
		text-transform: uppercase;
		color: var(--color-ink);
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 18px;
		margin: 0;
		padding: 0;
		list-style: none;
		font: 500 var(--text-nav) / 1 var(--font-body);
		color: var(--color-slate);
	}

	.legend li {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.swatch-school {
		width: 12px;
		height: 12px;
		border-radius: 4px;
		background: var(--color-canvas);
		border: 1px solid var(--color-line-strong);
	}

	.dot {
		flex: none;
		width: 8px;
		height: 8px;
		border-radius: 50%;
	}
	.dot--event {
		background: var(--color-event);
	}
	.dot--noSchool {
		background: var(--color-off);
	}
	.dot--pizza {
		background: var(--color-pizza);
	}
	.dot--storyCorner {
		background: var(--color-story);
	}
	.dot--note {
		background: var(--color-note);
	}

	/* Panel */
	.panel {
		display: flex;
		flex-wrap: wrap;
		gap: 14px;
		padding: 14px;
		border: 1px solid var(--color-line);
		border-radius: var(--radius-xl);
		background: var(--color-surface);
	}

	button {
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}

	button:focus-visible {
		outline: 3px solid var(--color-accent);
		outline-offset: 2px;
	}

	/* Months */
	.months {
		flex: 1 1 170px;
		display: flex;
		flex-direction: column;
		gap: 4px;
		max-width: 100%;
		padding: 16px 12px;
		border-radius: 18px;
		background: var(--color-canvas);
	}

	.year {
		padding: 4px 12px 12px;
		font: 700 24px / 1 var(--font-display);
		color: var(--color-ink);
	}

	.month-list {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.month-tab {
		padding: 10px 12px;
		border-radius: 10px;
		text-align: left;
		font: 600 var(--text-button) / 1 var(--font-body);
		color: var(--color-slate);
	}

	.month-tab:hover {
		background: var(--color-line);
	}

	.month-tab[aria-pressed='true'] {
		background: var(--color-accent);
		color: var(--color-ink);
	}

	/* Grid */
	.grid-pane {
		flex: 3 1 420px;
		display: flex;
		flex-direction: column;
		gap: 14px;
		min-width: 0;
		padding: 14px 10px;
	}

	.grid-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 6px;
	}

	.arrows {
		display: flex;
		gap: 8px;
	}

	.arrow {
		width: 40px;
		height: 40px;
		border-radius: 50%;
		border: 1px solid var(--color-line);
		background: var(--color-surface);
		font-size: 16px;
		color: var(--color-ink);
	}

	.arrow:hover:not(:disabled) {
		background: var(--color-canvas);
	}

	.arrow--next {
		border-color: transparent;
		background: var(--color-accent);
	}

	.arrow--next:hover:not(:disabled) {
		background: var(--color-accent-hover);
	}

	.arrow:disabled {
		opacity: 0.35;
		cursor: default;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		gap: 4px;
	}

	.weekday {
		padding: 8px 0;
		text-align: center;
		font: 600 12px / 1 var(--font-body);
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--color-muted);
	}

	.day {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 4px;
		aspect-ratio: 1 / 1;
		max-height: 64px;
		width: 100%;
		border-radius: var(--radius-xs);
		font: 400 var(--text-body) / 1 var(--font-body);
		color: var(--color-slate);
	}

	button.day:hover {
		box-shadow: inset 0 0 0 1px var(--color-line-strong);
	}

	.day--saturday {
		background: var(--color-canvas);
		color: var(--color-ink);
		font-weight: 600;
	}

	.day--off {
		color: var(--color-muted);
	}

	.day--next {
		background: var(--color-accent);
		color: var(--color-ink);
		font-weight: 700;
	}

	.day--picked {
		box-shadow: inset 0 0 0 2px var(--color-ink);
	}

	button.day--picked:hover {
		box-shadow: inset 0 0 0 2px var(--color-ink);
	}

	.dots {
		display: flex;
		gap: 3px;
		height: 6px;
	}

	.dots .dot {
		width: 6px;
		height: 6px;
	}

	.day--next .dots .dot {
		box-shadow: 0 0 0 1.5px #fff;
	}

	/* Entries */
	.entries {
		flex: 2 1 280px;
		display: flex;
		flex-direction: column;
		gap: 14px;
		min-width: 0;
		padding: 22px;
		border-radius: 18px;
		background: var(--color-canvas);
	}

	.entries h3 {
		font-size: 24px;
	}

	.entry-list {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.entry {
		display: flex;
		align-items: center;
		gap: 14px;
		width: 100%;
		padding: 12px;
		border-radius: var(--radius-sm);
		text-align: left;
		transition:
			background-color 0.15s ease,
			box-shadow 0.15s ease;
	}

	.entry:hover {
		background: rgba(255, 255, 255, 0.6);
	}

	.entry--focused,
	.entry--focused:hover {
		background: var(--color-surface);
		box-shadow: 0 6px 20px rgba(19, 26, 34, 0.08);
	}

	.badge {
		flex: none;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: 48px;
		height: 48px;
		border-radius: var(--radius-xs);
		color: var(--color-ink);
	}

	.entry--event .badge {
		background: var(--color-accent-soft);
	}
	.entry--noSchool .badge {
		background: var(--color-line);
	}
	.entry--pizza .badge {
		background: var(--color-pizza-soft);
	}
	.entry--storyCorner .badge {
		background: var(--color-story-soft);
	}
	.entry--note .badge {
		background: var(--color-note-soft);
	}
	.entry--focused .badge {
		background: var(--color-accent);
	}

	.badge-day {
		font: 700 20px / 1 var(--font-display);
	}

	.badge-month {
		font: 600 10px / 1 var(--font-body);
		letter-spacing: 0.08em;
	}

	.entry-text {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.entry-title {
		font: 600 var(--text-button) / 1.3 var(--font-body);
		color: var(--color-ink);
	}

	.entry-tag {
		display: flex;
		align-items: center;
		gap: 6px;
		font: 500 12px / 1.2 var(--font-body);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--color-muted);
	}

	.empty,
	.note {
		margin: 0;
		font: 400 var(--text-button) / 1.5 var(--font-body);
		color: var(--color-muted);
	}

	.note {
		margin-top: auto;
		font-size: 13px;
	}

	.missing {
		margin: 1rem;
		padding: 1rem;
		border: 2px dashed crimson;
		color: crimson;
	}

	/* On narrow screens the month list becomes a scrolling row. */
	@media (max-width: 720px) {
		.months {
			flex-basis: 100%;
			padding: 12px;
		}

		.year {
			padding: 4px 4px 8px;
		}

		.month-list {
			position: relative;
			flex-direction: row;
			overflow-x: auto;
			scrollbar-width: none;
		}

		.month-tab {
			flex: none;
		}

		.grid-pane {
			padding: 4px 0;
		}

		.entries {
			padding: 18px;
		}
	}
</style>
