export class MoneyValidationError extends Error {}

export function assertCents(value: number): number {
  if (!Number.isSafeInteger(value)) throw new MoneyValidationError('Tutar güvenli tam sayı kuruş aralığında olmalı.');
  return value;
}

export function parseMoney(input: string, openingBalance = false): number {
  const value = input.trim();
  if (!/^-?(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(value)) {
    throw new Error('Tutarı 1234,56 veya 1.234,56 biçiminde yazın.');
  }
  const negative = value.startsWith('-');
  const [whole = '', fraction = ''] = value.replace('-', '').replaceAll('.', '').split(',');
  const cents = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
  const result = assertCents(Number(negative ? -cents : cents));
  if (!openingBalance && result <= 0) throw new Error('İşlem tutarı sıfırdan büyük olmalı.');
  return result;
}

export function formatMoney(cents: number): string {
  assertCents(cents);
  const digits = Math.abs(cents).toString().padStart(3, '0');
  const whole = digits.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${cents < 0 ? '-' : ''}${whole},${digits.slice(-2)} TL`;
}
