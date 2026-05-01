import { CATEGORY_LABELS, TEA_BY_ID } from '@/components/tea/teas';
import { type TeaGroup } from './firestore';

export const TEA_GROUP_LABELS: Record<TeaGroup, string> = CATEGORY_LABELS;

export function teaName(id: string): string {
  return TEA_BY_ID[id]?.name ?? id;
}
