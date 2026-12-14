import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AccountForm } from '../components/AccountForm';
import { useBudgetData } from '../state/BudgetDataProvider';
import { listAccounts, type Account, type AccountInput } from '../db/repositories/accounts';
import { formatMoney } from '../domain/money';
import { addAccount } from '../services/accounts';

export function HomeScreen() {
  const { db, revision, notice, committed, clearNotice } = useBudgetData();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setError('');
    try { setAccounts(await listAccounts(db)); }
    catch { setError('Hesaplar yüklenemedi. Yeniden deneyin.'); }
    finally { setLoading(false); }
  }, [db]);
  useEffect(() => { void load(); }, [load, revision]);
  async function save(input: AccountInput) {
    await addAccount(db, input);
    setFormOpen(false); committed('Banka hesabı kaydedildi.');
  }
  return (
    <SafeAreaView style={styles.root} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>Banka hesaplarım</Text>
        {notice ? <Text accessibilityRole="alert" style={styles.notice}>{notice}</Text> : null}
        {loading ? <ActivityIndicator /> : error ? (
          <View style={styles.card}><Text accessibilityRole="alert">{error}</Text><Pressable onPress={() => void load()} accessibilityRole="button" style={styles.button}><Text style={styles.buttonText}>Yeniden dene</Text></Pressable></View>
        ) : accounts.length === 0 ? (
          <View style={styles.card}><Text style={styles.subtitle}>İlk banka hesabını ekle</Text><Text style={styles.body}>İşlem girebilmek için önce banka adı, hesap adı ve açılış bakiyeni kaydet.</Text></View>
        ) : accounts.map((account) => (
          <View key={account.id} style={styles.card}>
            <Text style={styles.subtitle}>{account.bankName} · {account.name}</Text>
            <Text style={styles.balance}>{formatMoney(account.balanceCents)}</Text>
            <Text style={styles.body}>Açılış bakiyesi: {formatMoney(account.openingBalanceCents)}</Text>
          </View>
        ))}
        {!loading && !error ? <Pressable onPress={() => { clearNotice(); setFormOpen(true); }} accessibilityRole="button" style={styles.button}><Text style={styles.buttonText}>{accounts.length ? '+ Banka hesabı ekle' : 'İlk hesabını ekle'}</Text></Pressable> : null}
      </ScrollView>
      {formOpen ? <AccountForm onClose={() => setFormOpen(false)} onSave={save} /> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F7F6' }, content: { padding: 24, gap: 18, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: '700', color: '#182D27' }, subtitle: { fontSize: 18, fontWeight: '600', color: '#182D27' },
  card: { padding: 22, borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DEE7E2', gap: 12 },
  body: { fontSize: 15, lineHeight: 23, color: '#52665E' }, balance: { fontSize: 24, fontWeight: '700', color: '#166454' },
  button: { padding: 18, backgroundColor: '#166454', borderRadius: 12, alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' }, notice: { color: '#166454', fontSize: 16 },
});
