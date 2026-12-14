import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMoney, formatMoney } from '../src/domain/money.ts';
import { normalizeName } from '../src/domain/names.ts';
import { validateDate, monthRange, localToday } from '../src/domain/dates.ts';

test('Türkçe tutar kayıpsız kuruşa çevrilir; işlem/açılış kuralları farklıdır', () => {
  assert.equal(parseMoney('1.234,56'), 123456);
  assert.equal(parseMoney('0,01'), 1);
  assert.equal(parseMoney('1234,5'), 123450);
  assert.equal(parseMoney('-1.234,56', true), -123456);
  assert.equal(parseMoney('0', true), 0);
  assert.equal(formatMoney(-123456), '-1.234,56 TL');
  for (const value of ['', '0', '-1', '1,234', '1.23', '1,', 'NaN', '90071992547409,92']) {
    assert.throws(() => parseMoney(value), value);
  }
  assert.throws(() => parseMoney('', true));
  assert.equal(parseMoney('90071992547409,91'), Number.MAX_SAFE_INTEGER);
});

test('Adlar Türkçe ve Unicode kurallarıyla eşleşir', () => {
  assert.equal(normalizeName('  EĞİTİM  '), normalizeName('eğitim'));
  assert.equal(normalizeName(' Örnek   Banka '), normalizeName('örnek banka'));
  assert.equal(normalizeName('KİRA'), 'kira');
  assert.throws(() => normalizeName('   '));
});

test('Yerel gün, artık yıl ve Ocak-Aralık sınırı UTC dönüştürmeden hesaplanır', () => {
  assert.equal(localToday(new Date(2026, 11, 31, 23, 59)), '2026-12-31');
  assert.equal(validateDate('2024-02-29', '2026-12-11'), '2024-02-29');
  for (const date of ['2025-02-29', '2026-04-31', '2026-13-01', '2026-00-01', '2026-12-12']) {
    assert.throws(() => validateDate(date, '2026-12-11'));
  }
  assert.deepEqual(monthRange('2027-01'), { start: '2027-01-01', end: '2027-02-01', previousMonth: '2026-12' });
  assert.equal(monthRange('2026-12').end, '2027-01-01');
});
