import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { guestsText, ion, nightsText, TopBar } from '../components/ui';
import { A11y, Icon, SortBy } from '../constants/enums';
import { useApp } from '../context/AppContext';
import { ScreenNames } from '../navigation/routes';
import type { RootStackParamList } from '../navigation/types';
import { colors } from '../theme';
import type { Hotel } from '../types';
import { formatShort } from '../utils/dates';
import { money, placeLabel, quoteStay } from '../utils/format';

export function ResultsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { copy, search, results: liveResults, resultsLoading, resultsError, searchStaysNow } = useApp();
  const [sort, setSort] = useState<SortBy>(SortBy.Rating);

  useEffect(() => {
    void searchStaysNow();
  }, [searchStaysNow]);

  const results = useMemo(() => {
    return [...liveResults].sort((a, b) => (sort === SortBy.Price ? a.pricePerNight - b.pricePerNight : b.rating - a.rating));
  }, [liveResults, sort]);

  return (
    <View style={styles.screen}>
      <TopBar
        title={search.location || copy.results}
        subtitle={`${formatShort(search.checkIn)} – ${formatShort(search.checkOut)} · ${guestsText(search.guests, copy.guestLabel, copy.guestsLabel)}`}
        onBack={() => navigation.goBack()}
      />
      <View style={styles.sortRow}>
        <SortChip label={copy.sortRating} active={sort === SortBy.Rating} onPress={() => setSort(SortBy.Rating)} />
        <SortChip label={copy.sortPrice} active={sort === SortBy.Price} onPress={() => setSort(SortBy.Price)} />
        <Text style={styles.count}>{results.length}</Text>
      </View>
      {resultsLoading ? <ActivityIndicator color={colors.forest} style={styles.loader} /> : null}
      <FlatList
        data={resultsLoading ? [] : results}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          resultsLoading ? undefined : (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>{resultsError ? copy.searchFailed : copy.noResults}</Text>
              <Text style={styles.emptyBody}>{resultsError || copy.noResultsHint}</Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <ResultRow hotel={item} onPress={() => navigation.navigate(ScreenNames.HotelDetails, { hotelId: item.id })} />
        )}
      />
    </View>
  );
}

function SortChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipOn]}>
      <Text style={[styles.chipLabel, active && styles.chipLabelOn]}>{label}</Text>
    </Pressable>
  );
}

function ResultRow({ hotel, onPress }: { hotel: Hotel; onPress: () => void }) {
  const { copy, search, isSaved, toggleSaved } = useApp();
  const quote = quoteStay(hotel, search.checkIn, search.checkOut);
  const saved = isSaved(hotel.id);

  return (
    <Pressable onPress={onPress} style={styles.row}>
      <Image source={{ uri: hotel.images[0] }} style={styles.image} />
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.name} numberOfLines={2}>
            {hotel.name}
          </Text>
          <Pressable accessibilityLabel={A11y.Save} onPress={() => toggleSaved(hotel.id)} hitSlop={8}>
            <Ionicons name={ion(saved ? Icon.Heart : Icon.HeartOutline)} size={20} color={saved ? colors.clay : colors.ink} />
          </Pressable>
        </View>
        <Text style={styles.meta}>
          {placeLabel(hotel)} · {copy[hotel.category]}
        </Text>
        <View style={styles.rating}>
          <Ionicons name={ion(Icon.Star)} size={13} color={colors.star} />
          <Text style={styles.ratingText}>
            {hotel.rating ? hotel.rating.toFixed(1) : '—'}
            {hotel.reviewCount ? ` (${hotel.reviewCount})` : ''}
          </Text>
        </View>
        <Text style={styles.price}>
          {money(quote.total)}
          <Text style={styles.priceMeta}> · {nightsText(quote.nights, copy.night, copy.nights)}</Text>
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  sortRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingBottom: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
  },
  chipOn: { backgroundColor: colors.forest, borderColor: colors.forest },
  chipLabel: { fontWeight: '700', color: colors.ink, fontSize: 13 },
  chipLabelOn: { color: colors.white },
  count: { marginLeft: 'auto', color: colors.muted, fontWeight: '700' },
  list: { paddingHorizontal: 20, paddingBottom: 32, gap: 12 },
  row: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 10,
  },
  image: { width: 104, height: 124, borderRadius: 16, backgroundColor: '#E7E0D4' },
  body: { flex: 1, paddingVertical: 4 },
  titleRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  name: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.ink },
  meta: { marginTop: 4, color: colors.muted, fontSize: 12, fontWeight: '600' },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  ratingText: { fontSize: 12, fontWeight: '700', color: colors.ink },
  price: { marginTop: 10, fontSize: 16, fontWeight: '800', color: colors.clay },
  priceMeta: { fontSize: 12, fontWeight: '600', color: colors.muted },
  loader: { marginVertical: 24 },
  empty: { paddingTop: 48, gap: 8 },
  emptyTitle: { fontSize: 22, fontWeight: '700', color: colors.ink },
  emptyBody: { color: colors.muted, lineHeight: 22, fontSize: 15 },
});
