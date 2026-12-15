import { Ionicons } from '@expo/vector-icons';
import type { DrawerContentComponentProps } from '@react-navigation/drawer';
import { DrawerContentScrollView } from '@react-navigation/drawer';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../context/AppContext';
import type { Copy } from '../i18n';
import { languages } from '../i18n';
import { openAuth, useProtectedNavigate } from '../navigation/protect';
import { ScreenNames } from '../navigation/routes';
import { isSignedInStack } from '../navigation/signedIn';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts } from '../theme';
import { ion } from './ui';
import { Icon, NavCopy, Role } from '../constants/enums';

function drawerLabel(copy: Copy, label: NavCopy) {
  if (label === NavCopy.Help) return copy.help;
  if (label === NavCopy.Language) return copy.language;
  return copy.referral;
}

const items: { name: ScreenNames.Help | ScreenNames.Language | ScreenNames.Referral; icon: Icon; label: NavCopy }[] = [
  { name: ScreenNames.Help, icon: Icon.HelpCircleOutline, label: NavCopy.Help },
  { name: ScreenNames.Language, icon: Icon.LanguageOutline, label: NavCopy.Language },
  { name: ScreenNames.Referral, icon: Icon.GiftOutline, label: NavCopy.Referral },
];

export function DrawerContent({ navigation }: DrawerContentComponentProps) {
  const { user, copy, language, isSignedIn, signOut } = useApp();
  const openProtected = useProtectedNavigate();
  const current = languages.find((item) => item.code === language);

  const open = (name: ScreenNames.Profile | ScreenNames.Help | ScreenNames.Language | ScreenNames.Referral) => {
    navigation.closeDrawer();
    if (isSignedInStack(name)) {
      openProtected({ name });
      return;
    }
    navigation.getParent<NativeStackNavigationProp<RootStackParamList>>()?.navigate(name);
  };

  return (
    <DrawerContentScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.brand}>{copy.brand}</Text>
      <Text style={styles.kicker}>{copy.account}</Text>

      <Pressable accessibilityRole={Role.Button} onPress={() => open(ScreenNames.Profile)} style={styles.profile}>
        <Image source={{ uri: user.avatar }} style={styles.avatar} />
        <View style={styles.profileCopy}>
          <Text style={styles.name} numberOfLines={1}>
            {user.name}
          </Text>
          <Text style={styles.phone} numberOfLines={1}>
            {user.phone}
          </Text>
        </View>
        <Ionicons name={ion(Icon.ChevronForward)} size={18} color={colors.muted} />
      </Pressable>

      <View style={styles.menu}>
        {items.map((item) => (
          <Pressable key={item.name} accessibilityRole={Role.Button} onPress={() => open(item.name)} style={styles.row}>
            <View style={styles.iconWrap}>
              <Ionicons name={ion(item.icon)} size={20} color={colors.forest} />
            </View>
            <View style={styles.rowCopy}>
              <Text style={styles.rowLabel}>{drawerLabel(copy, item.label)}</Text>
              {item.name === ScreenNames.Language ? <Text style={styles.rowHint}>{current?.native}</Text> : null}
            </View>
            <Ionicons name={ion(Icon.ChevronForward)} size={16} color={colors.muted} />
          </Pressable>
        ))}
      </View>

      <Pressable
        accessibilityRole={Role.Button}
        onPress={() => {
          navigation.closeDrawer();
          if (isSignedIn) signOut();
          else openAuth();
        }}
        style={styles.signOut}
      >
        <View style={styles.iconWrap}>
          <Ionicons name={ion(isSignedIn ? Icon.LogOutOutline : Icon.LogInOutline)} size={20} color={colors.forest} />
        </View>
        <Text style={styles.rowLabel}>{isSignedIn ? copy.signOut : copy.login}</Text>
      </Pressable>
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 18, paddingBottom: 28 },
  brand: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: colors.forest,
    marginTop: 8,
  },
  kicker: {
    marginTop: 2,
    marginBottom: 18,
    color: colors.muted,
    fontSize: 13,
    fontWeight: '600',
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 12,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.sage,
  },
  profileCopy: { flex: 1 },
  name: { fontSize: 16, fontWeight: '700', color: colors.ink },
  phone: { marginTop: 2, color: colors.muted, fontSize: 13, fontWeight: '500' },
  menu: { marginTop: 18, gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: colors.sage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowCopy: { flex: 1 },
  rowLabel: { fontSize: 16, fontWeight: '700', color: colors.ink },
  rowHint: { marginTop: 2, color: colors.muted, fontSize: 12, fontWeight: '600' },
  signOut: {
    marginTop: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
});
