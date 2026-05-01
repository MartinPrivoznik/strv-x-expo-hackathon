import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

export type TableSession = {
  id: string;
  label: string;
  startedAt: number;
};

type TableContextValue = {
  table: TableSession | null;
  setTable: (id: string, label?: string) => void;
  clearTable: () => void;
};

const TableContext = createContext<TableContextValue | null>(null);

export function TableProvider({ children }: { children: ReactNode }) {
  const [table, setTableState] = useState<TableSession | null>(null);

  const setTable = useCallback((id: string, label?: string) => {
    setTableState({
      id,
      label: label ?? `Table ${id.replace(/[^0-9]/g, '') || id}`,
      startedAt: Date.now(),
    });
  }, []);

  const clearTable = useCallback(() => setTableState(null), []);

  const value = useMemo<TableContextValue>(
    () => ({ table, setTable, clearTable }),
    [table, setTable, clearTable],
  );

  return <TableContext.Provider value={value}>{children}</TableContext.Provider>;
}

export function useTable(): TableContextValue {
  const ctx = useContext(TableContext);
  if (!ctx) throw new Error('useTable must be used within TableProvider');
  return ctx;
}
