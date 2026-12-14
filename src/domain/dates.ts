function yearText(year: number): string { return String(year).padStart(4, '0'); }

function pad(n: number): string { return String(n).padStart(2, '0'); }

export function localToday(now = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function validateDate(value: string, today = localToday()): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('Tarih YYYY-MM-DD biçiminde olmalı.');
  const [year = 0, month = 0, day = 0] = value.split('-').map(Number);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > (days[month - 1] ?? 0)) {
    throw new Error('Geçerli bir takvim günü seçin.');
  }
  if (value > today) throw new Error('İşlem tarihi bugünden sonra olamaz.');
  return value;
}

export function monthRange(month: string): { start: string; end: string; previousMonth: string } {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error('Geçerli bir ay seçin.');
  const year = Number(month.slice(0, 4));
  const m = Number(month.slice(5));
  if (year < 2 || year > 9998) throw new Error('Yıl desteklenen aralığın dışında.');
  return {
    start: `${month}-01`,
    end: `${yearText(m === 12 ? year + 1 : year)}-${pad(m === 12 ? 1 : m + 1)}-01`,
    previousMonth: `${yearText(m === 1 ? year - 1 : year)}-${pad(m === 1 ? 12 : m - 1)}`,
  };
}
