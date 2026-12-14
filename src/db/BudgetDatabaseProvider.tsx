import { SQLiteProvider, type SQLiteDatabase } from 'expo-sqlite';
import { useCallback, useState, type ReactNode } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { connect, DATABASE_NAME } from './connection';
import { migrate } from './migrations/index';

async function initialize(db: SQLiteDatabase) { await migrate(connect(db)); }

export function BudgetDatabaseProvider({ children }: { children: ReactNode }) {
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const onError = useCallback((e: Error) => setError(e.message), []);
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Kayıtlar açılamadı</Text>
        <Text accessibilityRole="alert">Verileriniz silinmedi. Uygulamayı yeniden açmayı deneyebilirsiniz.</Text>
        <Button title="Yeniden dene" onPress={() => { setError(null); setAttempt((n) => n + 1); }} />
      </View>
    );
  }
  return <SQLiteProvider key={attempt} databaseName={DATABASE_NAME} onInit={initialize} onError={onError}>{children}</SQLiteProvider>;
}

const styles = StyleSheet.create({
  center: { flex: 1, padding: 28, gap: 18, justifyContent: 'center', backgroundColor: '#F5F7F6' },
  title: { fontSize: 22, fontWeight: '700' },
});
