import { parseMoney } from '../domain/money.ts';
import { cleanName, normalizeName } from '../domain/names.ts';
import type { DatabaseConnection } from '../db/types.ts';
import { findOrCreateBank, insertAccount, type AccountInput } from '../db/repositories/accounts.ts';

export async function addAccount(db: DatabaseConnection, input: AccountInput): Promise<void> {
  const bankName = cleanName(input.bankName);
  const accountName = cleanName(input.accountName);
  const opening = parseMoney(input.openingBalance, true);
  await db.withExclusiveTransactionAsync(async (tx) => {
    const bankId = await findOrCreateBank(tx, bankName, normalizeName(bankName));
    await insertAccount(tx, bankId, accountName, normalizeName(accountName), opening);
  });
}

