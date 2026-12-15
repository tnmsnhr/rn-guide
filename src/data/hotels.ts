import { Amenity, HotelId } from '../constants/enums';
import { Category, type Hotel } from '../types';

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=80`;

const review = (id: string, name: string, date: string, rating: number, text: string) => ({
  id,
  name,
  date,
  rating,
  text,
});

export const hotels: Hotel[] = [
  {
    id: HotelId.PalmHouse,
    name: 'The Palm House',
    city: 'Goa',
    country: 'India',
    category: Category.Beach,
    rating: 4.8,
    reviewCount: 612,
    pricePerNight: 186,
    images: [photo('1507525428034-b723cf961d3e'), photo('1499793983690-e29da59ef1c2')],
    description:
      'A low-slung beach house in Candolim with a shaded pool, late breakfasts, and rooms that open toward the casuarina line.',
    amenities: [Amenity.Wifi, Amenity.Pool, Amenity.Breakfast, Amenity.OceanView, Amenity.AirConditioning, Amenity.Bar],
    address: '12 Candolim Beach Road, Candolim, Goa, India',
    room: 'Garden king',
    reviews: [
      review('r1', 'Anika Shah', 'Oct 2026', 5, 'Woke up to the sea and a very slow breakfast. The pool stays quiet until noon.'),
      review('r2', 'Leo Martin', 'Aug 2026', 4, 'Rooms are simple and cool. Ask for one facing the garden if you want silence.'),
    ],
  },
  {
    id: HotelId.MarineDrive,
    name: 'Marine Drive Grand',
    city: 'Mumbai',
    country: 'India',
    category: Category.City,
    rating: 4.6,
    reviewCount: 980,
    pricePerNight: 142,
    images: [photo('1551882547-ff40c63fe5fa'), photo('1568084680786-a84f91d1153c')],
    description:
      'A bay-facing city hotel above Marine Drive, with a brass lobby, compact rooms, and a breakfast spread that starts before the traffic does.',
    amenities: [Amenity.Wifi, Amenity.Breakfast, Amenity.Gym, Amenity.Restaurant, Amenity.AirConditioning, Amenity.RoomService],
    address: '88 Netaji Subhash Chandra Bose Road, Mumbai, India',
    room: 'Bay queen',
    reviews: [
      review('r3', 'Rohan Iyer', 'Sep 2026', 5, 'The curve of the bay at night is the whole point. Staff remembered our coffee order.'),
    ],
  },
  {
    id: HotelId.Haveli,
    name: 'Haveli Amber',
    city: 'Jaipur',
    country: 'India',
    category: Category.Heritage,
    rating: 4.9,
    reviewCount: 740,
    pricePerNight: 168,
    images: [photo('1590073242678-70ee3fc28e8e'), photo('1582719508461-905c673771fd')],
    description:
      'A restored courtyard haveli near the old city, with hand-painted rooms, a rooftop at sunset, and thalis served in the courtyard.',
    amenities: [Amenity.Wifi, Amenity.Breakfast, Amenity.Restaurant, Amenity.RoomService, Amenity.AirConditioning],
    address: '4 Gangapole, Old City, Jaipur, India',
    room: 'Courtyard suite',
    reviews: [
      review('r4', 'Meera Jain', 'Nov 2026', 5, 'The rooftop at golden hour is worth the trip on its own. Rooms smell like rain on stone.'),
    ],
  },
  {
    id: HotelId.Cedar,
    name: 'Cedar & Snow Lodge',
    city: 'Manali',
    country: 'India',
    category: Category.Mountain,
    rating: 4.7,
    reviewCount: 410,
    pricePerNight: 129,
    images: [photo('1470770841072-f978cf4d019e'), photo('1469796466635-455ede028aca')],
    description:
      'A cedar lodge above the Beas valley with fireplaces, wool throws, and a trail that starts at the garden gate.',
    amenities: [Amenity.Wifi, Amenity.Breakfast, Amenity.Fireplace, Amenity.Parking, Amenity.Restaurant],
    address: 'Old Manali Road, Manali, Himachal Pradesh, India',
    room: 'Valley cabin',
    reviews: [
      review('r5', 'Kabir Das', 'Jan 2026', 5, 'Snow on the railing in the morning and hot chocolate that actually tasted of chocolate.'),
    ],
  },
  {
    id: HotelId.LakePalace,
    name: 'Lake Palace Court',
    city: 'Udaipur',
    country: 'India',
    category: Category.Luxury,
    rating: 4.9,
    reviewCount: 1104,
    pricePerNight: 310,
    images: [photo('1542314831-068cd1dbfeeb'), photo('1571896349842-33c89424de2d')],
    description:
      'A lakeside court hotel with marble corridors, a quiet pool, and boats that leave for the ghats just after breakfast.',
    amenities: [Amenity.Wifi, Amenity.Pool, Amenity.Spa, Amenity.Breakfast, Amenity.Restaurant, Amenity.RoomService],
    address: 'Lake Pichola Road, Udaipur, Rajasthan, India',
    room: 'Lake suite',
    reviews: [
      review('r6', 'Elena Voss', 'Mar 2026', 5, 'Dinner on the terrace feels ceremonial without being stiff. Book the boat.'),
    ],
  },
  {
    id: HotelId.Backwater,
    name: 'Backwater Villa',
    city: 'Alleppey',
    country: 'India',
    category: Category.Resort,
    rating: 4.8,
    reviewCount: 533,
    pricePerNight: 154,
    images: [photo('1571003123894-1f0594d2b5d9'), photo('1445019980597-93fa8acb246c')],
    description:
      'A coconut-garden villa on the canals, with a private jetty, mosquito nets that actually work, and fish curry at sunset.',
    amenities: [Amenity.Wifi, Amenity.Pool, Amenity.Breakfast, Amenity.Restaurant, Amenity.AirConditioning],
    address: 'Finishing Point Road, Alleppey, Kerala, India',
    room: 'Canal villa',
    reviews: [
      review('r7', 'Sara Thomas', 'Dec 2025', 5, 'We spent the afternoon on the jetty doing nothing. That was the booking.'),
    ],
  },
  {
    id: HotelId.Indira,
    name: 'Indiranagar House',
    city: 'Bengaluru',
    country: 'India',
    category: Category.City,
    rating: 4.5,
    reviewCount: 860,
    pricePerNight: 98,
    images: [photo('1618773928121-c32242e63f39'), photo('1631049307264-da0ec9d70304')],
    description:
      'A leafy city house hotel in Indiranagar with a courtyard cafe, firm beds, and rooms set back from the main road.',
    amenities: [Amenity.Wifi, Amenity.Breakfast, Amenity.Cafe, Amenity.Parking, Amenity.AirConditioning],
    address: '18th Main, Indiranagar, Bengaluru, India',
    room: 'Courtyard double',
    reviews: [
      review('r8', 'Nisha Rao', 'Jul 2026', 4, 'Quiet enough to work in the morning and close to everything after.'),
    ],
  },
  {
    id: HotelId.Lumiere,
    name: 'Maison Lumière',
    city: 'Paris',
    country: 'France',
    category: Category.City,
    rating: 4.7,
    reviewCount: 1502,
    pricePerNight: 274,
    images: [photo('1566073771259-6a8506099945'), photo('1611892440504-42a792e24d32')],
    description:
      'A Left Bank maison with tall windows, a zinc bar, and rooms that feel borrowed from a well-read friend.',
    amenities: [Amenity.Wifi, Amenity.Breakfast, Amenity.Bar, Amenity.AirConditioning, Amenity.RoomService],
    address: '14 Rue des Écoles, Paris, France',
    room: 'Seine queen',
    reviews: [
      review('r9', 'Camille Bernard', 'Jun 2026', 5, 'The staircase is the first photograph. Breakfast is the reason to stay in.'),
    ],
  },
  {
    id: HotelId.Ubud,
    name: 'Ubud Canopy Resort',
    city: 'Bali',
    country: 'Indonesia',
    category: Category.Resort,
    rating: 4.8,
    reviewCount: 1290,
    pricePerNight: 210,
    images: [photo('1520250497591-112f2f40a3f4'), photo('1522798514-97ceb8c4f1c8')],
    description:
      'Open-air villas in the rice-terrace hills, with a spring-fed pool and breakfast that arrives in a basket.',
    amenities: [Amenity.Wifi, Amenity.Pool, Amenity.Spa, Amenity.Breakfast, Amenity.Restaurant],
    address: 'Jalan Raya Sanggingan, Ubud, Bali, Indonesia',
    room: 'Canopy villa',
    reviews: [
      review('r10', 'Priya Menon', 'May 2026', 5, 'Frogs at night, mist in the morning, and a pool that never felt crowded.'),
    ],
  },
  {
    id: HotelId.Gion,
    name: 'Gion Ryokan',
    city: 'Kyoto',
    country: 'Japan',
    category: Category.Heritage,
    rating: 4.9,
    reviewCount: 688,
    pricePerNight: 240,
    images: [photo('1582719478250-c89cae4dc85b'), photo('1578683010236-d716f9a3f461')],
    description:
      'A small ryokan on a stone lane in Gion, with tatami rooms, a cedar bath, and kaiseki served at a low table.',
    amenities: [Amenity.Wifi, Amenity.Breakfast, Amenity.Spa, Amenity.Restaurant, Amenity.RoomService],
    address: 'Shimbashi Lane, Gion, Kyoto, Japan',
    room: 'Tatami room',
    reviews: [
      review('r11', 'Hannah Cole', 'Apr 2026', 5, 'The bath after walking all day is the memory I kept. Staff were quietly exact.'),
    ],
  },
  {
    id: HotelId.Caldera,
    name: 'Caldera Suites',
    city: 'Santorini',
    country: 'Greece',
    rating: 4.9,
    reviewCount: 2011,
    pricePerNight: 420,
    category: Category.Luxury,
    images: [photo('1540541338287-41700207dee6'), photo('1506929562872-bb421503ef21')],
    description:
      'Whitewashed suites cut into the Oia cliff, with a plunge pool and a terrace that faces the caldera at dusk.',
    amenities: [Amenity.Wifi, Amenity.Pool, Amenity.Breakfast, Amenity.OceanView, Amenity.AirConditioning, Amenity.Bar],
    address: 'Oia Cliff Path, Santorini, Greece',
    room: 'Caldera suite',
    reviews: [
      review('r12', 'Jonas Berg', 'Sep 2026', 5, 'You will not leave the terrace. The cave room stays cool even at noon.'),
    ],
  },
  {
    id: HotelId.Hudson,
    name: 'Hudson Loft',
    city: 'New York',
    country: 'USA',
    category: Category.City,
    rating: 4.4,
    reviewCount: 1760,
    pricePerNight: 289,
    images: [photo('1616594039964-ae9021a400a0'), photo('1600596542815-ffad4c1539a9')],
    description:
      'A brick loft hotel in the West Village with tall windows, a coffee counter, and rooms that feel like a short-let apartment.',
    amenities: [Amenity.Wifi, Amenity.Breakfast, Amenity.Gym, Amenity.AirConditioning, Amenity.Cafe],
    address: '210 West 4th Street, New York, USA',
    room: 'Loft king',
    reviews: [
      review('r13', 'Alicia Grant', 'Aug 2026', 4, 'Noisy in the best way. The bed is excellent and the lobby coffee is serious.'),
    ],
  },
  {
    id: HotelId.Marina,
    name: 'Marina Pearl',
    city: 'Dubai',
    country: 'UAE',
    category: Category.Luxury,
    rating: 4.7,
    reviewCount: 1433,
    pricePerNight: 260,
    images: [photo('1512453979798-5ea266f8880c'), photo('1518684079-3c830dcef090')],
    description:
      'A marina tower hotel with floor-to-ceiling glass, a high pool, and a breakfast that runs until early afternoon.',
    amenities: [Amenity.Wifi, Amenity.Pool, Amenity.Gym, Amenity.Spa, Amenity.Breakfast, Amenity.Parking],
    address: 'Marina Walk, Dubai Marina, Dubai, UAE',
    room: 'Marina king',
    reviews: [
      review('r14', 'Omar Farid', 'Feb 2026', 5, 'The pool deck at night is the show. Rooms are large and very quiet.'),
    ],
  },
  {
    id: HotelId.Alfama,
    name: 'Alfama Terrace',
    city: 'Lisbon',
    country: 'Portugal',
    category: Category.City,
    rating: 4.6,
    reviewCount: 920,
    pricePerNight: 176,
    images: [photo('1455587734955-081b22074882'), photo('1564501049412-61c2a3083791')],
    description:
      'A tiled townhouse in Alfama with a shared terrace over the river and rooms reached by a handsome, slightly steep stair.',
    amenities: [Amenity.Wifi, Amenity.Breakfast, Amenity.OceanView, Amenity.Cafe, Amenity.AirConditioning],
    address: 'Rua dos Remédios 27, Alfama, Lisbon, Portugal',
    room: 'River double',
    reviews: [
      review('r15', 'Ines Costa', 'Jul 2026', 5, 'Trams below, laundry on the next roof, and a terrace that catches the wind.'),
    ],
  },
  {
    id: HotelId.TableBay,
    name: 'Table Bay House',
    city: 'Cape Town',
    country: 'South Africa',
    category: Category.Beach,
    rating: 4.8,
    reviewCount: 705,
    pricePerNight: 198,
    images: [photo('1512917774080-9991f1c4c750'), photo('1476514525535-07fb3b4ae5f1')],
    description:
      'A sea-facing house hotel between the mountain and the Atlantic, with a salt pool and rooms that take the afternoon light.',
    amenities: [Amenity.Wifi, Amenity.Pool, Amenity.Breakfast, Amenity.OceanView, Amenity.Parking, Amenity.Restaurant],
    address: 'Beach Road, Sea Point, Cape Town, South Africa',
    room: 'Atlantic king',
    reviews: [
      review('r16', 'Liam Botha', 'Jan 2026', 5, 'Swim, walk the promenade, come back for a late lunch. The light is ridiculous.'),
    ],
  },
  {
    id: HotelId.Remarkables,
    name: 'Remarkables Chalet',
    city: 'Queenstown',
    country: 'New Zealand',
    category: Category.Mountain,
    rating: 4.8,
    reviewCount: 640,
    pricePerNight: 232,
    images: [photo('1551918120-9739cb430c6d'), photo('1584132967334-10e028bd69f7')],
    description:
      'A timber chalet looking at the Remarkables, with a sauna, a boot room, and a kitchen that will actually cook you breakfast.',
    amenities: [Amenity.Wifi, Amenity.Breakfast, Amenity.Fireplace, Amenity.Spa, Amenity.Parking, Amenity.Restaurant],
    address: 'Peninsula Road, Kelvin Heights, Queenstown, New Zealand',
    room: 'Peak suite',
    reviews: [
      review('r17', 'Freya Lang', 'Jun 2026', 5, 'Sauna, lake, repeat. The hosts pointed us to a trail that never showed up online.'),
    ],
  },
];

export const POPULAR_CITIES = [
  'Goa',
  'Jaipur',
  'Bengaluru',
  'Mumbai',
  'Delhi',
  'Paris',
  'Bali',
  'Dubai',
  'Lisbon',
  'London',
  'Bangkok',
  'Kyoto',
];

export function getHotel(id: string): Hotel | undefined {
  return hotels.find((hotel) => hotel.id === id);
}

export function matchesQuery(hotel: Hotel, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  const haystack = `${hotel.name} ${hotel.city} ${hotel.country} ${hotel.address} ${hotel.category}`.toLowerCase();
  return normalized.split(/\s+/).every((part) => haystack.includes(part));
}

export function filterHotels(query: string, category: Category = Category.All): Hotel[] {
  return hotels.filter((hotel) => {
    const categoryMatches = category === Category.All || hotel.category === category;
    return categoryMatches && matchesQuery(hotel, query);
  });
}
