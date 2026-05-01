import { Palette } from '@/constants/theme';
import type { IngredientId } from '@/store/order-store';

export type Ingredient = {
  id: IngredientId;
  name: string;
  color: string;
  emoji: string;
};

export type FlavorGroupId = 'mixes' | 'fruity' | 'mint' | 'cold';

export type FlavorGroup = {
  id: FlavorGroupId;
  label: string;
  ingredients: Ingredient[];
};

export const INGREDIENTS: Ingredient[] = [
  { id: 'apple', name: 'Apple', color: Palette.apple, emoji: '🍏' },
  { id: 'mango', name: 'Mango', color: Palette.mango, emoji: '🥭' },
  { id: 'lemon', name: 'Lemon', color: Palette.lemon, emoji: '🍋' },
  { id: 'grape', name: 'Grape', color: Palette.grape, emoji: '🍇' },
  { id: 'strawberry', name: 'Strawberry', color: Palette.strawberry, emoji: '🍓' },
  { id: 'peach', name: 'Peach', color: Palette.peach, emoji: '🍑' },
  { id: 'watermelon', name: 'Watermelon', color: Palette.watermelon, emoji: '🍉' },
  { id: 'blueberry', name: 'Blueberry', color: Palette.blueberry, emoji: '🫐' },
  { id: 'mint', name: 'Mint', color: Palette.mint, emoji: '🌿' },
  { id: 'basil', name: 'Basil', color: Palette.basil, emoji: '🌱' },
  { id: 'eucalyptus', name: 'Eucalyptus', color: Palette.eucalyptus, emoji: '🍃' },
  { id: 'ice', name: 'Ice', color: Palette.ice, emoji: '🧊' },
];

export const INGREDIENT_BY_ID = Object.fromEntries(
  INGREDIENTS.map((i) => [i.id, i]),
) as Record<IngredientId, Ingredient>;

export const FLAVOR_GROUPS: FlavorGroup[] = [
  {
    id: 'mixes',
    label: 'Mixes',
    ingredients: [], // populated separately — see premixes.ts
  },
  {
    id: 'fruity',
    label: 'Fruity',
    ingredients: [
      INGREDIENT_BY_ID.apple,
      INGREDIENT_BY_ID.mango,
      INGREDIENT_BY_ID.peach,
      INGREDIENT_BY_ID.strawberry,
      INGREDIENT_BY_ID.watermelon,
      INGREDIENT_BY_ID.grape,
      INGREDIENT_BY_ID.blueberry,
      INGREDIENT_BY_ID.lemon,
    ],
  },
  {
    id: 'mint',
    label: 'Herbs',
    ingredients: [
      INGREDIENT_BY_ID.mint,
      INGREDIENT_BY_ID.basil,
      INGREDIENT_BY_ID.eucalyptus,
    ],
  },
  {
    id: 'cold',
    label: 'Cold',
    ingredients: [
      INGREDIENT_BY_ID.ice,
    ],
  },
];
