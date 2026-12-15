import type { NavigatorScreenParams } from '@react-navigation/native';
import { ScreenNames } from './routes';
import type { SignedInStackParamList } from './signedIn';

export type { SignedInStackParamList };

export type TabParamList = {
  [ScreenNames.Home]: undefined;
  [ScreenNames.Bookings]: undefined;
  [ScreenNames.Saved]: undefined;
};

export type DrawerParamList = {
  [ScreenNames.Tabs]: NavigatorScreenParams<TabParamList>;
};

export type AuthStackParamList = {
  [ScreenNames.Login]: undefined;
  [ScreenNames.Signup]: undefined;
};

type SignedInTarget = {
  [Name in keyof SignedInStackParamList]: SignedInStackParamList[Name] extends undefined
    ? { name: Name }
    : { name: Name; params: SignedInStackParamList[Name] };
}[keyof SignedInStackParamList];

export type PendingRoute = SignedInTarget | { name: ScreenNames.Bookings } | { name: ScreenNames.Saved };

export type RootStackParamList = {
  [ScreenNames.Main]: NavigatorScreenParams<DrawerParamList>;
  [ScreenNames.Search]: undefined;
  [ScreenNames.Results]: undefined;
  [ScreenNames.HotelDetails]: { hotelId: string };
  [ScreenNames.Help]: undefined;
  [ScreenNames.Language]: undefined;
  [ScreenNames.SignedIn]: NavigatorScreenParams<SignedInStackParamList>;
  [ScreenNames.Auth]: NavigatorScreenParams<AuthStackParamList> | undefined;
};
