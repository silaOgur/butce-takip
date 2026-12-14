import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBudgetData } from '../state/BudgetDataProvider';
import { listRecentTransactions, type TransactionRecord } from '../db/repositories/transactions';
import { formatMoney } from '../domain/money';
import { transactionLabels } from '../domain/transactions';

export function MonthlyComparisonScreen() {
  const { db, revision, notice } = useBudgetData();
  const [records, setRecords] = useState<TransactionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setError('');
    try { setRecords(await listRecentTransactions(db)); }
    catch { setError('Kayıtlar yüklenemedi. Kaydettiğiniz işlemi tekrar eklemeyin; yeniden yüklemeyi deneyin.'); }
    finally { setLoading(false); }
  }, [db]);
  useEffect(() => { void load(); }, [load, revision]);
  return (
    <SafeAreaView style={styles.root} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>Aylık Karşılaştırma</Text>
        <Text style={styles.help}>İşlem eklemek için sağ üstteki + İşlem Ekle düğmesini kullan. Son kayıtlarını aşağıda görebilirsin.</Text>
        {notice ? <Text accessibilityRole="alert" style={styles.notice}>{notice}</Text> : null}
        <Text accessibilityRole="header" style={styles.subtitle}>Son eklenen 10 işlem · tüm aylar</Text>
        {loading ? <ActivityIndicator /> : error ? <View><Text accessibilityRole="alert">{error}</Text><Pressable accessibilityRole="button" onPress={() => void load()} style={styles.retry}><Text>Yeniden yükle</Text></Pressable></View>
          : !records.length ? <Text style={styles.help}>Henüz işlem yok. İlk gelir, gider veya kredi girişini ekleyebilirsin.</Text>
          : records.map((record) => <View key={record.id} style={styles.card}>
            <Text style={styles.subtitle}>{transactionLabels[record.kind]} · {record.categoryName}</Text>
            <Text style={styles.amount}>{formatMoney(record.amountCents)}</Text>
            <Text>{record.description}</Text>
            {record.subcategoryName ? <Text style={styles.help}>Alt kategori: {record.subcategoryName}</Text> : null}
            <Text style={styles.help}>{record.transactionDate} · {record.bankName} / {record.accountName}</Text>
          </View>)}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F7F6' }, content: { padding: 24, gap: 18, paddingBottom: 48 },
  title: { fontSize: 26, fontWeight: '700', color: '#182D27' }, subtitle: { fontSize: 17, fontWeight: '600', color: '#182D27' },
  help: { fontSize: 15, lineHeight: 23, color: '#52665E' }, notice: { color: '#166454', fontSize: 16 },
  card: { padding: 20, gap: 12, borderRadius: 16, backgroundColor: '#FFFFFF', borderColor: '#DEE7E2', borderWidth: 1 },
  amount: { color: '#166454', fontSize: 23, fontWeight: '700' }, retry: { padding: 16 },
});
