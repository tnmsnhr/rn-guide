import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { getHotel } from '../data/hotels';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts } from '../theme';
import type { Booking } from '../types';
import { formatShort, todayISO } from '../utils/dates';
import { money } from '../utils/format';

type Tab = 'upcoming' | 'past';

export function BookingsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const { copy, bookings } = useApp();
  const [tab, setTab] = useState<Tab>('upcoming');
  const today = todayISO();

  const data = useMemo(() => {
    const upcoming = bookings
      .filter((booking) => booking.status === 'upcoming' && booking.checkOut >= today)
      .sort((a, b) => a.checkIn.localeCompare(b.checkIn));
    const past = bookings
      .filter((booking) => booking.status !== 'upcoming' || booking.checkOut < today)
      .sort((a, b) => b.checkOut.localeCompare(a.checkOut));
    return tab === 'upcoming' ? upcoming : past;
  }, [bookings, tab, today]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12 }]}>
      <Text style={styles.brand}>{copy.brand}</Text>
      <Text style={styles.title}>{copy.bookings}</Text>
      <View style={styles.segment}>
        <Segment label={copy.upcoming} active={tab === 'upcoming'} onPress={() => setTab('upcoming')} />
        <Segment label={copy.past} active={tab === 'past'} onPress={() => setTab('past')} />
      </View>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>{tab === 'upcoming' ? copy.noUpcoming : copy.noPast}</Text>
            <Pressable onPress={() => navigation.navigate('Search')} style={styles.browse}>
              <Text style={styles.browseLabel}>{copy.browse}</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <BookingCard booking={item} onPress={() => navigation.navigate('BookingDetails', { bookingId: item.id })} />
        )}
      />
    </View>
  );
}

function Segment({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.segmentItem, active && styles.segmentOn]}>
      <Text style={[styles.segmentLabel, active && styles.segmentLabelOn]}>{label}</Text>
    </Pressable>
  );
}

function BookingCard({ booking, onPress }: { booking: Booking; onPress: () => void }) {
  const { copy } = useApp();
  const hotel = getHotel(booking.hotelId);
  const today = todayISO();
  const label =
    booking.status === 'cancelled' ? copy.cancelled : booking.checkOut < today ? copy.completed : copy.confirmed;
  const tone = booking.status === 'cancelled' ? styles.cancelled : booking.checkOut < today ? styles.done : styles.confirmed;

  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.card}>
      <Image source={{ uri: hotel?.images[0] }} style={styles.image} />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {hotel?.name ?? 'Stay'}
        </Text>
        <Text style={styles.meta}>
          {hotel?.city} · {formatShort(booking.checkIn)} – {formatShort(booking.checkOut)}
        </Text>
        <Text style={styles.code}>{booking.confirmation}</Text>
        <View style={styles.footer}>
          <Text style={[styles.badge, tone]}>{label}</Text>
          <Text style={styles.total}>{money(booking.total)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 20 },
  brand: { fontFamily: fonts.display, fontSize: 16, color: colors.forest },
  title: { fontSize: 32, fontWeight: '700', letterSpacing: -0.7, color: colors.ink, marginTop: 4 },
  segment: {
    marginTop: 16,
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 4,
  },
  segmentItem: { flex: 1, minHeight: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  segmentOn: { backgroundColor: colors.forest },
  segmentLabel: { fontWeight: '700', color: colors.muted },
  segmentLabelOn: { color: colors.white },
  list: { paddingTop: 16, paddingBottom: 130, gap: 12 },
  card: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 10,
  },
  image: { width: 92, height: 104, borderRadius: 16, backgroundColor: '#E7E0D4' },
  body: { flex: 1, justifyContent: 'center' },
  name: { fontSize: 16, fontWeight: '800', color: colors.ink },
  meta: { marginTop: 4, color: colors.muted, fontSize: 12, fontWeight: '600' },
  code: { marginTop: 6, color: colors.forest, fontWeight: '800', fontSize: 12, letterSpacing: 0.4 },
  footer: { marginTop: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: { overflow: 'hidden', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, fontSize: 11, fontWeight: '800' },
  confirmed: { backgroundColor: colors.sage, color: colors.forest },
  done: { backgroundColor: '#EFEAE3', color: colors.muted },
  cancelled: { backgroundColor: colors.dangerSoft, color: colors.danger },
  total: { fontWeight: '800', color: colors.ink },
  empty: { paddingTop: 48, alignItems: 'flex-start', gap: 14 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: colors.ink },
  browse: { backgroundColor: colors.forest, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12 },
  browseLabel: { color: colors.white, fontWeight: '800' },
});
