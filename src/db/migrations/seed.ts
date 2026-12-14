import { normalizeName } from '../../domain/names.ts';
import type { SqlExecutor } from '../types.ts';

const seeds = [
  ['expense', 'education', 'Eğitim', ['Okul ödemesi', 'online kurs', 'kitap']],
  ['expense', 'bills', 'Fatura', ['Su', 'elektrik', 'doğalgaz', 'telefon', 'internet']],
  ['expense', 'rent', 'Kira', ['Ev kirası', 'dükkân kirası']],
  ['expense', 'shopping', 'Alışveriş', ['Çocuk alışverişi', 'mutfak', 'giyim']],
  ['expense', 'other-expense', 'Diğer', []],
  ['income', 'salary', 'Maaş', []],
  ['income', 'rental-income', 'Kira geliri', []],
  ['income', 'allowance', 'Harçlık', []],
  ['income', 'bonus', 'İkramiye', []],
  ['income', 'other-income', 'Diğer', []],
  ['credit', 'credit-inflow', 'Kredi girişi', []],
] as const;

export async function seedCategories(tx: SqlExecutor): Promise<void> {
  for (const [kind, key, name, children] of seeds) {
    const category = await tx.runAsync(
      'INSERT INTO categories(kind, name, normalized_name, seed_key) VALUES (?, ?, ?, ?)',
      kind, name, normalizeName(name), key,
    );
    for (const [index, child] of children.entries()) {
      await tx.runAsync(
        'INSERT INTO subcategories(category_id, name, normalized_name, seed_key) VALUES (?, ?, ?, ?)',
        category.lastInsertRowId, child, normalizeName(child), `${key}-${index}`,
      );
    }
  }
}
