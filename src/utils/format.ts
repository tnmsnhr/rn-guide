import type { Hotel } from '../types';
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

export function quoteStay(hotel: Hotel, checkIn: string, checkOut: string) {
  const nights = nightsBetween(checkIn, checkOut);
  if (hotel.stayTotal != null && hotel.stayCheckIn === checkIn && hotel.stayCheckOut === checkOut) {
    const subtotal = hotel.stayTotal;
    const taxes = hotel.taxesIncluded ? 0 : (hotel.extraTaxesUsd ?? 0);
    return { nights, subtotal, taxes, total: subtotal + taxes };
  }
  return stayQuote(hotel.pricePerNight, checkIn, checkOut);
}

export function placeLabel(hotel: Pick<Hotel, 'city' | 'country'>): string {
  return hotel.country ? `${hotel.city}, ${hotel.country}` : hotel.city;
}
