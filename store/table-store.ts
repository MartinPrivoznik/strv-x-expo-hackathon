import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type TableState = {
  tableId: string | null;
  tableLabel: string | null;
  hydrated: boolean;
  setTable: (tableId: string, tableLabel: string) => void;
  clearTable: () => void;
};

export const useTableStore = create<TableState>()(
  persist(
    (set) => ({
      tableId: null,
      tableLabel: null,
      hydrated: false,
      setTable: (tableId, tableLabel) => set({ tableId, tableLabel }),
      clearTable: () => set({ tableId: null, tableLabel: null }),
    }),
    {
      name: 'tearoom.table',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ tableId: state.tableId, tableLabel: state.tableLabel }),
      onRehydrateStorage: () => (state) => {
        state?.hydrated && (state.hydrated = true);
        if (state) state.hydrated = true;
      },
    },
  ),
);
