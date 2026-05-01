import { type TeaGroup } from './firestore';

export type TeaCatalogEntry = {
  id: string;
  name: string;
  group: TeaGroup;
  description: string;
};

export const TEAS: TeaCatalogEntry[] = [
  {
    id: 'dragon-well',
    name: 'Dragon Well',
    group: 'green',
    description:
      'Pan-fired Hangzhou green tea. Chestnut, fresh grass, a soft buttery finish.',
  },
  {
    id: 'gyokuro',
    name: 'Gyokuro',
    group: 'green',
    description:
      'Shade-grown Japanese green. Deep umami, silky texture, marine sweetness.',
  },
  {
    id: 'sencha',
    name: 'Sencha',
    group: 'green',
    description:
      'Bright Japanese steamed green. Vegetal, citrus zest, clean astringency.',
  },
  {
    id: 'shou-puerh',
    name: 'Shou Pu-erh',
    group: 'puerh',
    description:
      'Ripe, fermented Yunnan tea. Earthy, woody, smooth — quite forgiving.',
  },
  {
    id: 'sheng-puerh',
    name: 'Sheng Pu-erh',
    group: 'puerh',
    description:
      'Raw Pu-erh aged naturally. Complex, slightly bitter, evolves with each steep.',
  },
  {
    id: 'tieguanyin',
    name: 'Tie Guan Yin',
    group: 'oolong',
    description:
      'Iron Goddess. Floral, orchid-like, creamy. A classic light oolong.',
  },
  {
    id: 'da-hong-pao',
    name: 'Da Hong Pao',
    group: 'oolong',
    description:
      'Wuyi rock oolong. Roasted, mineral, dark stone fruit, long finish.',
  },
  {
    id: 'mi-lan-xiang',
    name: 'Mi Lan Xiang',
    group: 'oolong',
    description:
      'Phoenix Dancong. Honey orchid aroma, bright fruit, lingering sweetness.',
  },
];

export const TEA_GROUP_LABELS: Record<TeaGroup, string> = {
  green: 'Green Teas',
  puerh: 'Pu-erh Teas',
  oolong: 'Oolong Teas',
};

export function teasByGroup(group: TeaGroup) {
  return TEAS.filter((t) => t.group === group);
}

export function teaById(id: string): TeaCatalogEntry | null {
  return TEAS.find((t) => t.id === id) ?? null;
}
