import { getStateFromPath as defaultGetStateFromPath, type LinkingOptions } from '@react-navigation/native';
import { Scheme } from '../constants/enums';
import { Path, ScreenNames } from './routes';
import { signedInStack, signedInTabs } from './signedIn';
import type { PendingRoute, RootStackParamList } from './types';

const config: LinkingOptions<RootStackParamList>['config'] = {
  initialRouteName: ScreenNames.Main,
  screens: {
    [ScreenNames.Main]: {
      screens: {
        [ScreenNames.Tabs]: {
          screens: {
            [ScreenNames.Home]: Path.Home,
            [ScreenNames.Bookings]: Path.Bookings,
            [ScreenNames.Saved]: Path.Saved,
          },
        },
      },
    },
    [ScreenNames.Search]: Path.Search,
    [ScreenNames.Results]: Path.Results,
    [ScreenNames.HotelDetails]: `${Path.Hotel}/:hotelId`,
    [ScreenNames.Help]: Path.Help,
    [ScreenNames.Language]: Path.Language,
    [ScreenNames.SignedIn]: {
      screens: Object.fromEntries(signedInStack.map((screen) => [screen.name, screen.path])),
    },
    [ScreenNames.Auth]: {
      screens: {
        [ScreenNames.Login]: Path.Login,
        [ScreenNames.Signup]: Path.Signup,
      },
    },
  },
};

let queuedRoute: PendingRoute | null = null;

export function queueProtected(route: PendingRoute) {
  queuedRoute = route;
}

export function takeQueuedProtected(): PendingRoute | null {
  const route = queuedRoute;
  queuedRoute = null;
  return route;
}

function paramsFromPath(pattern: string, clean: string): Record<string, string> | null {
  const names: string[] = [];
  const source = pattern
    .split('/')
    .map((part) => {
      if (part.startsWith(':')) {
        names.push(part.slice(1));
        return '([^/]+)';
      }
      return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('/');
  const match = clean.match(new RegExp(`^${source}$`));
  if (!match) return null;
  return Object.fromEntries(names.map((name, index) => [name, decodeURIComponent(match[index + 1])]));
}

export function protectedFromPath(path: string): PendingRoute | null {
  const clean = path.split('?')[0].replace(/^\/+/, '');
  for (const screen of [...signedInTabs, ...signedInStack]) {
    const params = paramsFromPath(screen.path, clean);
    if (!params) continue;
    if (Object.keys(params).length === 0) return { name: screen.name } as PendingRoute;
    return { name: screen.name, params } as PendingRoute;
  }
  return null;
}

export function createLinking(isSignedIn: boolean): LinkingOptions<RootStackParamList> {
  return {
    prefixes: [Scheme.Marigold],
    config,
    getStateFromPath(path, options) {
      if (!isSignedIn) {
        const target = protectedFromPath(path);
        if (target) {
          queueProtected(target);
          return { index: 1, routes: [{ name: ScreenNames.Main }, { name: ScreenNames.Auth }] };
        }
      }
      return defaultGetStateFromPath(path, options);
    },
  };
}
