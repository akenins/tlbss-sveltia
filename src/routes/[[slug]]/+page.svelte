<script lang="ts">
	import BlockRenderer from '#lib/blocks/BlockRenderer.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.page.title} | {data.settings.siteTitle}</title>
	{#if data.page.description}
		<meta name="description" content={data.page.description} />
	{/if}
</svelte:head>

<BlockRenderer blocks={data.page.blocks} />
