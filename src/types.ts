export const CATEGORIES = ['All', 'Beach', 'City', 'Mountain', 'Luxury', 'Heritage', 'Resort'] as const;

export type CategoryFilter = (typeof CATEGORIES)[number];
export type Category = Exclude<CategoryFilter, 'All'>;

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
  category: Category;
  rating: number;
  reviewCount: number;
  pricePerNight: number;
  images: string[];
  description: string;
  amenities: string[];
  address: string;
  room: string;
  reviews: Review[];
};

export type BookingStatus = 'upcoming' | 'completed' | 'cancelled';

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
