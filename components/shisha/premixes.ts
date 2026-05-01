import type { IngredientId } from '@/store/order-store';

import { INGREDIENT_BY_ID } from './ingredients';

export type Premix = {
  id: string;
  name: string;
  description: string;
  /** Exactly 10 entries — one per 10% slot. */
  ingredients: IngredientId[];
};

/**
 * Curated mixes recommended by our shisha masters. Each entry must contain
 * exactly 10 ingredient slots (one per 10% of bowl fill).
 */
export const PREMIXES: Premix[] = [
  {
    id: 'klasik',
    name: 'Klasik',
    description: 'Apple & mint — the timeless opener.',
    ingredients: [
      'apple', 'apple', 'apple', 'apple', 'apple', 'apple', 'apple',
      'mint', 'mint', 'mint',
    ],
  },
  {
    id: 'lady-killer',
    name: 'Lady Killer',
    description: 'Strawberry, watermelon, ice — sweet and cold.',
    ingredients: [
      'strawberry', 'strawberry', 'strawberry',
      'watermelon', 'watermelon', 'watermelon', 'watermelon',
      'ice', 'ice', 'ice',
    ],
  },
  {
    id: 'mojito',
    name: 'Mojito',
    description: 'Mint, lemon, ice — a clean herbal hit.',
    ingredients: [
      'mint', 'mint', 'mint', 'mint',
      'lemon', 'lemon', 'lemon',
      'ice', 'ice', 'ice',
    ],
  },
  {
    id: 'tropical-storm',
    name: 'Tropical Storm',
    description: 'Mango, peach, watermelon, ice.',
    ingredients: [
      'mango', 'mango', 'mango',
      'peach', 'peach', 'peach',
      'watermelon', 'watermelon',
      'ice', 'ice',
    ],
  },
  {
    id: 'forest-grove',
    name: 'Forest Grove',
    description: 'Eucalyptus, basil, mint, ice — deep and cool.',
    ingredients: [
      'eucalyptus', 'eucalyptus', 'eucalyptus',
      'basil', 'basil', 'basil',
      'mint', 'mint',
      'ice', 'ice',
    ],
  },
  {
    id: 'berry-garden',
    name: 'Berry Garden',
    description: 'Strawberry, blueberry, grape, mint.',
    ingredients: [
      'strawberry', 'strawberry', 'strawberry',
      'blueberry', 'blueberry', 'blueberry',
      'grape', 'grape',
      'mint', 'mint',
    ],
  },
];

/**
 * For preview purposes — returns the up-to-4 distinct ingredients in a premix
 * with their slot counts, sorted by descending count.
 */
export function premixHighlights(premix: Premix): { id: IngredientId; color: string; count: number }[] {
  const counts: Partial<Record<IngredientId, number>> = {};
  for (const id of premix.ingredients) {
    counts[id] = (counts[id] ?? 0) + 1;
  }
  return (Object.entries(counts) as [IngredientId, number][])
    .map(([id, count]) => ({ id, color: INGREDIENT_BY_ID[id].color, count }))
    .sort((a, b) => b.count - a.count);
}
