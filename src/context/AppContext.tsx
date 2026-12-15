import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { enrichStays, matchesCategory, searchStays, StaySearchError } from '../api/roomesto';
import { Category, DefaultCity, DemoAccount, HotelId, Language, LocationError, StayList, Message } from '../constants/enums';
import { BookingStatus } from '../types';
import { createSeedBookings } from '../data/bookings';
import { getHotel } from '../data/hotels';
import { defaultUser } from '../data/user';
import { dictionary, type Copy, type LanguageCode } from '../i18n';
import type { PendingRoute } from '../navigation/types';
import type { Booking, CategoryFilter, Hotel, SearchQuery, UserProfile } from '../types';
import { addDays, startOfToday, toISODate, todayISO } from '../utils/dates';
import { detectCity } from '../utils/location';

type AppContextValue = {
  user: UserProfile;
  updateUser: (patch: Partial<UserProfile>) => void;
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  copy: Copy;
  savedIds: string[];
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string) => void;
  bookings: Booking[];
  addBooking: (draft: Omit<Booking, 'id' | 'confirmation' | 'bookedOn' | 'status'>) => Booking;
  cancelBooking: (id: string) => void;
  search: SearchQuery;
  setSearch: (patch: Partial<SearchQuery>) => void;
  detectedCity: string | null;
  locating: boolean;
  locationError: LocationError | null;
  detectLocation: () => Promise<string | null>;
  isSignedIn: boolean;
  signIn: (username: string, password: string) => boolean;
  signUp: (username: string, password: string) => boolean;
  signOut: () => void;
  pendingRoute: PendingRoute | null;
  setPendingRoute: (route: PendingRoute | null) => void;
  lookupHotel: (id: string) => Hotel | undefined;
  rememberHotels: (hotels: Hotel[]) => void;
  homeStays: Hotel[];
  nearbyStays: Hotel[];
  homeLoading: boolean;
  homeError: string | null;
  loadHome: (category: CategoryFilter) => Promise<void>;
  results: Hotel[];
  resultsLoading: boolean;
  resultsError: string | null;
  searchStaysNow: () => Promise<void>;
  enrichHotel: (id: string) => Promise<void>;
};

const AppContext = createContext<AppContextValue | null>(null);

function initialSearch(): SearchQuery {
  const checkIn = addDays(startOfToday(), 1);
  return {
    location: '',
    checkIn: toISODate(checkIn),
    checkOut: toISODate(addDays(checkIn, 3)),
    guests: 2,
  };
}

function searchMessage(error: unknown): string {
  if (error instanceof StaySearchError) return error.message;
  return Message.LoadStaysFailed;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [pendingRoute, setPendingRoute] = useState<PendingRoute | null>(null);
  const [user, setUser] = useState<UserProfile>(defaultUser);
  const [language, setLanguage] = useState<LanguageCode>(Language.En);
  const [savedIds, setSavedIds] = useState<string[]>([HotelId.PalmHouse, HotelId.Caldera, HotelId.Gion]);
  const [bookings, setBookings] = useState<Booking[]>(() => createSeedBookings());
  const [search, setSearchState] = useState<SearchQuery>(initialSearch);
  const [detectedCity, setDetectedCity] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<LocationError | null>(null);
  const [catalog, setCatalog] = useState<Record<string, Hotel>>({});
  const [homeStays, setHomeStays] = useState<Hotel[]>([]);
  const [nearbyStays, setNearbyStays] = useState<Hotel[]>([]);
  const [homeLoading, setHomeLoading] = useState(false);
  const [homeError, setHomeError] = useState<string | null>(null);
  const [results, setResults] = useState<Hotel[]>([]);
  const [resultsLoading, setResultsLoading] = useState(false);
  const [resultsError, setResultsError] = useState<string | null>(null);
  const homeRequest = useRef(0);
  const resultsRequest = useRef(0);
  const catalogRef = useRef<Record<string, Hotel>>({});

  const updateUser = useCallback((patch: Partial<UserProfile>) => {
    setUser((current) => ({ ...current, ...patch }));
  }, []);

  const signIn = useCallback((username: string, password: string) => {
    const matches = username.trim().toLowerCase() === DemoAccount.Username && password === DemoAccount.Password;
    if (matches) setIsSignedIn(true);
    return matches;
  }, []);

  const signUp = useCallback((username: string, password: string) => {
    const name = username.trim();
    if (!name || !password) return false;
    setIsSignedIn(true);
    return true;
  }, []);

  const signOut = useCallback(() => {
    setPendingRoute(null);
    setIsSignedIn(false);
  }, []);

  const rememberHotels = useCallback((hotels: Hotel[]) => {
    setCatalog((current) => {
      const next = { ...current };
      for (const hotel of hotels) next[hotel.id] = hotel;
      catalogRef.current = next;
      return next;
    });
  }, []);

  const lookupHotel = useCallback(
    (id: string) => catalog[id] ?? getHotel(id) ?? bookings.find((booking) => booking.hotel?.id === id)?.hotel,
    [catalog, bookings],
  );

  const toggleSaved = useCallback((id: string) => {
    setSavedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [id, ...current],
    );
  }, []);

  const isSaved = useCallback((id: string) => savedIds.includes(id), [savedIds]);

  const setSearch = useCallback((patch: Partial<SearchQuery>) => {
    setSearchState((current) => ({ ...current, ...patch }));
  }, []);

  const addBooking = useCallback((draft: Omit<Booking, 'id' | 'confirmation' | 'bookedOn' | 'status'>) => {
    const booking: Booking = {
      ...draft,
      id: `b-${Date.now()}`,
      confirmation: `MG-${Math.floor(10000 + Math.random() * 90000)}`,
      bookedOn: todayISO(),
      status: BookingStatus.Upcoming,
      hotel: draft.hotel ?? catalogRef.current[draft.hotelId] ?? getHotel(draft.hotelId),
    };
    setBookings((current) => [booking, ...current]);
    return booking;
  }, []);

  const cancelBooking = useCallback((id: string) => {
    setBookings((current) =>
      current.map((booking) => (booking.id === id ? { ...booking, status: BookingStatus.Cancelled } : booking)),
    );
  }, []);

  const detectLocation = useCallback(async () => {
    setLocating(true);
    setLocationError(null);
    try {
      const city = await detectCity();
      setDetectedCity(city);
      setSearchState((current) => ({ ...current, location: city }));
      return city;
    } catch (error) {
      setLocationError(error instanceof Error && error.message === LocationError.Denied ? LocationError.Denied : LocationError.Failed);
      return null;
    } finally {
      setLocating(false);
    }
  }, []);

  const applyEnriched = useCallback(
    (hotel: Hotel, target: StayList) => {
      rememberHotels([hotel]);
      const replace = (list: Hotel[]) => list.map((item) => (item.id === hotel.id ? hotel : item));
      if (target === StayList.Home) setHomeStays(replace);
      if (target === StayList.Nearby) setNearbyStays(replace);
      if (target === StayList.Results) setResults(replace);
    },
    [rememberHotels],
  );

  const loadHome = useCallback(
    async (category: CategoryFilter) => {
      const request = homeRequest.current + 1;
      homeRequest.current = request;
      const destination = detectedCity || user.city || DefaultCity.Bengaluru;
      setHomeLoading(true);
      setHomeError(null);
      try {
        const stays = await searchStays({
          destination,
          checkIn: search.checkIn,
          checkOut: search.checkOut,
          guests: search.guests,
          minPrice: category === Category.Luxury ? 140 : category === Category.Beach || category === Category.Resort ? undefined : 40,
        });
        if (homeRequest.current !== request) return;
        const ranked = [...stays].sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0) || a.pricePerNight - b.pricePerNight);
        const visible = ranked.filter((hotel) => matchesCategory(hotel, category));
        const shown = visible.length ? visible : category === Category.All ? ranked : visible;
        setHomeStays(shown);
        rememberHotels(stays);
        if (detectedCity) setNearbyStays(stays.filter((hotel) => matchesCategory(hotel, category)).slice(0, 8));
        void enrichStays(shown, (hotel) => {
          if (homeRequest.current !== request) return;
          applyEnriched(hotel, StayList.Home);
          if (detectedCity) applyEnriched(hotel, StayList.Nearby);
        });
      } catch (error) {
        if (homeRequest.current !== request) return;
        setHomeStays([]);
        setHomeError(searchMessage(error));
      } finally {
        if (homeRequest.current === request) setHomeLoading(false);
      }
    },
    [applyEnriched, detectedCity, rememberHotels, search.checkIn, search.checkOut, search.guests, user.city],
  );

  const searchStaysNow = useCallback(async () => {
    const request = resultsRequest.current + 1;
    resultsRequest.current = request;
    setResultsLoading(true);
    setResultsError(null);
    try {
      const stays = await searchStays({
        destination: search.location,
        checkIn: search.checkIn,
        checkOut: search.checkOut,
        guests: search.guests,
      });
      if (resultsRequest.current !== request) return;
      setResults(stays);
      rememberHotels(stays);
      void enrichStays(stays, (hotel) => {
        if (resultsRequest.current !== request) return;
        applyEnriched(hotel, StayList.Results);
      });
    } catch (error) {
      if (resultsRequest.current !== request) return;
      setResults([]);
      setResultsError(searchMessage(error));
    } finally {
      if (resultsRequest.current === request) setResultsLoading(false);
    }
  }, [applyEnriched, rememberHotels, search.checkIn, search.checkOut, search.guests, search.location]);

  const enrichHotel = useCallback(
    async (id: string) => {
      const hotel = catalogRef.current[id] ?? getHotel(id);
      if (!hotel || hotel.photosReady || !hotel.bookingUrl) return;
      const [enriched] = await enrichStays([hotel]);
      rememberHotels([enriched]);
      setHomeStays((list) => list.map((item) => (item.id === id ? enriched : item)));
      setNearbyStays((list) => list.map((item) => (item.id === id ? enriched : item)));
      setResults((list) => list.map((item) => (item.id === id ? enriched : item)));
    },
    [rememberHotels],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      updateUser,
      isSignedIn,
      signIn,
      signUp,
      signOut,
      pendingRoute,
      setPendingRoute,
      language,
      setLanguage,
      copy: dictionary[language],
      savedIds,
      isSaved,
      toggleSaved,
      bookings,
      addBooking,
      cancelBooking,
      search,
      setSearch,
      detectedCity,
      locating,
      locationError,
      detectLocation,
      lookupHotel,
      rememberHotels,
      homeStays,
      nearbyStays,
      homeLoading,
      homeError,
      loadHome,
      results,
      resultsLoading,
      resultsError,
      searchStaysNow,
      enrichHotel,
    }),
    [
      user,
      updateUser,
      isSignedIn,
      signIn,
      signUp,
      signOut,
      pendingRoute,
      language,
      savedIds,
      isSaved,
      toggleSaved,
      bookings,
      addBooking,
      cancelBooking,
      search,
      setSearch,
      detectedCity,
      locating,
      locationError,
      detectLocation,
      lookupHotel,
      rememberHotels,
      homeStays,
      nearbyStays,
      homeLoading,
      homeError,
      loadHome,
      results,
      resultsLoading,
      resultsError,
      searchStaysNow,
      enrichHotel,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error(Message.UseApp);
  return value;
}
