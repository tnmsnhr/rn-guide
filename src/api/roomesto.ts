import type { Category, CategoryFilter, Hotel } from '../types';
import { nightsBetween } from '../utils/dates';

const SEARCH_URL = 'https://roomesto.com/ai/hotels';

const FALLBACK_PHOTOS = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1400&q=80',
];

const AMENITY_MAP: [RegExp, string][] = [
  [/wi-?fi/i, 'Wifi'],
  [/pool/i, 'Pool'],
  [/spa/i, 'Spa'],
  [/breakfast/i, 'Breakfast'],
  [/gym|fitness/i, 'Gym'],
  [/parking/i, 'Parking'],
  [/air conditioning|air-conditioned/i, 'Air conditioning'],
  [/restaurant/i, 'Restaurant'],
  [/\bbar\b/i, 'Bar'],
  [/beach|ocean|sea view/i, 'Ocean view'],
  [/fireplace/i, 'Fireplace'],
  [/room service/i, 'Room service'],
  [/cafe|coffee/i, 'Cafe'],
];

type RoomestoTax = {
  name?: string;
  amount?: number;
  currency?: string;
};

type RoomestoResult = {
  hotel?: {
    id?: string | null;
    name?: string | null;
    star_rating?: number | null;
    address?: string | null;
  };
  room?: { name?: string | null; meal?: string | null };
  price?: { total?: number; per_night?: number; currency?: string };
  taxes?: { included_in_price?: boolean | null; not_included?: RoomestoTax[] };
  cancellation?: { type?: string | null };
  booking_url?: string;
};

type RoomestoResponse = {
  status?: string;
  destination?: { name?: string; type?: string };
  checked_at?: string;
  results?: RoomestoResult[];
  errors?: { param?: string; message?: string }[];
};

export type StaySearch = {
  destination: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  minPrice?: number;
};

export class StaySearchError extends Error {
  code: 'not_found' | 'invalid' | 'unavailable' | 'failed';

  constructor(code: StaySearchError['code'], message: string) {
    super(message);
    this.code = code;
  }
}

function hashId(id: string): number {
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function fallbackImages(id: string): string[] {
  const start = hashId(id) % FALLBACK_PHOTOS.length;
  return [0, 1, 2].map((offset) => FALLBACK_PHOTOS[(start + offset) % FALLBACK_PHOTOS.length]);
}

function inferCategory(name: string, address: string, stars: number | null, price: number): Category {
  const text = `${name} ${address}`.toLowerCase();
  const starCount = stars ?? 0;
  if (starCount >= 5 || (starCount >= 4 && price >= 150) || price >= 220) return 'Luxury';
  if (/beach|seaside|ocean|coast|shore/.test(text)) return 'Beach';
  if (/resort|villa|spa/.test(text)) return 'Resort';
  if (/palace|heritage|haveli|ryokan|riad|\bfort\b/.test(text)) return 'Heritage';
  if (/mountain|alpine|chalet|hill station|\bsnow\b/.test(text)) return 'Mountain';
  return 'City';
}

function mealAmenity(meal?: string | null): string[] {
  if (!meal || meal === 'room_only') return [];
  if (meal.includes('breakfast')) return ['Breakfast'];
  if (meal.includes('board') || meal.includes('inclusive')) return ['Breakfast', 'Restaurant'];
  return [];
}

function mapAmenities(names: string[]): string[] {
  const mapped: string[] = [];
  for (const name of names) {
    const match = AMENITY_MAP.find(([pattern]) => pattern.test(name));
    const label = match?.[1] ?? name;
    if (!mapped.includes(label)) mapped.push(label);
  }
  return mapped.slice(0, 8);
}

function extraTaxesUsd(taxes: RoomestoTax[] | undefined): number {
  if (!taxes?.length) return 0;
  return taxes.reduce((sum, tax) => {
    if (tax.currency && tax.currency !== 'USD') return sum;
    return sum + (tax.amount ?? 0);
  }, 0);
}

function mapResult(
  item: RoomestoResult,
  search: StaySearch,
  destinationName: string,
  checkedAt?: string,
): Hotel | null {
  const id = item.hotel?.id?.trim();
  const name = item.hotel?.name?.trim();
  if (!id || !name) return null;

  const stars = item.hotel?.star_rating ?? null;
  const price = item.price?.per_night ?? 0;
  const address = item.hotel?.address?.trim() || destinationName;
  const meal = item.room?.meal;
  const nights = nightsBetween(search.checkIn, search.checkOut);

  return {
    id,
    name,
    city: destinationName,
    country: '',
    category: inferCategory(name, address, stars ?? 0, price),
    rating: stars ?? 0,
    reviewCount: 0,
    pricePerNight: price || (item.price?.total ?? 0) / nights,
    images: fallbackImages(id),
    description: [
      item.room?.name ? `${item.room.name}.` : null,
      meal && meal !== 'room_only' ? `Meal plan: ${meal.replaceAll('_', ' ')}.` : 'Room only.',
      item.cancellation?.type ? `Cancellation: ${item.cancellation.type.replaceAll('_', ' ')}.` : null,
      address,
    ]
      .filter(Boolean)
      .join(' '),
    amenities: mealAmenity(meal),
    address,
    room: item.room?.name?.trim() || 'Standard room',
    reviews: [],
    stayTotal: item.price?.total,
    stayCheckIn: search.checkIn,
    stayCheckOut: search.checkOut,
    taxesIncluded: item.taxes?.included_in_price ?? null,
    extraTaxesUsd: extraTaxesUsd(item.taxes?.not_included),
    bookingUrl: item.booking_url,
    checkedAt,
    stars,
    photosReady: false,
  };
}

export function matchesCategory(hotel: Hotel, category: CategoryFilter): boolean {
  if (category === 'All') return true;
  if (hotel.category === category) return true;
  const text = `${hotel.name} ${hotel.address} ${hotel.description}`.toLowerCase();
  if (category === 'Beach') return /beach|sea|ocean|coast/.test(text);
  if (category === 'Resort') return /resort|villa/.test(text);
  if (category === 'Luxury') return (hotel.stars ?? 0) >= 4 || hotel.pricePerNight >= 140;
  if (category === 'Heritage') return /palace|heritage|haveli|ryokan|riad|\bfort\b/.test(text);
  if (category === 'Mountain') return /mountain|alpine|chalet|hill station|\bsnow\b/.test(text);
  return false;
}

export async function searchStays(search: StaySearch): Promise<Hotel[]> {
  const destination = search.destination.trim();
  if (destination.length < 2) return [];

  const params = new URLSearchParams({
    destination,
    checkin: search.checkIn,
    checkout: search.checkOut,
    adults: String(Math.min(6, Math.max(1, search.guests))),
    currency: 'USD',
    limit: '20',
    lang: 'en',
    format: 'json',
  });
  if (search.minPrice != null) params.set('min_price', String(search.minPrice));

  const response = await fetch(`${SEARCH_URL}?${params.toString()}`, {
    headers: { Accept: 'application/json' },
  });
  const data = (await response.json()) as RoomestoResponse;

  if (data.status === 'destination_not_found' || response.status === 404) {
    throw new StaySearchError('not_found', 'No destination matched that search.');
  }
  if (data.status === 'invalid_request' || response.status === 400) {
    throw new StaySearchError('invalid', data.errors?.[0]?.message || 'Those dates or guests cannot be searched.');
  }
  if (data.status === 'provider_unavailable' || response.status === 503) {
    throw new StaySearchError('unavailable', 'Live hotel search is unavailable right now.');
  }
  if (!response.ok || (data.status && data.status !== 'ok' && data.status !== 'no_results')) {
    throw new StaySearchError('failed', 'Could not load live stays.');
  }

  const destinationName = data.destination?.name || destination;
  return (data.results ?? [])
    .map((item) => mapResult(item, search, destinationName, data.checked_at))
    .filter((hotel): hotel is Hotel => hotel != null);
}

function photoUrls(html: string): string[] {
  const matches = html.match(/https:\/\/cdn\.(?:ostrovok\.ru|worldota\.net)\/t\/[^"'\\\s]+/g) ?? [];
  const seen = new Set<string>();
  const urls: string[] = [];
  for (const raw of matches) {
    const url = raw
      .replace('https://cdn.ostrovok.ru/', 'https://cdn.worldota.net/')
      .replace(/\/t\/\d+x\d+\//, '/t/1024x768/');
    const key = url.split('/content/')[1] ?? url;
    if (seen.has(key)) continue;
    seen.add(key);
    urls.push(url);
    if (urls.length >= 6) break;
  }
  return urls;
}

function readHotelPage(html: string): {
  description?: string;
  amenities?: string[];
  city?: string;
  images: string[];
} {
  const images = photoUrls(html);
  const match = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
  if (!match) return { images };
  try {
    const data = JSON.parse(match[1]) as {
      description?: string;
      amenityFeature?: { name?: string }[];
      address?: { addressLocality?: string };
      image?: string;
    };
    if (data.image) {
      const hero = data.image
        .replace('https://cdn.ostrovok.ru/', 'https://cdn.worldota.net/')
        .replace(/\/t\/\d+x\d+\//, '/t/1024x768/');
      if (!images.includes(hero)) images.unshift(hero);
    }
    return {
      description: data.description,
      amenities: mapAmenities((data.amenityFeature ?? []).map((item) => item.name ?? '').filter(Boolean)),
      city: data.address?.addressLocality,
      images: images.slice(0, 6),
    };
  } catch {
    return { images };
  }
}

async function enrichHotel(hotel: Hotel): Promise<Hotel> {
  if (hotel.photosReady || !hotel.bookingUrl) return { ...hotel, photosReady: true };
  try {
    const response = await fetch(hotel.bookingUrl);
    if (!response.ok) return { ...hotel, photosReady: true };
    const html = await response.text();
    const page = readHotelPage(html);
    return {
      ...hotel,
      images: page.images.length ? page.images : hotel.images,
      description: page.description || hotel.description,
      amenities: page.amenities?.length ? page.amenities : hotel.amenities,
      city: page.city || hotel.city,
      photosReady: true,
    };
  } catch {
    return { ...hotel, photosReady: true };
  }
}

export async function enrichStays(hotels: Hotel[], onHotel?: (hotel: Hotel) => void): Promise<Hotel[]> {
  const next = [...hotels];
  let cursor = 0;

  async function worker() {
    while (cursor < next.length) {
      const index = cursor;
      cursor += 1;
      const enriched = await enrichHotel(next[index]);
      next[index] = enriched;
      onHotel?.(enriched);
    }
  }

  await Promise.all(Array.from({ length: Math.min(4, next.length) }, () => worker()));
  return next;
}
