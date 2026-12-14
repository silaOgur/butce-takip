import { createContext, useContext, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useBudgetData } from './BudgetDataProvider';
import { AccountForm } from '../components/AccountForm';
import { TransactionForm, type TransactionOptions } from '../components/TransactionForm';
import { listAccounts, type AccountInput } from '../db/repositories/accounts';
import { listCategories, listSubcategories } from '../db/repositories/categories';
import { addAccount } from '../services/accounts';
import { createTransaction } from '../services/transactions';
import { fromManualInput, type ManualTransactionInput } from '../domain/transactions';

const EntryContext = createContext<(() => void) | null>(null);

export function TransactionEntryProvider({ children }: { children: ReactNode }) {
  const { db, committed, clearNotice } = useBudgetData();
  const [stage, setStage] = useState<'closed' | 'loading' | 'account' | 'transaction'>('closed');
  const [options, setOptions] = useState<TransactionOptions>({ accounts: [], categories: [], subcategories: [] });
  const [error, setError] = useState('');
  const requestRef = useRef(0);
  const busyRef = useRef(false);
  function dismiss() { requestRef.current += 1; setStage('closed'); }
  function close() { if (!busyRef.current) dismiss(); }
  async function loadOptions() {
    const request = ++requestRef.current;
    setError(''); setStage('loading');
    try {
      const [accounts, categories, subcategories] = await Promise.all([listAccounts(db), listCategories(db), listSubcategories(db)]);
      if (request !== requestRef.current) return;
      setOptions({ accounts, categories, subcategories });
      setStage(accounts.length ? 'transaction' : 'account');
    } catch {
      if (request === requestRef.current) setError('Form bilgileri yüklenemedi. Yeniden deneyin.');
    }
  }
  async function saveAccount(input: AccountInput) {
    busyRef.current = true;
    try {
      await addAccount(db, input);
      committed('Banka hesabı kaydedildi. Şimdi işlemini ekleyebilirsin.');
      await loadOptions();
    } finally { busyRef.current = false; }
  }
  async function saveTransaction(input: ManualTransactionInput) {
    busyRef.current = true;
    try {
      await createTransaction(db, fromManualInput(input));
      committed('İşlem kaydedildi.');
      dismiss();
    } finally { busyRef.current = false; }
  }
  return (
    <EntryContext.Provider value={() => { clearNotice(); void loadOptions(); }}>
      {children}
      <Modal visible={stage !== 'closed'} animationType="slide" onRequestClose={close}>
      {stage === 'account' ? <AccountForm embedded onClose={close} onSave={saveAccount} /> : null}
      {stage === 'transaction' ? <TransactionForm embedded options={options} onClose={close} onSave={saveTransaction} /> : null}
      {stage === 'loading' ? <SafeAreaProvider><SafeAreaView style={styles.loading}>
        {error ? <><Text accessibilityRole="alert">{error}</Text><Pressable accessibilityRole="button" onPress={() => void loadOptions()} style={styles.button}><Text>Yeniden dene</Text></Pressable></> : <><ActivityIndicator /><Text>İşlem formu hazırlanıyor…</Text></>}
        <Pressable accessibilityRole="button" onPress={close} style={styles.button}><Text>Kapat</Text></Pressable>
      </SafeAreaView></SafeAreaProvider> : null}
      </Modal>
    </EntryContext.Provider>
  );
}
export function TransactionEntryButton() {
  const open = useContext(EntryContext);
  return <Pressable accessibilityRole="button" accessibilityLabel="İşlem ekle" onPress={open ?? undefined} style={styles.headerButton}><Text numberOfLines={1} style={styles.buttonText}>+ İşlem Ekle</Text></Pressable>;
}
const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, padding: 24, backgroundColor: '#F5F7F6' },
  button: { paddingHorizontal: 12, paddingVertical: 14 }, buttonText: { color: '#166454', fontSize: 14, fontWeight: '600' },
  headerButton: { height: 44, paddingHorizontal: 10, justifyContent: 'center' },
});
