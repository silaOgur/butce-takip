import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import type { DatabaseConnection } from './types.ts';

export const DATABASE_NAME = 'butce.db';

export function connect(db: SQLiteDatabase): DatabaseConnection {
  return {
    execAsync: (sql) => db.execAsync(sql),
    runAsync: (sql, ...params) => db.runAsync(sql, ...params),
    getFirstAsync: <T>(sql: string, ...params: (string | number | null)[]) => db.getFirstAsync<T>(sql, ...params),
    getAllAsync: <T>(sql: string, ...params: (string | number | null)[]) => db.getAllAsync<T>(sql, ...params),
    async withExclusiveTransactionAsync(task) {
      // Foreign key ayarı bağlantıya özeldir; BEGIN'den önce etkinleştirilir.
      const tx = await openDatabaseAsync(DATABASE_NAME, { useNewConnection: true });
      let started = false;
      try {
        await tx.execAsync('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
        await tx.execAsync('BEGIN IMMEDIATE');
        started = true;
        await task(tx);
        await tx.execAsync('COMMIT');
        started = false;
      } catch (error) {
        if (started) { try { await tx.execAsync('ROLLBACK'); } catch { /* İlk hatayı koru. */ } }
        throw error;
      } finally {
        await tx.closeAsync();
      }
    },
  };
}
