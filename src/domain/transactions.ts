import { assertCents, parseMoney } from './money.ts';
import { validateDate } from './dates.ts';
import { cleanName } from './names.ts';

export type TransactionKind = 'income' | 'expense' | 'credit';
export const transactionLabels: Record<TransactionKind, string> = { income: 'Gelir', expense: 'Gider', credit: 'Kredi girişi' };
export type CategorySelection = { mode: 'existing'; id: number } | { mode: 'new'; name: string };

// UI veya banka sağlayıcısına ait alan içermez. İleride adapter bu modele dönüştürecek.
export type NewTransaction = {
  kind: TransactionKind;
  accountId: number;
  category: CategorySelection;
  subcategoryId: number | null;
  description: string;
  amountCents: number;
  transactionDate: string;
};
export type ManualTransactionInput = Omit<NewTransaction, 'amountCents'> & { amount: string };

export class TransactionValidationError extends Error {}

export function fromManualInput(input: ManualTransactionInput): NewTransaction {
  const { amount, ...transaction } = input;
  return { ...transaction, amountCents: parseMoney(amount) };
}

export function validateTransaction(input: NewTransaction): NewTransaction {
  if (!input || typeof input !== 'object') throw new TransactionValidationError('İşlem bilgileri geçersiz.');
  if (!['income', 'expense', 'credit'].includes(input.kind)) throw new TransactionValidationError('İşlem türü geçersiz.');
  if (!Number.isSafeInteger(input.accountId) || input.accountId <= 0) throw new TransactionValidationError('Bir banka hesabı seçin.');
  assertCents(input.amountCents);
  if (input.amountCents <= 0) throw new TransactionValidationError('İşlem tutarı sıfırdan büyük olmalı.');
  if (typeof input.transactionDate !== 'string') throw new TransactionValidationError('Geçerli bir işlem tarihi yazın.');
  validateDate(input.transactionDate);
  const category = input.category;
  if (!category || typeof category !== 'object') throw new TransactionValidationError('Bir kategori seçin.');
  if (category.mode === 'existing') {
    if (!Number.isSafeInteger(category.id) || category.id <= 0) throw new TransactionValidationError('Bir kategori seçin.');
  } else if (category.mode !== 'new') {
    throw new TransactionValidationError('Bir kategori seçin.');
  }
  const subcategoryId = input.subcategoryId;
  if (subcategoryId !== null && (!Number.isSafeInteger(subcategoryId) || subcategoryId <= 0)) throw new TransactionValidationError('Alt kategori geçersiz.');
  if (typeof input.description !== 'string') throw new TransactionValidationError('Açıklama geçersiz.');
  const description = input.description.trim();
  if (description.length > 500) throw new TransactionValidationError('Açıklama en fazla 500 karakter olabilir.');
  if (!description && subcategoryId === null) throw new TransactionValidationError('Alt kategori seçin veya kısa bir açıklama yazın.');
  return { ...input, description, category: category.mode === 'new' ? { mode: 'new', name: cleanName(category.name) } : category };
}
