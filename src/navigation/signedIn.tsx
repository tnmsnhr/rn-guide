import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { ComponentType } from 'react';
import { BookingDetailsScreen } from '../screens/BookingDetailsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { ReferralScreen } from '../screens/ReferralScreen';
import { colors } from '../theme';
import { Path, ScreenNames } from './routes';

export type SignedInStackParamList = {
  [ScreenNames.Profile]: undefined;
  [ScreenNames.Referral]: undefined;
  [ScreenNames.BookingDetails]: { bookingId: string };
};

type SignedInEntry = {
  [Name in keyof SignedInStackParamList]: {
    name: Name;
    component: ComponentType<object>;
    path: string;
  };
}[keyof SignedInStackParamList];

export const signedInStack: SignedInEntry[] = [
  { name: ScreenNames.Profile, component: ProfileScreen, path: Path.Profile },
  { name: ScreenNames.Referral, component: ReferralScreen, path: Path.Referral },
  {
    name: ScreenNames.BookingDetails,
    component: BookingDetailsScreen,
    path: `${Path.Booking}/:bookingId`,
  },
];

export const signedInTabs = [
  { name: ScreenNames.Bookings, path: Path.Bookings },
  { name: ScreenNames.Saved, path: Path.Saved },
] as const;

export function isSignedInTab(name: string): name is (typeof signedInTabs)[number]['name'] {
  return signedInTabs.some((tab) => tab.name === name);
}

export function isSignedInStack(name: string): name is keyof SignedInStackParamList {
  return signedInStack.some((screen) => screen.name === name);
}

const Stack = createNativeStackNavigator<SignedInStackParamList>();

export function SignedInNavigator() {
  return (
    <Stack.Navigator
      initialRouteName={signedInStack[0].name}
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}
    >
      {signedInStack.map((screen) => (
        <Stack.Screen key={screen.name} name={screen.name} component={screen.component} />
      ))}
    </Stack.Navigator>
  );
}
