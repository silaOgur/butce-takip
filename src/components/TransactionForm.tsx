import { useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { localToday } from '../domain/dates';
import { formatMoney } from '../domain/money';
import { transactionLabels, type ManualTransactionInput, type TransactionKind } from '../domain/transactions';
import type { Account } from '../db/repositories/accounts';
import type { Category, Subcategory } from '../db/repositories/categories';

export type TransactionOptions = { accounts: Account[]; categories: Category[]; subcategories: Subcategory[] };
type Props = { embedded?: boolean; options: TransactionOptions; onSave: (input: ManualTransactionInput) => Promise<void>; onClose: () => void };

function Choice({ label, selected, disabled, onPress }: { label: string; selected: boolean; disabled: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: selected, disabled }} disabled={disabled} onPress={onPress} style={[styles.choice, selected && styles.selected]}><Text style={styles.choiceText}>{label}</Text></Pressable>;
}

export function TransactionForm({ options, onSave, onClose, embedded = false }: Props) {
  const [kind, setKind] = useState<TransactionKind>('expense');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [newCategory, setNewCategory] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [subcategoryId, setSubcategoryId] = useState<number | null>(null);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [transactionDate, setTransactionDate] = useState(localToday);
  const [accountId, setAccountId] = useState(options.accounts[0]?.id ?? 0);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const [error, setError] = useState('');

  async function save() {
    if (savingRef.current) return;
    savingRef.current = true; setSaving(true); setError('');
    try {
      await onSave({ kind, accountId, category: newCategory ? { mode: 'new', name: categoryName } : { mode: 'existing', id: categoryId ?? 0 }, subcategoryId, description, amount, transactionDate });
    } catch (e) { setError(e instanceof Error ? e.message : 'İşlem kaydedilemedi. Girdileriniz korundu.'); }
    finally { savingRef.current = false; setSaving(false); }
  }
  const content = (
      <SafeAreaProvider><SafeAreaView style={styles.root}>
        <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView style={styles.formScroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
            <View style={styles.header}><Text accessibilityRole="header" style={styles.title}>İşlem ekle</Text><Pressable accessibilityRole="button" disabled={saving} onPress={onClose} style={styles.close}><Text>Kapat</Text></Pressable></View>
            <Text style={styles.label}>İşlem türü</Text>
            <View style={styles.choices}>{(['income', 'expense', 'credit'] as const).map((type) => <Choice key={type} label={transactionLabels[type]} selected={kind === type} disabled={saving} onPress={() => { setKind(type); setCategoryId(null); setSubcategoryId(null); setNewCategory(false); setCategoryName(''); }} />)}</View>
            {kind === 'credit' ? <Text style={styles.help}>Kredi girişi hesabın bakiyesini artırır; aylık gelir toplamına dahil edilmez.</Text> : null}
            <Text style={styles.label}>Kategori</Text>
            <View style={styles.choices}>
              {options.categories.filter((c) => c.kind === kind).map((c) => <Choice key={c.id} label={`Kategori: ${c.name}`} selected={!newCategory && categoryId === c.id} disabled={saving} onPress={() => { setCategoryId(c.id); setSubcategoryId(null); setNewCategory(false); }} />)}
              <Choice label="Yeni kategori" selected={newCategory} disabled={saving} onPress={() => { setNewCategory(true); setCategoryId(null); setSubcategoryId(null); }} />
            </View>
            {newCategory ? <><TextInput accessibilityLabel="Yeni kategori adı" placeholder="Yeni kategori adı" value={categoryName} onChangeText={setCategoryName} maxLength={80} editable={!saving} style={styles.input} /><Text style={styles.help}>Aynı türde bu ad varsa mevcut kategori kullanılır. Kategori işlemle birlikte kaydedilir.</Text></> : null}
            {!newCategory && categoryId !== null ? <><Text style={styles.label}>Alt kategori (isteğe bağlı)</Text><View style={styles.choices}>
              <Choice label="Alt kategori yok" selected={subcategoryId === null} disabled={saving} onPress={() => setSubcategoryId(null)} />
              {options.subcategories.filter((s) => s.categoryId === categoryId).map((s) => <Choice key={s.id} label={`Alt kategori: ${s.name}`} selected={subcategoryId === s.id} disabled={saving} onPress={() => setSubcategoryId(s.id)} />)}
            </View></> : null}
            <Text style={styles.label}>Açıklama veya kaynak</Text>
            <TextInput accessibilityLabel="İşlem açıklaması" value={description} onChangeText={setDescription} placeholder="Örn. Kitap alımı" maxLength={500} editable={!saving} style={styles.input} />
            <Text style={styles.help}>Alt kategori seçmediysen kısa bir açıklama yaz.</Text>
            <Text style={styles.label}>Tutar (TL)</Text>
            <TextInput accessibilityLabel="İşlem tutarı" value={amount} onChangeText={setAmount} placeholder="Örn. 350 veya 1.234,56" keyboardType="numbers-and-punctuation" editable={!saving} maxLength={30} style={styles.input} />
            <Text style={styles.label}>İşlem tarihi</Text>
            <TextInput accessibilityLabel="İşlem tarihi" value={transactionDate} onChangeText={setTransactionDate} placeholder="YYYY-MM-DD" autoCapitalize="none" editable={!saving} maxLength={10} style={styles.input} />
            <Text style={styles.help}>YYYY-MM-DD biçiminde yaz. Geçmiş tarihli işlem kendi ayına kaydedilir.</Text>
            <Text style={styles.label}>Banka hesabı</Text>
            {options.accounts.map((a) => <Choice key={a.id} label={`Hesap: ${a.bankName} · ${a.name} (${formatMoney(a.balanceCents)})`} selected={accountId === a.id} disabled={saving} onPress={() => setAccountId(a.id)} />)}
          </ScrollView>
          <View style={styles.footer}>
            {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
            <Pressable accessibilityRole="button" disabled={saving} onPress={save} style={[styles.save, saving && styles.disabled]}>
              {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.saveText}>{kind === 'expense' ? 'Gideri ekle' : kind === 'income' ? 'Geliri ekle' : 'Kredi girişini ekle'}</Text>}
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView></SafeAreaProvider>
  );
  return embedded ? content : <Modal animationType="slide" onRequestClose={() => { if (!saving) onClose(); }}>{content}</Modal>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F7F6' }, formScroll: { flex: 1 }, content: { padding: 24, gap: 12 },
  footer: { paddingHorizontal: 24, paddingVertical: 12, gap: 10, backgroundColor: '#F5F7F6', borderTopWidth: 1, borderTopColor: '#DEE7E2' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }, title: { fontSize: 24, fontWeight: '700', color: '#182D27' }, close: { padding: 14 },
  label: { fontSize: 16, fontWeight: '600', color: '#182D27', marginTop: 8 }, help: { fontSize: 14, lineHeight: 21, color: '#52665E' },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, choice: { padding: 13, borderRadius: 10, borderWidth: 1, borderColor: '#B6C7BF', backgroundColor: '#FFFFFF' },
  selected: { backgroundColor: '#DDEDE6', borderColor: '#166454', borderWidth: 2 }, choiceText: { color: '#182D27', fontSize: 15 },
  input: { padding: 16, borderRadius: 10, borderWidth: 1, borderColor: '#B6C7BF', backgroundColor: '#FFFFFF', fontSize: 17, color: '#182D27' },
  error: { fontSize: 16, color: '#A02323', lineHeight: 23 }, save: { padding: 18, borderRadius: 12, backgroundColor: '#166454', alignItems: 'center' }, saveText: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' }, disabled: { opacity: 0.55 },
});
