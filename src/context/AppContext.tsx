import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { createSeedBookings } from '../data/bookings';
import { defaultUser } from '../data/user';
import { dictionary, type Copy, type LanguageCode } from '../i18n';
import type { Booking, SearchQuery, UserProfile } from '../types';
import { addDays, startOfToday, toISODate, todayISO } from '../utils/dates';
import { detectCity } from '../utils/location';

type LocationError = 'denied' | 'failed' | null;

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
  locationError: LocationError;
  detectLocation: () => Promise<string | null>;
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

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile>(defaultUser);
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [savedIds, setSavedIds] = useState<string[]>(['palm-house', 'caldera', 'gion']);
  const [bookings, setBookings] = useState<Booking[]>(() => createSeedBookings());
  const [search, setSearchState] = useState<SearchQuery>(initialSearch);
  const [detectedCity, setDetectedCity] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<LocationError>(null);

  const updateUser = useCallback((patch: Partial<UserProfile>) => {
    setUser((current) => ({ ...current, ...patch }));
  }, []);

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
      status: 'upcoming',
    };
    setBookings((current) => [booking, ...current]);
    return booking;
  }, []);

  const cancelBooking = useCallback((id: string) => {
    setBookings((current) =>
      current.map((booking) => (booking.id === id ? { ...booking, status: 'cancelled' } : booking)),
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
      setLocationError(error instanceof Error && error.message === 'denied' ? 'denied' : 'failed');
      return null;
    } finally {
      setLocating(false);
    }
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      updateUser,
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
    }),
    [
      user,
      updateUser,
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
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used within AppProvider');
  return value;
}
