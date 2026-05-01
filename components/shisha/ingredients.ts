import { Palette } from '@/constants/theme';
import type { IngredientId } from '@/store/order-store';

export type Ingredient = {
  id: IngredientId;
  name: string;
  color: string;
  emoji: string;
};

export const INGREDIENTS: Ingredient[] = [
  { id: 'apple', name: 'Apple', color: Palette.apple, emoji: '🍏' },
  { id: 'mango', name: 'Mango', color: Palette.mango, emoji: '🥭' },
  { id: 'lemon', name: 'Lemon', color: Palette.lemon, emoji: '🍋' },
  { id: 'grape', name: 'Grape', color: Palette.grape, emoji: '🍇' },
  { id: 'strawberry', name: 'Strawberry', color: Palette.strawberry, emoji: '🍓' },
  { id: 'mint', name: 'Mint', color: Palette.mint, emoji: '🌿' },
  { id: 'ice', name: 'Ice', color: Palette.ice, emoji: '🧊' },
];

export const INGREDIENT_BY_ID = Object.fromEntries(
  INGREDIENTS.map((i) => [i.id, i]),
) as Record<IngredientId, Ingredient>;
