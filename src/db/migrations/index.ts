import type { DatabaseConnection } from '../types.ts';
import { seedCategories } from './seed.ts';

export const SCHEMA_VERSION = 1;
const integerMoney = "typeof(%s) = 'integer' AND %s BETWEEN -9007199254740991 AND 9007199254740991";
const openingCheck = integerMoney.replaceAll('%s', 'opening_balance_cents');

export const initialSchema = `
CREATE TABLE banks (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 80),
  normalized_name TEXT NOT NULL UNIQUE CHECK(length(normalized_name) > 0)
);
CREATE TABLE accounts (
  id INTEGER PRIMARY KEY,
  bank_id INTEGER NOT NULL REFERENCES banks(id) ON DELETE RESTRICT,
  name TEXT NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 80),
  normalized_name TEXT NOT NULL CHECK(length(normalized_name) > 0),
  opening_balance_cents INTEGER NOT NULL CHECK(${openingCheck}),
  currency TEXT NOT NULL DEFAULT 'TRY' CHECK(currency = 'TRY'),
  UNIQUE(bank_id, normalized_name)
);
CREATE TABLE categories (
  id INTEGER PRIMARY KEY,
  kind TEXT NOT NULL CHECK(kind IN ('income','expense','credit')),
  name TEXT NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 80),
  normalized_name TEXT NOT NULL CHECK(length(normalized_name) > 0),
  seed_key TEXT UNIQUE,
  UNIQUE(kind, normalized_name), UNIQUE(id, kind)
);
CREATE TABLE subcategories (
  id INTEGER PRIMARY KEY,
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  name TEXT NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 80),
  normalized_name TEXT NOT NULL CHECK(length(normalized_name) > 0),
  seed_key TEXT UNIQUE,
  UNIQUE(category_id, normalized_name), UNIQUE(id, category_id)
);
CREATE TABLE transactions (
  id INTEGER PRIMARY KEY,
  account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE RESTRICT,
  kind TEXT NOT NULL CHECK(kind IN ('income','expense','credit')),
  category_id INTEGER NOT NULL,
  subcategory_id INTEGER,
  description TEXT,
  amount_cents INTEGER NOT NULL CHECK(typeof(amount_cents) = 'integer' AND amount_cents BETWEEN 1 AND 9007199254740991),
  transaction_date TEXT NOT NULL CHECK(
    length(transaction_date) = 10 AND transaction_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'
    AND substr(transaction_date,1,4) >= '0001'
    AND date(transaction_date, '+0 days') IS NOT NULL
    AND date(transaction_date, '+0 days') = transaction_date
  ),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK(subcategory_id IS NOT NULL OR length(trim(coalesce(description,''))) > 0),
  FOREIGN KEY(category_id, kind) REFERENCES categories(id, kind) ON DELETE RESTRICT,
  FOREIGN KEY(subcategory_id, category_id) REFERENCES subcategories(id, category_id) ON DELETE RESTRICT
);
CREATE INDEX transactions_month_kind_category ON transactions(transaction_date, kind, category_id);
CREATE INDEX transactions_account ON transactions(account_id);
CREATE INDEX transactions_subcategory ON transactions(subcategory_id);
`;

export async function migrate(db: DatabaseConnection): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
  await db.withExclusiveTransactionAsync(async (tx) => {
    const row = await tx.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    const version = row?.user_version ?? 0;
    if (version > SCHEMA_VERSION) throw new Error('Veritabanı daha yeni bir uygulama sürümüne ait.');
    if (version < 1) {
      await tx.execAsync(initialSchema);
      await seedCategories(tx);
      await tx.execAsync('PRAGMA user_version = 1');
    }
  });
}
