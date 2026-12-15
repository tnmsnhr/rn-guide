import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { useEffect, useMemo, useRef } from "react";
import { StackAnimation } from "../constants/enums";
import { FloatingTabBar } from "../components/FloatingTabBar";
import { DrawerContent } from "../components/DrawerContent";
import { BookingsScreen } from "../screens/BookingsScreen";
import { HelpScreen } from "../screens/HelpScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { HotelDetailsScreen } from "../screens/HotelDetailsScreen";
import { LanguageScreen } from "../screens/LanguageScreen";
import { ResultsScreen } from "../screens/ResultsScreen";
import { SavedScreen } from "../screens/SavedScreen";
import { SearchScreen } from "../screens/SearchScreen";
import { colors } from "../theme";
import { useApp } from "../context/AppContext";
import { AuthNavigator } from "./AuthNavigator";
import { SignedInNavigator } from "./signedIn";
import { createLinking, takeQueuedProtected } from "./linking";
import { navigationRef, openHome, openRoute } from "./protect";
import { ScreenNames } from "./routes";

import type {
  DrawerParamList,
  RootStackParamList,
  TabParamList,
} from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();
const Drawer = createDrawerNavigator<DrawerParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    card: colors.bg,
    text: colors.ink,
    border: colors.line,
    primary: colors.forest,
  },
};

function TabsNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
        tabBarStyle: {
          position: "absolute",
          backgroundColor: "transparent",
          borderTopWidth: 0,
          elevation: 0,
        },
      }}
    >
      <Tab.Screen name={ScreenNames.Home} component={HomeScreen} />
      <Tab.Screen name={ScreenNames.Bookings} component={BookingsScreen} />
      <Tab.Screen name={ScreenNames.Saved} component={SavedScreen} />
    </Tab.Navigator>
  );
}

function DrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <DrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: { width: 312, backgroundColor: colors.bg },
        overlayColor: colors.overlay,
        swipeEdgeWidth: 56,
      }}
    >
      <Drawer.Screen name={ScreenNames.Tabs} component={TabsNavigator} />
    </Drawer.Navigator>
  );
}

export function RootNavigator() {
  const { isSignedIn, pendingRoute, setPendingRoute } = useApp();
  const wasSignedIn = useRef(isSignedIn);
  const linking = useMemo(() => createLinking(isSignedIn), [isSignedIn]);

  useEffect(() => {
    const queued = takeQueuedProtected();
    if (queued) setPendingRoute(queued);
  }, [isSignedIn, setPendingRoute]);

  useEffect(() => {
    if (!navigationRef.isReady()) return;
    const signedInNow = !wasSignedIn.current && isSignedIn;
    const signedOutNow = wasSignedIn.current && !isSignedIn;
    wasSignedIn.current = isSignedIn;
    if (signedOutNow) {
      openHome();
      return;
    }
    if (signedInNow && pendingRoute) {
      const next = pendingRoute;
      setPendingRoute(null);
      openRoute(next);
    }
  }, [isSignedIn, pendingRoute, setPendingRoute]);

  return (
    <NavigationContainer ref={navigationRef} theme={navTheme} linking={linking}>
      <Stack.Navigator
        initialRouteName={ScreenNames.Main}
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name={ScreenNames.Main} component={DrawerNavigator} />
        <Stack.Screen
          name={ScreenNames.Search}
          component={SearchScreen}
          options={{ animation: StackAnimation.SlideFromBottom }}
        />
        <Stack.Screen name={ScreenNames.Results} component={ResultsScreen} />
        <Stack.Screen name={ScreenNames.HotelDetails} component={HotelDetailsScreen} />
        <Stack.Screen name={ScreenNames.Help} component={HelpScreen} />
        <Stack.Screen name={ScreenNames.Language} component={LanguageScreen} />
        {isSignedIn ? (
          <Stack.Screen name={ScreenNames.SignedIn} component={SignedInNavigator} />
        ) : (
          <Stack.Screen
            name={ScreenNames.Auth}
            component={AuthNavigator}
            options={{ animation: StackAnimation.SlideFromBottom }}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
