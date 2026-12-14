import type { SqlExecutor } from '../types.ts';
import type { TransactionKind } from '../../domain/transactions.ts';

export type Category = { id: number; kind: TransactionKind; name: string };
export type Subcategory = { id: number; categoryId: number; name: string };

export function listCategories(db: SqlExecutor): Promise<Category[]> {
  return db.getAllAsync<Category>('SELECT id, kind, name FROM categories ORDER BY id');
}
export function listSubcategories(db: SqlExecutor): Promise<Subcategory[]> {
  return db.getAllAsync<Subcategory>('SELECT id, category_id AS categoryId, name FROM subcategories ORDER BY id');
}
export function getCategory(db: SqlExecutor, id: number): Promise<Category | null> {
  return db.getFirstAsync<Category>('SELECT id, kind, name FROM categories WHERE id = ?', id);
}
export function getSubcategory(db: SqlExecutor, id: number): Promise<Subcategory | null> {
  return db.getFirstAsync<Subcategory>('SELECT id, category_id AS categoryId, name FROM subcategories WHERE id = ?', id);
}
export async function findOrCreateCategory(db: SqlExecutor, kind: TransactionKind, name: string, normalizedName: string): Promise<Category> {
  await db.runAsync('INSERT INTO categories(kind,name,normalized_name) VALUES(?,?,?) ON CONFLICT(kind,normalized_name) DO NOTHING', kind, name, normalizedName);
  const category = await db.getFirstAsync<Category>('SELECT id,kind,name FROM categories WHERE kind=? AND normalized_name=?', kind, normalizedName);
  if (!category) throw new Error('Kategori oluşturulamadı.');
  return category;
}
