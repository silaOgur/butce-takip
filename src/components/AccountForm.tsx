import { useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { cleanName } from '../domain/names';
import { parseMoney } from '../domain/money';
import type { AccountInput } from '../db/repositories/accounts';

type Props = { embedded?: boolean; onClose: () => void; onSave: (input: AccountInput) => Promise<void> };

export function AccountForm({ onClose, onSave, embedded = false }: Props) {
  const [bankName, setBankName] = useState('');
  const [accountName, setAccountName] = useState('');
  const [openingBalance, setOpeningBalance] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  async function save() {
    if (savingRef.current) return;
    setError('');
    try { cleanName(bankName); cleanName(accountName); parseMoney(openingBalance, true); }
    catch (e) { setError(e instanceof Error ? e.message : 'Alanları kontrol edin.'); return; }
    savingRef.current = true; setSaving(true);
    try { await onSave({ bankName, accountName, openingBalance }); }
    catch (e) { setError(e instanceof Error ? e.message : 'Hesap kaydedilemedi. Tekrar deneyin.'); }
    finally { savingRef.current = false; setSaving(false); }
  }
  const content = (
      <SafeAreaProvider><SafeAreaView style={styles.root}>
        <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
            <View style={styles.header}>
              <Text accessibilityRole="header" style={styles.title}>Banka hesabı ekle</Text>
              <Pressable disabled={saving} onPress={onClose} accessibilityRole="button" style={styles.close}><Text>Kapat</Text></Pressable>
            </View>
            <Text style={styles.help}>Açılış bakiyesi, takibe başlarken hesabınızdaki tutardır. Gelir veya gider sayılmaz. Sonradan ekleyeceğiniz hareketler bu tutarda zaten sayılmış olmamalı.</Text>
            <Text style={styles.label}>Banka adı</Text>
            <TextInput accessibilityLabel="Banka adı" value={bankName} onChangeText={setBankName} editable={!saving} maxLength={80} placeholder="Örn. Örnek Banka" style={styles.input} />
            <Text style={styles.label}>Hesap adı</Text>
            <TextInput accessibilityLabel="Hesap adı" value={accountName} onChangeText={setAccountName} editable={!saving} maxLength={80} placeholder="Örn. Vadesiz" style={styles.input} />
            <Text style={styles.label}>Açılış bakiyesi (TL)</Text>
            <TextInput accessibilityLabel="Açılış bakiyesi" value={openingBalance} onChangeText={setOpeningBalance} editable={!saving} keyboardType="numbers-and-punctuation" maxLength={30} placeholder="Örn. 1.234,56" style={styles.input} />
            <Text style={styles.help}>Sıfır ve negatif açılış bakiyesi girebilirsiniz. Ondalık ayıracı virgüldür.</Text>
            {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
            <Pressable disabled={saving} onPress={save} accessibilityRole="button" accessibilityLabel="Hesabı kaydet" style={[styles.save, saving && styles.disabled]}>
              {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.saveText}>Hesabı kaydet</Text>}
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView></SafeAreaProvider>
  );
  return embedded ? content : <Modal animationType="slide" onRequestClose={() => { if (!saving) onClose(); }}>{content}</Modal>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F7F6' }, content: { padding: 24, gap: 12, paddingBottom: 48 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { fontSize: 22, fontWeight: '700', color: '#182D27', flex: 1 }, close: { padding: 14 },
  label: { fontSize: 16, fontWeight: '600', color: '#182D27', marginTop: 10 },
  input: { padding: 16, borderRadius: 10, borderWidth: 1, borderColor: '#B6C7BF', backgroundColor: '#FFFFFF', fontSize: 17, color: '#182D27' },
  help: { fontSize: 15, lineHeight: 22, color: '#52665E' }, error: { fontSize: 16, color: '#A02323', lineHeight: 23 },
  save: { padding: 18, borderRadius: 12, backgroundColor: '#166454', alignItems: 'center', marginTop: 12 },
  saveText: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' }, disabled: { opacity: 0.55 },
});
