import { assertCents } from '../../domain/money.ts';
import type { SqlExecutor } from '../types.ts';

export type Account = {
  id: number;
  bankName: string;
  name: string;
  openingBalanceCents: number;
  balanceCents: number;
};
export type AccountInput = { bankName: string; accountName: string; openingBalance: string };

export async function getAccount(db: SqlExecutor, id: number): Promise<Account | null> {
  const rows = await listAccounts(db);
  return rows.find((row) => row.id === id) ?? null;
}

export async function findOrCreateBank(tx: SqlExecutor, name: string, normalizedName: string): Promise<number> {
  await tx.runAsync('INSERT INTO banks(name, normalized_name) VALUES (?, ?) ON CONFLICT(normalized_name) DO NOTHING', name, normalizedName);
  const bank = await tx.getFirstAsync<{ id: number }>('SELECT id FROM banks WHERE normalized_name = ?', normalizedName);
  if (!bank) throw new Error('Banka kaydı oluşturulamadı.');
  return bank.id;
}

export async function insertAccount(tx: SqlExecutor, bankId: number, name: string, normalizedName: string, openingCents: number): Promise<void> {
  const existing = await tx.getFirstAsync<{ id: number }>('SELECT id FROM accounts WHERE bank_id = ? AND normalized_name = ?', bankId, normalizedName);
  if (existing) throw new Error('Bu bankada aynı adlı bir hesap zaten var. Farklı bir hesap adı yazın.');
  await tx.runAsync('INSERT INTO accounts(bank_id, name, normalized_name, opening_balance_cents) VALUES (?, ?, ?, ?)', bankId, name, normalizedName, openingCents);
}

export async function listAccounts(db: SqlExecutor): Promise<Account[]> {
  const rows = await db.getAllAsync<Account>(`
    SELECT a.id, b.name AS bankName, a.name, a.opening_balance_cents AS openingBalanceCents,
      a.opening_balance_cents + coalesce((
        SELECT sum(CASE WHEN t.kind = 'expense' THEN -t.amount_cents ELSE t.amount_cents END)
        FROM transactions t WHERE t.account_id = a.id
      ), 0) AS balanceCents
    FROM accounts a JOIN banks b ON b.id = a.bank_id
    ORDER BY b.normalized_name, a.id
  `);
  for (const row of rows) { assertCents(row.openingBalanceCents); assertCents(row.balanceCents); }
  return rows;
}
