import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { connect } from '../db/connection';
import type { DatabaseConnection } from '../db/types';

type DataContext = { db: DatabaseConnection; revision: number; notice: string; committed: (message: string) => void; clearNotice: () => void };
const Context = createContext<DataContext | null>(null);

export function BudgetDataProvider({ children }: { children: ReactNode }) {
  const nativeDb = useSQLiteContext();
  const db = useMemo(() => connect(nativeDb), [nativeDb]);
  const [revision, setRevision] = useState(0);
  const [notice, setNotice] = useState('');
  const committed = useCallback((message: string) => { setRevision((v) => v + 1); setNotice(message); }, []);
  const clearNotice = useCallback(() => setNotice(''), []);
  return <Context.Provider value={{ db, revision, notice, committed, clearNotice }}>{children}</Context.Provider>;
}
export function useBudgetData(): DataContext {
  const context = useContext(Context);
  if (!context) throw new Error('BudgetDataProvider gerekli.');
  return context;
}
