import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { adapter } from './helpers/sqlite.mts';
import { migrate } from '../src/db/migrations/index.ts';
import { createTransaction } from '../src/services/transactions.ts';
import { addAccount } from '../src/services/accounts.ts';
import { listAccounts } from '../src/db/repositories/accounts.ts';
import { getMonthTotals, listRecentTransactions } from '../src/db/repositories/transactions.ts';
import { fromManualInput, type NewTransaction } from '../src/domain/transactions.ts';
import { localToday, monthRange } from '../src/domain/dates.ts';
import type { DatabaseConnection } from '../src/db/types.ts';

const previousMonth = monthRange(localToday().slice(0, 7)).previousMonth;
const previousDate = `${previousMonth}-15`;
function draft(overrides: Partial<NewTransaction> = {}): NewTransaction {
  return { kind: 'expense', accountId: 1, category: { mode: 'new', name: 'Deneme kategorisi' }, subcategoryId: null, description: 'Deneme açıklaması', amountCents: 35000, transactionDate: previousDate, ...overrides };
}

async function fixture(run: (f: { native: DatabaseSync; db: DatabaseConnection; reopen: () => Promise<void> }) => Promise<void>) {
  const folder = mkdtempSync(join(tmpdir(), 'butce-phase3-'));
  const file = join(folder, 'test.db');
  const f = {
    native: new DatabaseSync(file),
    db: null! as DatabaseConnection,
    async reopen() { this.native.close(); this.native = new DatabaseSync(file); this.db = adapter(this.native); await migrate(this.db); },
  };
  f.db = adapter(f.native);
  try {
    await migrate(f.db);
    await addAccount(f.db, { bankName: 'Test Bankası', accountName: 'Vadesiz', openingBalance: '1000' });
    await run(f);
  } finally { f.native.close(); rmSync(folder, { recursive: true, force: true }); }
}

test('350 TL → 35000 kuruş; geçen ay, yeniden açılış ve veri koruma', async () => fixture(async (f) => {
  const input = fromManualInput({ ...draft(), amount: '350' });
  const result = await createTransaction(f.db, input);
  const stored = f.native.prepare('SELECT amount_cents,typeof(amount_cents) AS storage,transaction_date FROM transactions WHERE id=?').get(result.id);
  assert.equal(stored?.amount_cents, 35000); assert.equal(stored?.storage, 'integer');
  assert.equal(stored?.transaction_date, previousDate);
  assert.deepEqual(await getMonthTotals(f.db, previousMonth), { incomeCents: 0, expenseCents: 35000 });
  assert.deepEqual(await getMonthTotals(f.db, localToday().slice(0, 7)), { incomeCents: 0, expenseCents: 0 });
  assert.equal((await listAccounts(f.db))[0]?.balanceCents, 65000);
  await f.reopen();
  assert.equal((await listRecentTransactions(f.db))[0]?.amountCents, 35000);
  assert.equal((await listRecentTransactions(f.db))[0]?.transactionDate, previousDate);
  assert.equal((await listAccounts(f.db))[0]?.balanceCents, 65000);
  assert.equal(f.native.prepare('SELECT count(*) AS n FROM categories').get()?.n, 12);
  assert.equal(f.native.prepare('SELECT count(*) AS n FROM subcategories').get()?.n, 13);
  assert.equal(f.native.prepare('PRAGMA user_version').get()?.user_version, 1);
}));

test('UI olmadan aynı servis: gelir, gider ve kredi bakiye etkisi; kredi gelirden hariç', async () => fixture(async (f) => {
  await createTransaction(f.db, draft());
  await createTransaction(f.db, draft({ kind: 'income', amountCents: 5000 }));
  await createTransaction(f.db, draft({ kind: 'credit', amountCents: 20000 }));
  assert.equal((await listAccounts(f.db))[0]?.balanceCents, 90000);
  assert.deepEqual(await getMonthTotals(f.db, previousMonth), { incomeCents: 5000, expenseCents: 35000 });
  assert.equal((await listRecentTransactions(f.db)).filter((r) => r.kind === 'credit').length, 1);
}));

test('Aynı türde normalize yeni ad mevcut kategoriyi kullanır; farklı tür bağımsızdır', async () => fixture(async (f) => {
  const first = await createTransaction(f.db, draft({ category: { mode: 'new', name: '  SAĞLIK ' } }));
  const second = await createTransaction(f.db, draft({ category: { mode: 'new', name: 'sağlık' } }));
  assert.equal(first.categoryId, second.categoryId);
  const third = await createTransaction(f.db, draft({ kind: 'income', category: { mode: 'new', name: 'Sağlık' } }));
  assert.notEqual(third.categoryId, first.categoryId);
  const seed = await createTransaction(f.db, draft({ category: { mode: 'new', name: ' eğitim ' } }));
  assert.equal(seed.categoryId, f.native.prepare("SELECT id FROM categories WHERE seed_key='education'").get()?.id);
  assert.equal(f.native.prepare('SELECT count(*) AS n FROM categories').get()?.n, 13);
}));

test('Geçersiz tutar, tarih, hesap, kategori ve alt kategori yarım kayıt bırakmaz', async () => fixture(async (f) => {
  for (const amount of ['', '0', '-1', '1,234', 'abc']) assert.throws(() => fromManualInput({ ...draft(), amount }));
  const incomeId = Number(f.native.prepare("SELECT id FROM categories WHERE kind='income' LIMIT 1").get()!.id);
  const child = f.native.prepare('SELECT id,category_id FROM subcategories LIMIT 1').get()!;
  for (const input of [
    draft({ amountCents: 0 }), draft({ amountCents: -1 }), draft({ amountCents: 1.5 }),
    draft({ amountCents: Number.MAX_SAFE_INTEGER + 1 }), draft({ accountId: 999 }),
    draft({ category: { mode: 'existing', id: 999 } }),
    draft({ category: { mode: 'existing', id: incomeId } }),
    draft({ subcategoryId: Number(child.id) }),
    draft({ description: '' }), draft({ transactionDate: '2025-02-29' }),
    draft({ transactionDate: '9999-01-01' }), draft({ kind: 'transfer' as NewTransaction['kind'] }),
  ]) await assert.rejects(createTransaction(f.db, input));
  assert.equal(f.native.prepare('SELECT count(*) AS n FROM transactions').get()?.n, 0);
  assert.equal(f.native.prepare('SELECT count(*) AS n FROM categories').get()?.n, 11);
  assert.equal((await listAccounts(f.db))[0]?.balanceCents, 100000);
  await createTransaction(f.db, draft({ category: { mode: 'existing', id: Number(child.category_id) }, subcategoryId: Number(child.id), description: '' }));
  assert.ok((await listRecentTransactions(f.db))[0]?.description);
}));

test('İşlem yazma hatasında yeni kategori de rollback olur; sonraki deneme çalışır', async () => fixture(async (f) => {
  const failed: DatabaseConnection = { ...f.db, async withExclusiveTransactionAsync(task) {
    await f.db.withExclusiveTransactionAsync(async (tx) => {
      await task({ ...tx, async runAsync(sql, ...params) {
        if (sql.startsWith('INSERT INTO transactions')) throw new Error('Disk yazma hatası');
        return tx.runAsync(sql, ...params);
      } });
    });
  } };
  const input = draft();
  await assert.rejects(createTransaction(failed, input), /Girdileriniz korundu/);
  assert.equal(f.native.prepare('SELECT count(*) AS n FROM transactions').get()?.n, 0);
  assert.equal(f.native.prepare('SELECT count(*) AS n FROM categories').get()?.n, 11);
  assert.equal((await listAccounts(f.db))[0]?.balanceCents, 100000);
  await createTransaction(f.db, input);
  assert.equal(f.native.prepare('SELECT count(*) AS n FROM transactions').get()?.n, 1);
}));

test('Hesap bakiyesi güvenli tam sayı aralığını aşarsa kayıt reddedilir', async () => fixture(async (f) => {
  await addAccount(f.db, { bankName: 'Test Bankası', accountName: 'Sınır', openingBalance: '90071992547409,91' });
  await assert.rejects(createTransaction(f.db, draft({ accountId: 2, kind: 'income', amountCents: 1 })), /sınırını aşıyor/);
  assert.equal(f.native.prepare('SELECT count(*) AS n FROM transactions').get()?.n, 0);
}));

test('Aylık toplam taşmasında işlem ve yeni kategori birlikte geri alınır', async () => fixture(async (f) => {
  await addAccount(f.db, { bankName: 'Test Bankası', accountName: 'İkinci', openingBalance: '0' });
  const half = Math.floor(Number.MAX_SAFE_INTEGER / 2) + 1;
  await createTransaction(f.db, draft({ kind: 'income', amountCents: half }));
  await assert.rejects(createTransaction(f.db, draft({ kind: 'income', amountCents: half, accountId: 2, category: { mode: 'new', name: 'Geri alınacak' } })), /aylık toplamın/);
  assert.equal(f.native.prepare('SELECT count(*) AS n FROM transactions').get()?.n, 1);
  assert.equal(f.native.prepare("SELECT count(*) AS n FROM categories WHERE name='Geri alınacak'").get()?.n, 0);
}));
