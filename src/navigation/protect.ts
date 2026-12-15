import { createNavigationContainerRef, type NavigatorScreenParams } from '@react-navigation/native';
import { useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { ScreenNames } from './routes';
import { isSignedInStack, isSignedInTab } from './signedIn';
import type { PendingRoute, RootStackParamList, SignedInStackParamList } from './types';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export function openRoute(route: PendingRoute) {
  if (!navigationRef.isReady()) return;
  if (isSignedInTab(route.name)) {
    navigationRef.navigate(ScreenNames.Main, {
      screen: ScreenNames.Tabs,
      params: { screen: route.name },
    });
    return;
  }
  if (!isSignedInStack(route.name)) return;
  const target = (
    'params' in route ? { screen: route.name, params: route.params } : { screen: route.name }
  ) as NavigatorScreenParams<SignedInStackParamList>;
  navigationRef.navigate(ScreenNames.SignedIn, target);
}

export function openAuth() {
  if (navigationRef.isReady()) navigationRef.navigate(ScreenNames.Auth);
}

export function openHome() {
  if (navigationRef.isReady()) {
    navigationRef.navigate(ScreenNames.Main, { screen: ScreenNames.Tabs, params: { screen: ScreenNames.Home } });
  }
}

export function useProtectedNavigate() {
  const { isSignedIn, setPendingRoute } = useApp();
  return useCallback(
    (route: PendingRoute) => {
      if (isSignedIn) {
        openRoute(route);
        return;
      }
      setPendingRoute(route);
      openAuth();
    },
    [isSignedIn, setPendingRoute],
  );
}
