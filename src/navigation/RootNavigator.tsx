import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { FloatingTabBar } from "../components/FloatingTabBar";
import { DrawerContent } from "../components/DrawerContent";
import { BookingDetailsScreen } from "../screens/BookingDetailsScreen";
import { BookingsScreen } from "../screens/BookingsScreen";
import { HelpScreen } from "../screens/HelpScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { HotelDetailsScreen } from "../screens/HotelDetailsScreen";
import { LanguageScreen } from "../screens/LanguageScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { ReferralScreen } from "../screens/ReferralScreen";
import { ResultsScreen } from "../screens/ResultsScreen";
import { SavedScreen } from "../screens/SavedScreen";
import { SearchScreen } from "../screens/SearchScreen";
import { colors } from "../theme";
import { linking } from "./linking";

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
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Bookings" component={BookingsScreen} />
      <Tab.Screen name="Saved" component={SavedScreen} />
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
      <Drawer.Screen name="Tabs" component={TabsNavigator} />
    </Drawer.Navigator>
  );
}

export function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme} linking={linking}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="Main" component={DrawerNavigator} />
        <Stack.Screen
          name="Search"
          component={SearchScreen}
          options={{ animation: "slide_from_bottom" }}
        />
        <Stack.Screen name="Results" component={ResultsScreen} />
        <Stack.Screen name="HotelDetails" component={HotelDetailsScreen} />
        <Stack.Screen name="BookingDetails" component={BookingDetailsScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Help" component={HelpScreen} />
        <Stack.Screen name="Language" component={LanguageScreen} />
        <Stack.Screen name="Referral" component={ReferralScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
