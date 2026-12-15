import { BookingId, BookingStatus, HotelId } from '../constants/enums';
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
    seed(BookingId.Goa, HotelId.PalmHouse, 18, 22, 2, BookingStatus.Upcoming, 'MG-48291', -6),
    seed(BookingId.Paris, HotelId.Lumiere, 46, 50, 2, BookingStatus.Upcoming, 'MG-19044', -2),
    seed(BookingId.Jaipur, HotelId.Haveli, -58, -54, 2, BookingStatus.Completed, 'MG-77310', -70),
    seed(BookingId.Bali, HotelId.Ubud, -130, -124, 3, BookingStatus.Completed, 'MG-22018', -150),
    seed(BookingId.Dubai, HotelId.Marina, -24, -21, 2, BookingStatus.Cancelled, 'MG-66102', -40),
  ];
}
