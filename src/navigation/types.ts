import type { NavigatorScreenParams } from '@react-navigation/native';

export type TabParamList = {
  Home: undefined;
  Bookings: undefined;
  Saved: undefined;
};

export type DrawerParamList = {
  Tabs: NavigatorScreenParams<TabParamList>;
};

export type RootStackParamList = {
  Main: NavigatorScreenParams<DrawerParamList>;
  Search: undefined;
  Results: undefined;
  HotelDetails: { hotelId: string };
  BookingDetails: { bookingId: string };
  Profile: undefined;
  Help: undefined;
  Language: undefined;
  Referral: undefined;
};
