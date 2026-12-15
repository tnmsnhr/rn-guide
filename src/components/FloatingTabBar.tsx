import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { useProtectedNavigate } from '../navigation/protect';
import { ScreenNames } from '../navigation/routes';
import { isSignedInTab } from '../navigation/signedIn';
import { colors, shadow } from '../theme';
import { ion } from './ui';
import { Icon, Role, TabEvent } from '../constants/enums';

const ICONS: Record<string, { active: Icon; inactive: Icon }> = {
  [ScreenNames.Home]: { active: Icon.Home, inactive: Icon.HomeOutline },
  [ScreenNames.Bookings]: { active: Icon.Calendar, inactive: Icon.CalendarOutline },
  [ScreenNames.Saved]: { active: Icon.Heart, inactive: Icon.HeartOutline },
};

export function FloatingTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { copy, isSignedIn } = useApp();
  const openProtected = useProtectedNavigate();
  const labels: Record<string, string> = {
    Home: copy.home,
    Bookings: copy.bookings,
    Saved: copy.saved,
  };

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 14) }]}>
      <View style={[styles.bar, shadow.float]}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const icons = ICONS[route.name] ?? ICONS.Home;
          const onPress = () => {
            if (!isSignedIn && isSignedInTab(route.name)) {
              openProtected({ name: route.name });
              return;
            }
            const event = navigation.emit({
              type: TabEvent.Press,
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole={Role.Button}
              accessibilityState={{ selected: focused }}
              onPress={onPress}
              style={[styles.item, focused && styles.itemOn]}
            >
              <Ionicons name={ion(focused ? icons.active : icons.inactive)} size={20} color={focused ? colors.white : colors.muted} />
              <Text style={[styles.label, focused && styles.labelOn]}>{labels[route.name] ?? route.name}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 22,
  },
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 32,
    padding: 6,
    borderWidth: 1,
    borderColor: colors.line,
  },
  item: {
    flex: 1,
    minHeight: 54,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  itemOn: { backgroundColor: colors.forest },
  label: { fontSize: 11, fontWeight: '700', color: colors.muted },
  labelOn: { color: colors.white },
});
