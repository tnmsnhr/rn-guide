import { BookingStatus, CATEGORIES, Category } from './constants/enums';

export { BookingStatus, CATEGORIES, Category };

export type CategoryFilter = Category;
export type StayCategory = Exclude<Category, Category.All>;

export type Review = {
  id: string;
  name: string;
  date: string;
  rating: number;
  text: string;
};

export type Hotel = {
  id: string;
  name: string;
  city: string;
  country: string;
  category: StayCategory;
  rating: number;
  reviewCount: number;
  pricePerNight: number;
  images: string[];
  description: string;
  amenities: string[];
  address: string;
  room: string;
  reviews: Review[];
  stayTotal?: number;
  stayCheckIn?: string;
  stayCheckOut?: string;
  taxesIncluded?: boolean | null;
  extraTaxesUsd?: number;
  bookingUrl?: string;
  checkedAt?: string;
  stars?: number | null;
  photosReady?: boolean;
};

export type Booking = {
  id: string;
  hotelId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  total: number;
  status: BookingStatus;
  confirmation: string;
  bookedOn: string;
  guestName: string;
  hotel?: Hotel;
};

export type UserProfile = {
  name: string;
  phone: string;
  email: string;
  dob: string;
  city: string;
  nationality: string;
  memberSince: string;
  avatar: string;
  referralCode: string;
};

export type SearchQuery = {
  location: string;
  checkIn: string;
  checkOut: string;
  guests: number;
};
