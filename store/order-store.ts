import { create } from 'zustand';

import {
  type ShishaIngredient,
  type ShishaPayload,
  type TeaGroup,
  type TeaPayload,
  type TeaPrep,
  type Teaware,
} from '@/lib/firestore';

export const SHISHA_STEP = 10;
export const SHISHA_MAX = 100;

export type ShishaStep = 'build' | 'strength' | 'confirm';
export type TeaStep = 'prep' | 'select' | 'setup' | 'confirm';

type ShishaBuilder = {
  type: 'shisha';
  step: ShishaStep;
  ingredients: Partial<Record<ShishaIngredient, number>>;
  history: ShishaIngredient[];
  strength: number;
};

type TeaBuilder = {
  type: 'tea';
  step: TeaStep;
  prep: TeaPrep | null;
  teaId: string | null;
  teaName: string | null;
  teaGroup: TeaGroup | null;
  teaware: Teaware | null;
  temperatureC: number;
};

type Builder = ShishaBuilder | TeaBuilder | null;

type OrderState = {
  builder: Builder;
  // shisha
  startShisha: () => void;
  addIngredient: (id: ShishaIngredient) => boolean;
  undoShisha: () => void;
  setStrength: (n: number) => void;
  setShishaStep: (s: ShishaStep) => void;
  // tea
  startTea: () => void;
  setPrep: (p: TeaPrep) => void;
  selectTea: (input: { id: string; name: string; group: TeaGroup }) => void;
  setTeaware: (t: Teaware) => void;
  setTemperature: (n: number) => void;
  setTeaStep: (s: TeaStep) => void;
  // shared
  reset: () => void;
};

const DEFAULT_TEA_TEMP_BY_GROUP: Record<TeaGroup, number> = {
  green: 70,
  oolong: 95,
  puerh: 95,
};

function totalIngredients(b: ShishaBuilder): number {
  return Object.values(b.ingredients).reduce((a, b) => a + (b ?? 0), 0);
}

export const useOrderStore = create<OrderState>((set, get) => ({
  builder: null,

  startShisha: () =>
    set({
      builder: {
        type: 'shisha',
        step: 'build',
        ingredients: {},
        history: [],
        strength: 5,
      },
    }),

  addIngredient: (id) => {
    const b = get().builder;
    if (!b || b.type !== 'shisha') return false;
    const total = totalIngredients(b);
    if (total >= SHISHA_MAX) return false;
    const next = { ...b.ingredients, [id]: (b.ingredients[id] ?? 0) + SHISHA_STEP };
    set({ builder: { ...b, ingredients: next, history: [...b.history, id] } });
    return true;
  },

  undoShisha: () => {
    const b = get().builder;
    if (!b || b.type !== 'shisha' || b.history.length === 0) return;
    const last = b.history[b.history.length - 1];
    const current = b.ingredients[last] ?? 0;
    const updated = current - SHISHA_STEP;
    const next = { ...b.ingredients };
    if (updated <= 0) delete next[last];
    else next[last] = updated;
    set({ builder: { ...b, ingredients: next, history: b.history.slice(0, -1) } });
  },

  setStrength: (n) => {
    const b = get().builder;
    if (!b || b.type !== 'shisha') return;
    const clamped = Math.max(1, Math.min(10, Math.round(n)));
    set({ builder: { ...b, strength: clamped } });
  },

  setShishaStep: (s) => {
    const b = get().builder;
    if (!b || b.type !== 'shisha') return;
    set({ builder: { ...b, step: s } });
  },

  startTea: () =>
    set({
      builder: {
        type: 'tea',
        step: 'prep',
        prep: null,
        teaId: null,
        teaName: null,
        teaGroup: null,
        teaware: null,
        temperatureC: 90,
      },
    }),

  setPrep: (p) => {
    const b = get().builder;
    if (!b || b.type !== 'tea') return;
    set({ builder: { ...b, prep: p, step: 'select' } });
  },

  selectTea: ({ id, name, group }) => {
    const b = get().builder;
    if (!b || b.type !== 'tea') return;
    set({
      builder: {
        ...b,
        teaId: id,
        teaName: name,
        teaGroup: group,
        temperatureC: DEFAULT_TEA_TEMP_BY_GROUP[group],
        step: 'setup',
      },
    });
  },

  setTeaware: (t) => {
    const b = get().builder;
    if (!b || b.type !== 'tea') return;
    set({ builder: { ...b, teaware: t } });
  },

  setTemperature: (n) => {
    const b = get().builder;
    if (!b || b.type !== 'tea') return;
    const clamped = Math.max(60, Math.min(100, Math.round(n)));
    set({ builder: { ...b, temperatureC: clamped } });
  },

  setTeaStep: (s) => {
    const b = get().builder;
    if (!b || b.type !== 'tea') return;
    set({ builder: { ...b, step: s } });
  },

  reset: () => set({ builder: null }),
}));

// Selectors / extractors for payloads to write to Firestore.

export function shishaTotal(b: ShishaBuilder): number {
  return totalIngredients(b);
}

export function buildShishaPayload(b: ShishaBuilder): ShishaPayload {
  return { ingredients: b.ingredients, strength: b.strength };
}

export function buildTeaPayload(b: TeaBuilder): TeaPayload | null {
  if (!b.prep || !b.teaId || !b.teaName || !b.teaGroup || !b.teaware) return null;
  return {
    prep: b.prep,
    teaId: b.teaId,
    teaName: b.teaName,
    teaGroup: b.teaGroup,
    teaware: b.teaware,
    temperatureC: b.temperatureC,
  };
}
