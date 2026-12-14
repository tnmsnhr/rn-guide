import type { Booking } from '../types';
import { addDays, startOfToday, toISODate } from '../utils/dates';
import { stayQuote } from '../utils/format';
import { getHotel } from './hotels';
import { defaultUser } from './user';

function shift(days: number): string {
  return toISODate(addDays(startOfToday(), days));
}

function seed(
  id: string,
  hotelId: string,
  checkInOffset: number,
  checkOutOffset: number,
  guests: number,
  status: Booking['status'],
  confirmation: string,
  bookedOffset: number,
): Booking {
  const hotel = getHotel(hotelId);
  const checkIn = shift(checkInOffset);
  const checkOut = shift(checkOutOffset);
  const quote = stayQuote(hotel?.pricePerNight ?? 0, checkIn, checkOut);
  return {
    id,
    hotelId,
    checkIn,
    checkOut,
    guests,
    total: quote.total,
    status,
    confirmation,
    bookedOn: shift(bookedOffset),
    guestName: defaultUser.name,
    hotel: hotel ?? undefined,
  };
}

export function createSeedBookings(): Booking[] {
  return [
    seed('b-goa', 'palm-house', 18, 22, 2, 'upcoming', 'MG-48291', -6),
    seed('b-paris', 'lumiere', 46, 50, 2, 'upcoming', 'MG-19044', -2),
    seed('b-jaipur', 'haveli', -58, -54, 2, 'completed', 'MG-77310', -70),
    seed('b-bali', 'ubud', -130, -124, 3, 'completed', 'MG-22018', -150),
    seed('b-dubai', 'marina', -24, -21, 2, 'cancelled', 'MG-66102', -40),
  ];
}
