import { nightsBetween } from './dates';

export function money(amount: number): string {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

export function stayQuote(pricePerNight: number, checkIn: string, checkOut: string) {
  const nights = nightsBetween(checkIn, checkOut);
  const subtotal = pricePerNight * nights;
  const taxes = Math.round(subtotal * 0.12);
  return { nights, subtotal, taxes, total: subtotal + taxes };
}
