import { DateStyle, Greeting, Locale } from '../constants/enums';

export function startOfToday(): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function todayISO(): string {
  return toISODate(startOfToday());
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const ms = parseISODate(checkOut).getTime() - parseISODate(checkIn).getTime();
  return Math.max(1, Math.round(ms / 86_400_000));
}

export function formatShort(iso: string): string {
  return parseISODate(iso).toLocaleDateString(Locale.EnUs, { month: DateStyle.Short, day: DateStyle.Numeric });
}

export function formatLong(iso: string): string {
  return parseISODate(iso).toLocaleDateString(Locale.EnUs, {
    weekday: DateStyle.Short,
    month: DateStyle.Short,
    day: DateStyle.Numeric,
    year: DateStyle.Numeric,
  });
}

export function formatMonth(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString(Locale.EnUs, { month: DateStyle.Long, year: DateStyle.Numeric });
}

export function greetingKey(date = new Date()): Greeting {
  const hour = date.getHours();
  if (hour < 12) return Greeting.Morning;
  if (hour < 17) return Greeting.Afternoon;
  return Greeting.Evening;
}

export function isISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = parseISODate(value);
  return toISODate(date) === value && date.getFullYear() > 1920 && date < startOfToday();
}
