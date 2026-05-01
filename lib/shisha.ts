import { INGREDIENT_BY_ID } from '@/components/shisha/ingredients';
import { type ShishaIngredient } from './firestore';

export function ingredientLabel(id: string): string {
  return INGREDIENT_BY_ID[id as ShishaIngredient]?.name ?? id;
}

/**
 * Convert main's ordered-array ingredient list (each entry = 10%)
 * into the percentage map used in the Firestore order payload.
 */
export function ingredientArrayToPercents(
  ids: string[],
): Partial<Record<ShishaIngredient, number>> {
  const out: Partial<Record<ShishaIngredient, number>> = {};
  for (const raw of ids) {
    const id = raw as ShishaIngredient;
    out[id] = (out[id] ?? 0) + 10;
  }
  return out;
}
