<script lang="ts">
	import { dev } from '$app/env';
	import type { Component } from 'svelte';
	import type { Block } from '#lib/types.ts';
	import { blockComponents } from './registry';

	let { blocks }: { blocks: Block[] } = $props();

	function componentFor(block: Block) {
		return blockComponents[block.type] as Component<Block> | undefined;
	}
</script>

{#each blocks as block, i (i)}
	{@const BlockComponent = componentFor(block)}
	{#if BlockComponent}
		<BlockComponent {...block} />
	{:else if dev}
		<p class="block-missing">Unknown block type: <code>{block.type}</code></p>
	{/if}
{/each}

<style>
	.block-missing {
		margin: 1rem;
		padding: 1rem;
		border: 2px dashed crimson;
		color: crimson;
	}
</style>
