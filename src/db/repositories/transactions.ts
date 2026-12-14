import type { NewTransaction, TransactionKind } from '../../domain/transactions.ts';
import { assertCents } from '../../domain/money.ts';
import { monthRange } from '../../domain/dates.ts';
import type { SqlExecutor } from '../types.ts';

export type TransactionRecord = {
  id: number; kind: TransactionKind; amountCents: number; transactionDate: string;
  description: string; categoryName: string; subcategoryName: string | null;
  bankName: string; accountName: string;
};
export async function insertTransaction(db: SqlExecutor, input: NewTransaction, categoryId: number): Promise<number> {
  const result = await db.runAsync(`INSERT INTO transactions(account_id,kind,category_id,subcategory_id,description,amount_cents,transaction_date) VALUES(?,?,?,?,?,?,?)`,
    input.accountId, input.kind, categoryId, input.subcategoryId, input.description, input.amountCents, input.transactionDate);
  return result.lastInsertRowId;
}
export function listRecentTransactions(db: SqlExecutor): Promise<TransactionRecord[]> {
  return db.getAllAsync<TransactionRecord>(`
    SELECT t.id,t.kind,t.amount_cents AS amountCents,t.transaction_date AS transactionDate,
      coalesce(nullif(t.description,''), s.name, '') AS description,
      c.name AS categoryName,s.name AS subcategoryName,b.name AS bankName,a.name AS accountName
    FROM transactions t JOIN categories c ON c.id=t.category_id
    JOIN accounts a ON a.id=t.account_id JOIN banks b ON b.id=a.bank_id
    LEFT JOIN subcategories s ON s.id=t.subcategory_id ORDER BY t.id DESC LIMIT 10
  `);
}
export async function getMonthTotals(db: SqlExecutor, month: string): Promise<{ incomeCents: number; expenseCents: number }> {
  const { start, end } = monthRange(month);
  // Toplamı önce metin olarak al; sürücünün güvenli sayı sınırını aşan tamsayıyı
  // sessizce yuvarlamasına veya doğrulamadan önce hata vermesine izin verme.
  const row = await db.getFirstAsync<{ incomeCents: string; expenseCents: string }>(`
    SELECT CAST(coalesce(sum(CASE WHEN kind='income' THEN amount_cents ELSE 0 END),0) AS TEXT) AS incomeCents,
      CAST(coalesce(sum(CASE WHEN kind='expense' THEN amount_cents ELSE 0 END),0) AS TEXT) AS expenseCents
    FROM transactions WHERE transaction_date >= ? AND transaction_date < ?`, start, end);
  return { incomeCents: assertCents(Number(row?.incomeCents ?? '0')), expenseCents: assertCents(Number(row?.expenseCents ?? '0')) };
}
