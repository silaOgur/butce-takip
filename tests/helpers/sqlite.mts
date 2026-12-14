import type { DatabaseSync } from 'node:sqlite';
import type { DatabaseConnection, SqlValue } from '../../src/db/types.ts';

export function adapter(native: DatabaseSync): DatabaseConnection {
  return {
    async execAsync(sql) { native.exec(sql); },
    async runAsync(sql, ...params) {
      const r = native.prepare(sql).run(...params);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    async getFirstAsync<T>(sql: string, ...params: SqlValue[]): Promise<T | null> {
      return native.prepare(sql).get(...params) as T ?? null;
    },
    async getAllAsync<T>(sql: string, ...params: SqlValue[]): Promise<T[]> {
      return native.prepare(sql).all(...params) as T[];
    },
    async withExclusiveTransactionAsync(task) {
      native.exec('BEGIN IMMEDIATE');
      try { await task(this); native.exec('COMMIT'); }
      catch (e) { native.exec('ROLLBACK'); throw e; }
    },
  };
}

