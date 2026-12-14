import { validateTransaction, TransactionValidationError, type NewTransaction } from '../domain/transactions.ts';
import { assertCents, MoneyValidationError } from '../domain/money.ts';
import { normalizeName } from '../domain/names.ts';
import type { DatabaseConnection } from '../db/types.ts';
import { getAccount } from '../db/repositories/accounts.ts';
import { findOrCreateCategory, getCategory, getSubcategory } from '../db/repositories/categories.ts';
import { getMonthTotals, insertTransaction } from '../db/repositories/transactions.ts';

export async function createTransaction(db: DatabaseConnection, draft: NewTransaction): Promise<{ id: number; categoryId: number }> {
  const input = validateTransaction(draft);
  let id = 0;
  let categoryId = 0;
  try {
    await db.withExclusiveTransactionAsync(async (tx) => {
      const account = await getAccount(tx, input.accountId);
      if (!account) throw new TransactionValidationError('Hesap bulunamadı. Mevcut bir banka hesabı seçin.');
      const signedAmount = input.kind === 'expense' ? -input.amountCents : input.amountCents;
      try { assertCents(account.balanceCents + signedAmount); }
      catch { throw new TransactionValidationError('Bu tutar hesap bakiyesinin desteklenen sınırını aşıyor.'); }
      const category = input.category.mode === 'new'
        ? await findOrCreateCategory(tx, input.kind, input.category.name, normalizeName(input.category.name))
        : await getCategory(tx, input.category.id);
      if (!category || category.kind !== input.kind) throw new TransactionValidationError('Seçilen kategori işlem türüne ait değil. Kategoriyi yeniden seçin.');
      if (input.subcategoryId !== null) {
        const subcategory = await getSubcategory(tx, input.subcategoryId);
        if (!subcategory || subcategory.categoryId !== category.id) throw new TransactionValidationError('Alt kategori seçilen kategoriye ait değil.');
      }
      categoryId = category.id;
      id = await insertTransaction(tx, input, categoryId);
      try { await getMonthTotals(tx, input.transactionDate.slice(0, 7)); }
      catch (error) {
        if (error instanceof MoneyValidationError) throw new TransactionValidationError('Bu tutar aylık toplamın desteklenen sınırını aşıyor.');
        throw error;
      }
    });
    return { id, categoryId };
  } catch (error) {
    if (error instanceof TransactionValidationError) throw error;
    throw new Error('İşlem kaydedilemedi. Girdileriniz korundu; tekrar deneyebilirsiniz.');
  }
}
