import { createContext, useCallback, useContext, useMemo, useReducer, type ReactNode } from 'react';

export type IngredientId =
  | 'apple'
  | 'mango'
  | 'lemon'
  | 'grape'
  | 'strawberry'
  | 'peach'
  | 'watermelon'
  | 'blueberry'
  | 'mint'
  | 'basil'
  | 'eucalyptus'
  | 'ice';

export type ShishaOrder = {
  ingredients: IngredientId[]; // ordered list, each = 10%, max 10
  strength: number; // 1..10
};

export type TeaMethod = 'gongfu' | 'single';
export type TeaCategory = 'green' | 'puerh' | 'oolong';
export type TeawareId = 'glass' | 'clay' | 'decorated';

export type TeaOrder = {
  method: TeaMethod | null;
  teaId: string | null;
  category: TeaCategory | null;
  teaware: TeawareId | null;
  temperature: number; // 60..100
};

type State = {
  shisha: ShishaOrder;
  tea: TeaOrder;
};

type Action =
  | { type: 'shisha/add'; ingredient: IngredientId }
  | { type: 'shisha/undo' }
  | { type: 'shisha/reset' }
  | { type: 'shisha/strength'; value: number }
  | { type: 'shisha/apply-premix'; ingredients: IngredientId[] }
  | { type: 'tea/method'; value: TeaMethod }
  | { type: 'tea/select'; teaId: string; category: TeaCategory }
  | { type: 'tea/teaware'; value: TeawareId }
  | { type: 'tea/temperature'; value: number }
  | { type: 'tea/reset' };

const initialState: State = {
  shisha: { ingredients: [], strength: 5 },
  tea: { method: null, teaId: null, category: null, teaware: null, temperature: 85 },
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'shisha/add': {
      if (state.shisha.ingredients.length >= 10) return state;
      return { ...state, shisha: { ...state.shisha, ingredients: [...state.shisha.ingredients, action.ingredient] } };
    }
    case 'shisha/undo': {
      if (state.shisha.ingredients.length === 0) return state;
      return {
        ...state,
        shisha: { ...state.shisha, ingredients: state.shisha.ingredients.slice(0, -1) },
      };
    }
    case 'shisha/reset':
      return { ...state, shisha: initialState.shisha };
    case 'shisha/strength':
      return { ...state, shisha: { ...state.shisha, strength: action.value } };
    case 'shisha/apply-premix':
      return {
        ...state,
        shisha: {
          ...state.shisha,
          ingredients: action.ingredients.slice(0, 10),
        },
      };
    case 'tea/method':
      return { ...state, tea: { ...state.tea, method: action.value } };
    case 'tea/select':
      return {
        ...state,
        tea: {
          ...state.tea,
          teaId: action.teaId,
          category: action.category,
          temperature: action.category === 'green' ? 70 : 95,
        },
      };
    case 'tea/teaware':
      return { ...state, tea: { ...state.tea, teaware: action.value } };
    case 'tea/temperature':
      return { ...state, tea: { ...state.tea, temperature: action.value } };
    case 'tea/reset':
      return { ...state, tea: initialState.tea };
  }
}

type OrderContextValue = State & {
  addIngredient: (ingredient: IngredientId) => void;
  undoIngredient: () => void;
  resetShisha: () => void;
  setStrength: (value: number) => void;
  applyPremix: (ingredients: IngredientId[]) => void;
  setMethod: (value: TeaMethod) => void;
  selectTea: (teaId: string, category: TeaCategory) => void;
  setTeaware: (value: TeawareId) => void;
  setTemperature: (value: number) => void;
  resetTea: () => void;
};

const OrderContext = createContext<OrderContextValue | null>(null);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const addIngredient = useCallback((ingredient: IngredientId) => dispatch({ type: 'shisha/add', ingredient }), []);
  const undoIngredient = useCallback(() => dispatch({ type: 'shisha/undo' }), []);
  const resetShisha = useCallback(() => dispatch({ type: 'shisha/reset' }), []);
  const setStrength = useCallback((value: number) => dispatch({ type: 'shisha/strength', value }), []);
  const applyPremix = useCallback(
    (ingredients: IngredientId[]) => dispatch({ type: 'shisha/apply-premix', ingredients }),
    [],
  );
  const setMethod = useCallback((value: TeaMethod) => dispatch({ type: 'tea/method', value }), []);
  const selectTea = useCallback(
    (teaId: string, category: TeaCategory) => dispatch({ type: 'tea/select', teaId, category }),
    [],
  );
  const setTeaware = useCallback((value: TeawareId) => dispatch({ type: 'tea/teaware', value }), []);
  const setTemperature = useCallback((value: number) => dispatch({ type: 'tea/temperature', value }), []);
  const resetTea = useCallback(() => dispatch({ type: 'tea/reset' }), []);

  const value = useMemo<OrderContextValue>(
    () => ({
      ...state,
      addIngredient,
      undoIngredient,
      resetShisha,
      setStrength,
      applyPremix,
      setMethod,
      selectTea,
      setTeaware,
      setTemperature,
      resetTea,
    }),
    [state, addIngredient, undoIngredient, resetShisha, setStrength, applyPremix, setMethod, selectTea, setTeaware, setTemperature, resetTea],
  );

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrder(): OrderContextValue {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error('useOrder must be used within OrderProvider');
  return ctx;
}

export function ingredientPercentages(ingredients: IngredientId[]): Record<IngredientId, number> {
  const counts: Record<IngredientId, number> = {
    apple: 0, mango: 0, lemon: 0, grape: 0, strawberry: 0, peach: 0,
    watermelon: 0, blueberry: 0, mint: 0, basil: 0, eucalyptus: 0, ice: 0,
  };
  for (const i of ingredients) counts[i] += 10;
  return counts;
}
