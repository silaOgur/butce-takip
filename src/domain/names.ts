export function cleanName(input: string): string {
  const name = input.normalize('NFC').trim().replace(/\s+/gu, ' ');
  if (!name || name.length > 80) throw new Error('Ad 1–80 karakter olmalı.');
  return name;
}

export function normalizeName(input: string): string {
  return cleanName(input).toLocaleLowerCase('tr-TR');
}
