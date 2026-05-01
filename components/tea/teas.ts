import { Palette } from '@/constants/theme';
import type { TeaCategory, TeawareId } from '@/store/order-store';

export type Tea = {
  id: string;
  name: string;
  category: TeaCategory;
  origin: string;
  description: string;
  leafColor: string;
  defaultTemp: number;
  /** Price in Czech koruna (CZK / Kč). */
  priceCzk: number;
};

export const TEAS: Tea[] = [
  {
    id: 'dragon-well',
    name: 'Dragon Well',
    category: 'green',
    origin: 'Hangzhou, China',
    description: 'Pan-fired green tea with chestnut sweetness and a flat, jade-green leaf.',
    leafColor: '#7FB893',
    defaultTemp: 70,
    priceCzk: 80,
  },
  {
    id: 'gyokuro',
    name: 'Gyokuro',
    category: 'green',
    origin: 'Uji, Japan',
    description: 'Shade-grown to deepen umami. Soft, marine, and grassy.',
    leafColor: '#3F5A45',
    defaultTemp: 60,
    priceCzk: 120,
  },
  {
    id: 'sencha',
    name: 'Sencha',
    category: 'green',
    origin: 'Shizuoka, Japan',
    description: 'Bright and vegetal with a clean, refreshing finish.',
    leafColor: '#6FA078',
    defaultTemp: 75,
    priceCzk: 60,
  },
  {
    id: 'shou-puerh',
    name: 'Shou Pu-erh',
    category: 'puerh',
    origin: 'Yunnan, China',
    description: 'Fully fermented, deep and earthy with notes of damp wood and cocoa.',
    leafColor: '#3A2A1F',
    defaultTemp: 95,
    priceCzk: 90,
  },
  {
    id: 'sheng-puerh',
    name: 'Sheng Pu-erh',
    category: 'puerh',
    origin: 'Yunnan, China',
    description: 'Raw and aged. Bright, floral, with a long, lingering bitterness.',
    leafColor: '#5C4A3A',
    defaultTemp: 95,
    priceCzk: 110,
  },
  {
    id: 'tie-guan-yin',
    name: 'Tie Guan Yin',
    category: 'oolong',
    origin: 'Anxi, China',
    description: 'Lightly oxidized oolong. Orchid aromatics and creamy finish.',
    leafColor: '#A6C36F',
    defaultTemp: 90,
    priceCzk: 70,
  },
  {
    id: 'da-hong-pao',
    name: 'Da Hong Pao',
    category: 'oolong',
    origin: 'Wuyi, China',
    description: 'Roasted rock oolong. Dark stone fruit, mineral depth, long finish.',
    leafColor: '#7A4B2A',
    defaultTemp: 95,
    priceCzk: 120,
  },
  {
    id: 'mi-lan-xiang',
    name: 'Mi Lan Xiang',
    category: 'oolong',
    origin: 'Phoenix, China',
    description: 'Honey orchid Dan Cong. Intensely floral with a honeyed texture.',
    leafColor: '#C97D60',
    defaultTemp: 95,
    priceCzk: 100,
  },
];

export const TEA_BY_ID = Object.fromEntries(TEAS.map((t) => [t.id, t])) as Record<string, Tea>;

export const CATEGORY_LABELS: Record<TeaCategory, string> = {
  green: 'Green Teas',
  puerh: 'Pu-erh Teas',
  oolong: 'Oolong Teas',
};

// One teapot color per family — inspired by traditional Yixing/celadon clays.
// All teas in the same family share the vessel; the brewed liquid (cup, glass-pot
// inside) varies per individual tea via its leafColor.
export const CATEGORY_COLORS: Record<TeaCategory, string> = {
  green: '#8DA682',  // muted celadon — light sage clay
  oolong: '#A05A3F', // red Yixing clay — terracotta
  puerh: '#4A2E20',  // deep zisha — dark brown
};

export const CATEGORY_DESCRIPTIONS: Record<TeaCategory, string> = {
  green: 'Light, fresh, vegetal — quick steeps at lower temperatures.',
  puerh: 'Deep, earthy, aged — full-bodied infusions with long finish.',
  oolong: 'Layered between green and black — floral to roasted.',
};

export const TEAWARE: { id: TeawareId; name: string; subtitle: string; color: string; emoji: string }[] = [
  { id: 'glass', name: 'Glass set', subtitle: 'Modern, transparent', color: Palette.ice, emoji: '🥃' },
  { id: 'clay', name: 'Clay set', subtitle: 'Traditional, minimal', color: Palette.clay, emoji: '🍶' },
  { id: 'decorated', name: 'Decorated set', subtitle: 'Ornamental, hand-painted', color: Palette.gold, emoji: '🏮' },
];
