import { type ShishaIngredient } from './firestore';

export type ShishaIngredientMeta = {
  id: ShishaIngredient;
  name: string;
  emoji: string;
};

export const SHISHA_INGREDIENTS: ShishaIngredientMeta[] = [
  { id: 'apple', name: 'Apple', emoji: '🍎' },
  { id: 'mango', name: 'Mango', emoji: '🥭' },
  { id: 'lemon', name: 'Lemon', emoji: '🍋' },
  { id: 'grape', name: 'Grape', emoji: '🍇' },
  { id: 'strawberry', name: 'Strawberry', emoji: '🍓' },
  { id: 'mint', name: 'Mint', emoji: '🌿' },
  { id: 'ice', name: 'Ice', emoji: '🧊' },
];

export function ingredientLabel(id: ShishaIngredient): string {
  return SHISHA_INGREDIENTS.find((i) => i.id === id)?.name ?? id;
}
