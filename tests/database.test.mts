import test from 'node:test';
import { adapter } from './helpers/sqlite.mts';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { migrate } from '../src/db/migrations/index.ts';
import { listAccounts } from '../src/db/repositories/accounts.ts';
import { addAccount } from '../src/services/accounts.ts';
import type { DatabaseConnection, SqlExecutor } from '../src/db/types.ts';

test('Migration, kalıcılık, ilişkiler, atomiklik ve açılışın gelir dışında kalması', async () => {
  const folder = mkdtempSync(join(tmpdir(), 'butce-phase2-'));
  const file = join(folder, 'test.db');
  let native = new DatabaseSync(file);
  try {
    let db = adapter(native);
    await migrate(db);
    assert.equal(native.prepare('PRAGMA user_version').get()?.user_version, 1);
    assert.equal(native.prepare('SELECT count(*) AS n FROM categories').get()?.n, 11);
    assert.equal(native.prepare('SELECT count(*) AS n FROM subcategories').get()?.n, 13);
    await addAccount(db, { bankName: 'Test Banka', accountName: 'Vadesiz', openingBalance: '10.000' });
    await addAccount(db, { bankName: ' test   banka ', accountName: 'Birikim', openingBalance: '3.000' });
    await addAccount(db, { bankName: 'Test Banka', accountName: 'Sıfır', openingBalance: '0' });
    await addAccount(db, { bankName: 'Test Banka', accountName: 'Ek hesap', openingBalance: '-123,45' });
    assert.equal(native.prepare('SELECT count(*) AS n FROM banks').get()?.n, 1);
    assert.equal((await listAccounts(db))[3]?.balanceCents, -12345);
    await assert.rejects(addAccount(db, { bankName: 'test banka', accountName: ' vadesiz ', openingBalance: '1' }));
    await assert.rejects(addAccount(db, { bankName: '', accountName: 'Geçersiz', openingBalance: '1' }));
    await assert.rejects(addAccount(db, { bankName: 'Geçersiz', accountName: 'Boş', openingBalance: '' }));
    const sum = native.prepare("SELECT coalesce(sum(CASE WHEN kind='income' THEN amount_cents ELSE 0 END),0) AS income, coalesce(sum(CASE WHEN kind='expense' THEN amount_cents ELSE 0 END),0) AS expense FROM transactions").get();
    assert.equal(sum?.income, 0); assert.equal(sum?.expense, 0);

    // Üretim repository'sinde ikinci yazma hata verirse ilk banka yazması da geri alınmalı.
    const failing: DatabaseConnection = { ...db, async withExclusiveTransactionAsync(task) {
      await db.withExclusiveTransactionAsync(async (tx) => {
        const wrapped: SqlExecutor = { ...tx, async runAsync(sql, ...params) {
          if (sql.startsWith('INSERT INTO accounts')) throw new Error('Yazma hatası simülasyonu');
          return tx.runAsync(sql, ...params);
        } };
        await task(wrapped);
      });
    } };
    await assert.rejects(addAccount(failing, { bankName: 'Yarım kalmamalı', accountName: 'Test', openingBalance: '1' }));
    assert.equal(native.prepare('SELECT count(*) AS n FROM banks').get()?.n, 1);

    const income = native.prepare("SELECT id FROM categories WHERE kind='income' LIMIT 1").get()!.id;
    const expense = native.prepare("SELECT id FROM categories WHERE seed_key='education'").get()!.id;
    const child = native.prepare('SELECT id FROM subcategories WHERE category_id=? LIMIT 1').get(expense)!.id;
    const rent = native.prepare("SELECT id FROM categories WHERE seed_key='rent'").get()!.id;
    const insert = native.prepare('INSERT INTO transactions(account_id,kind,category_id,subcategory_id,description,amount_cents,transaction_date) VALUES (1,?,?,?,?,?,?)');
    assert.throws(() => insert.run('expense', income, null, 'Yanlış tür', 100, '2026-12-01'));
    assert.throws(() => insert.run('expense', rent, child, 'Yanlış ebeveyn', 100, '2026-12-01'));
    for (const amount of [0, -1, 1.5]) assert.throws(() => insert.run('income', income, null, 'Geçersiz', amount, '2026-12-01'));
    assert.throws(() => insert.run('income', income, null, 'Geçersiz tarih', 100, '2025-02-29'));
    assert.throws(() => insert.run('income', income, null, '', 100, '2026-12-01'));
    assert.throws(() => native.prepare('DELETE FROM banks WHERE id=1').run());

    // Kendi kategorisi ve eski kayıtları olan veritabanını yeniden açıp migrate et.
    native.prepare("INSERT INTO categories(kind,name,normalized_name) VALUES('expense','Sağlık','sağlık')").run();
    native.close(); native = new DatabaseSync(file); db = adapter(native);
    await migrate(db);
    assert.equal(native.prepare('SELECT count(*) AS n FROM categories').get()?.n, 12);
    assert.equal(native.prepare('SELECT count(*) AS n FROM subcategories').get()?.n, 13);
    assert.equal((await listAccounts(db)).length, 4);
    assert.equal((await listAccounts(db))[0]?.balanceCents, 1000000);
    native.exec('PRAGMA user_version=99');
    await assert.rejects(migrate(db));
    assert.equal((await listAccounts(db)).length, 4);
  } finally { native.close(); rmSync(folder, { recursive: true, force: true }); }
});

test('Başlangıç verisi yazılırken hata olursa şema ve sürüm de rollback olur', async () => {
  const native = new DatabaseSync(':memory:');
  try {
    const base = adapter(native);
    const failing: DatabaseConnection = { ...base, async withExclusiveTransactionAsync(task) {
      await base.withExclusiveTransactionAsync(async (tx) => {
        await task({ ...tx, async runAsync() { throw new Error('Seed hatası'); } });
      });
    } };
    await assert.rejects(migrate(failing));
    assert.equal(native.prepare('PRAGMA user_version').get()?.user_version, 0);
    assert.equal(native.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='table'").get()?.n, 0);
  } finally { native.close(); }
});
