import { Ionicons } from '@expo/vector-icons';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HotelCard } from '../components/HotelCard';
import { guestsText, ion } from '../components/ui';
import { A11y, Category, Icon, LocationError, Role } from '../constants/enums';
import { useApp } from '../context/AppContext';
import { useProtectedNavigate } from '../navigation/protect';
import { ScreenNames } from '../navigation/routes';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts } from '../theme';
import { CATEGORIES, type CategoryFilter } from '../types';
import { formatShort, greetingKey } from '../utils/dates';

const CATEGORY_ICONS: Record<CategoryFilter, Icon> = {
  [Category.All]: Icon.GridOutline,
  [Category.Beach]: Icon.SunnyOutline,
  [Category.City]: Icon.BusinessOutline,
  [Category.Mountain]: Icon.SnowOutline,
  [Category.Luxury]: Icon.DiamondOutline,
  [Category.Heritage]: Icon.LibraryOutline,
  [Category.Resort]: Icon.LeafOutline,
};

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { copy, user, search, locating, locationError, detectLocation, detectedCity, homeStays, nearbyStays, homeLoading, homeError, loadHome } =
    useApp();
  const openProtected = useProtectedNavigate();
  const [category, setCategory] = useState<CategoryFilter>(Category.All);
  const cardWidth = (width - 40 - 12) / 2;
  const stays = homeStays;
  const nearby = nearbyStays;

  useEffect(() => {
    void loadHome(category);
  }, [category, loadHome]);

  const openSearch = () => navigation.navigate(ScreenNames.Search);
  const searchNow = () => {
    if (!search.location.trim()) {
      navigation.navigate(ScreenNames.Search);
      return;
    }
    navigation.navigate(ScreenNames.Results);
  };

  return (
    <FlatList
      data={stays}
      keyExtractor={(item) => item.id}
      numColumns={2}
      columnWrapperStyle={styles.columns}
      contentContainerStyle={[styles.list, { paddingTop: insets.top + 12 }]}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        <View>
          <View style={styles.header}>
            <Pressable
              accessibilityRole={Role.Button}
              accessibilityLabel={A11y.OpenMenu}
              onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
              style={styles.menu}
            >
              <Ionicons name={ion(Icon.Menu)} size={22} color={colors.ink} />
            </Pressable>
            <Text style={styles.brand}>{copy.brand}</Text>
            <Pressable accessibilityRole={Role.Button} accessibilityLabel={A11y.Profile} onPress={() => openProtected({ name: ScreenNames.Profile })}>
              <Image source={{ uri: user.avatar }} style={styles.avatar} />
            </Pressable>
          </View>

          <Text style={styles.greeting}>
            {copy[greetingKey()]}, {user.name.split(' ')[0]}
          </Text>
          <Text style={styles.headline}>{copy.whereNext}</Text>

          <Pressable accessibilityRole={Role.Button} accessibilityLabel={copy.whereTo} onPress={openSearch} style={styles.searchCard}>
            <View style={styles.searchRow}>
              <View style={styles.pin}>
                <Ionicons name={ion(Icon.Location)} size={18} color={colors.forest} />
              </View>
              <View style={styles.searchCopy}>
                <Text style={styles.kicker}>{copy.whereTo}</Text>
                <Text style={styles.searchValue} numberOfLines={1}>
                  {search.location || copy.searchDestinations}
                </Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.dateRow}>
              <View style={styles.searchCopy}>
                <Text style={styles.kicker}>{copy.dates}</Text>
                <Text style={styles.searchValue}>
                  {formatShort(search.checkIn)} – {formatShort(search.checkOut)}
                </Text>
              </View>
              <View>
                <Text style={styles.kicker}>{copy.guestsTitle}</Text>
                <Text style={styles.searchValue}>{guestsText(search.guests, copy.guestLabel, copy.guestsLabel)}</Text>
              </View>
            </View>
          </Pressable>

          <Pressable accessibilityRole={Role.Button} onPress={searchNow} style={styles.searchButton}>
            <Ionicons name={ion(Icon.Search)} size={18} color={colors.white} />
            <Text style={styles.searchButtonLabel}>{copy.searchStays}</Text>
          </Pressable>

          <Pressable accessibilityRole={Role.Button} onPress={() => void detectLocation()} style={styles.locate}>
            <Ionicons name={ion(Icon.Navigate)} size={16} color={colors.forest} />
            <Text style={styles.locateLabel}>{locating ? copy.locating : copy.useMyLocation}</Text>
          </Pressable>
          {locationError ? (
            <Text style={styles.error}>{locationError === LocationError.Denied ? copy.locDenied : copy.locFailed}</Text>
          ) : null}

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {CATEGORIES.map((item) => {
              const active = item === category;
              return (
                <Pressable
                  key={item}
                  accessibilityRole={Role.Button}
                  onPress={() => setCategory(item)}
                  style={[styles.chip, active && styles.chipOn]}
                >
                  <Ionicons name={ion(CATEGORY_ICONS[item])} size={15} color={active ? colors.white : colors.forest} />
                  <Text style={[styles.chipLabel, active && styles.chipLabelOn]}>
                    {item === Category.All ? copy.all : copy[item]}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {detectedCity ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{copy.nearYou}</Text>
              <Text style={styles.sectionMeta}>{detectedCity}</Text>
              {homeLoading && nearby.length === 0 ? (
                <ActivityIndicator color={colors.forest} style={styles.loader} />
              ) : nearby.length === 0 ? (
                <Text style={styles.note}>{copy.noNearby}</Text>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.rail}
                  contentContainerStyle={styles.railContent}
                >
                  {nearby.map((hotel) => (
                    <HotelCard
                      key={hotel.id}
                      hotel={hotel}
                      width={230}
                      onPress={() => navigation.navigate(ScreenNames.HotelDetails, { hotelId: hotel.id })}
                    />
                  ))}
                </ScrollView>
              )}
            </View>
          ) : null}

          <View style={styles.sectionHead}>
            <View>
              <Text style={styles.sectionTitle}>{category === Category.All ? copy.handpicked : copy[category]}</Text>
              <Text style={styles.sectionMeta}>
                {homeLoading ? copy.loadingStays : `${stays.length} · ${copy.liveStays}`}
              </Text>
            </View>
            <Text style={styles.count}>{stays.length}</Text>
          </View>
          {homeError ? <Text style={styles.error}>{homeError}</Text> : null}
          {homeLoading && stays.length === 0 ? <ActivityIndicator color={colors.forest} style={styles.loader} /> : null}
          {!homeLoading && !homeError && stays.length === 0 ? <Text style={styles.note}>{copy.noResults}</Text> : null}
        </View>
      }
      renderItem={({ item }) => (
        <HotelCard hotel={item} width={cardWidth} onPress={() => navigation.navigate(ScreenNames.HotelDetails, { hotelId: item.id })} />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 20, paddingBottom: 130, gap: 12 },
  columns: { gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  menu: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: { fontFamily: fonts.display, fontSize: 26, color: colors.forest },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.sage },
  greeting: { marginTop: 22, color: colors.muted, fontSize: 14, fontWeight: '600' },
  headline: {
    marginTop: 4,
    fontSize: 34,
    lineHeight: 38,
    fontWeight: '700',
    letterSpacing: -0.8,
    color: colors.ink,
  },
  searchCard: {
    marginTop: 18,
    backgroundColor: colors.card,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
  },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pin: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: colors.sage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchCopy: { flex: 1 },
  kicker: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  searchValue: { marginTop: 2, color: colors.ink, fontSize: 16, fontWeight: '700' },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: 12 },
  dateRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  searchButton: {
    marginTop: 12,
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: colors.forest,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  searchButtonLabel: { color: colors.white, fontSize: 16, fontWeight: '700' },
  locate: { marginTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  locateLabel: { color: colors.forest, fontWeight: '700', fontSize: 14 },
  error: { marginTop: 8, color: colors.danger, textAlign: 'center', fontSize: 13, lineHeight: 18 },
  chips: { gap: 8, paddingVertical: 18 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
  },
  chipOn: { backgroundColor: colors.forest, borderColor: colors.forest },
  chipLabel: { fontSize: 13, fontWeight: '700', color: colors.ink },
  chipLabelOn: { color: colors.white },
  section: { marginBottom: 8 },
  sectionHead: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 4 },
  sectionTitle: { fontSize: 22, fontWeight: '700', color: colors.ink, letterSpacing: -0.4 },
  sectionMeta: { marginTop: 2, color: colors.muted, fontSize: 13, fontWeight: '600' },
  note: { marginTop: 8, marginBottom: 12, color: colors.muted, lineHeight: 20 },
  loader: { marginVertical: 18 },
  rail: { marginHorizontal: -20, marginTop: 12 },
  railContent: { paddingHorizontal: 20, gap: 12 },
  count: { color: colors.gold, fontWeight: '800', fontSize: 13 },
});
