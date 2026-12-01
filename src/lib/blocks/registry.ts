import type { Component } from 'svelte';
import type { Block, BlockType } from '#lib/types.ts';
import Calendar from './Calendar.svelte';
import CtaPanel from './CtaPanel.svelte';
import Faq from './Faq.svelte';
import FeatureCards from './FeatureCards.svelte';
import Hero from './Hero.svelte';
import QuickLinks from './QuickLinks.svelte';
import RichText from './RichText.svelte';
import TextImage from './TextImage.svelte';

/**
 * Maps each block `type` (as stored by Sveltia CMS) to its Svelte component.
 *
 * Adding a block:
 *   1. Add its fields under `blocks.types` in static/admin/config.yml
 *   2. Add its interface to the `Block` union in src/lib/types.ts
 *   3. Create src/lib/blocks/<Name>.svelte (props = the block object).
 *      Each block owns its own outer spacing and max-width.
 *   4. Register it here — TypeScript errors until every type is mapped.
 */
type BlockComponents = {
	[T in BlockType]: Component<Extract<Block, { type: T }>>;
};

export const blockComponents: BlockComponents = {
	hero: Hero,
	textImage: TextImage,
	featureCards: FeatureCards,
	quickLinks: QuickLinks,
	faq: Faq,
	ctaPanel: CtaPanel,
	calendar: Calendar,
	richText: RichText
};
