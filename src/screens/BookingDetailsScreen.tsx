import { useNavigation, useRoute, type CompositeNavigationProp, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { guestsText, nightsText, TopBar } from '../components/ui';
import { AlertKind, BookingStatus, Message } from '../constants/enums';
import { useApp } from '../context/AppContext';
import { ScreenNames } from '../navigation/routes';
import type { RootStackParamList, SignedInStackParamList } from '../navigation/types';
import { colors } from '../theme';
import { formatLong, todayISO } from '../utils/dates';
import { money, placeLabel, quoteStay, stayQuote } from '../utils/format';

type BookingNavigation = CompositeNavigationProp<
  NativeStackNavigationProp<SignedInStackParamList, ScreenNames.BookingDetails>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function BookingDetailsScreen() {
  const navigation = useNavigation<BookingNavigation>();
  const route = useRoute<RouteProp<SignedInStackParamList, ScreenNames.BookingDetails>>();
  const insets = useSafeAreaInsets();
  const { copy, bookings, cancelBooking, user, lookupHotel } = useApp();
  const booking = bookings.find((item) => item.id === route.params.bookingId);
  const hotel = booking ? (booking.hotel ?? lookupHotel(booking.hotelId)) : undefined;

  if (!booking || !hotel) {
    return (
      <View style={styles.screen}>
        <TopBar title={copy.bookings} onBack={() => navigation.goBack()} />
        <Text style={styles.missing}>{Message.MissingBooking}</Text>
      </View>
    );
  }

  const quote = hotel.stayTotal != null ? quoteStay(hotel, booking.checkIn, booking.checkOut) : stayQuote(hotel.pricePerNight, booking.checkIn, booking.checkOut);
  const upcoming = booking.status === BookingStatus.Upcoming && booking.checkOut >= todayISO();
  const statusLabel = booking.status === BookingStatus.Cancelled ? copy.cancelled : upcoming ? copy.confirmed : copy.completed;

  const cancel = () => {
    Alert.alert(copy.cancelTitle, copy.cancelBody, [
      { text: copy.keepStay, style: AlertKind.Cancel },
      {
        text: copy.cancelStay,
        style: AlertKind.Destructive,
        onPress: () => cancelBooking(booking.id),
      },
    ]);
  };

  return (
    <View style={styles.screen}>
      <TopBar title={statusLabel} subtitle={booking.confirmation} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        <Image source={{ uri: hotel.images[0] }} style={styles.hero} />
        <Text style={styles.name}>{hotel.name}</Text>
        <Text style={styles.place}>{placeLabel(hotel)}</Text>
        <Pressable onPress={() => navigation.navigate(ScreenNames.HotelDetails, { hotelId: hotel.id })}>
          <Text style={styles.link}>{copy.viewStay}</Text>
        </Pressable>

        <View style={styles.card}>
          <Row label={copy.confirmation} value={booking.confirmation} />
          <Row label={copy.status} value={statusLabel} />
          <Row label={copy.checkIn} value={formatLong(booking.checkIn)} />
          <Row label={copy.checkOut} value={formatLong(booking.checkOut)} />
          <Row label={copy.guestsTitle} value={`${guestsText(booking.guests, copy.guestLabel, copy.guestsLabel)} · ${nightsText(quote.nights, copy.night, copy.nights)}`} />
          <Row label={copy.room} value={hotel.room} />
        </View>

        <Text style={styles.section}>{copy.guestOnTrip}</Text>
        <View style={styles.card}>
          <Row label={copy.name} value={booking.guestName} />
          <Row label={copy.phone} value={user.phone} />
          <Row label={copy.email} value={user.email} />
          <Row label={copy.bookedOn} value={formatLong(booking.bookedOn)} />
        </View>

        <Text style={styles.section}>{copy.total}</Text>
        <View style={styles.card}>
          <Row label={copy.subtotal} value={money(quote.subtotal)} />
          <Row label={copy.taxes} value={money(quote.taxes)} />
          <Row label={copy.total} value={money(quote.total)} />
        </View>
        <Text style={styles.policy}>{copy.policy}</Text>
        <Text style={styles.address}>{hotel.address}</Text>

        {upcoming ? (
          <Pressable onPress={cancel} style={styles.cancel}>
            <Text style={styles.cancelLabel}>{copy.cancelStay}</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 20 },
  hero: { width: '100%', height: 210, borderRadius: 24, backgroundColor: '#E7E0D4' },
  name: { marginTop: 16, fontSize: 28, fontWeight: '700', letterSpacing: -0.5, color: colors.ink },
  place: { marginTop: 4, color: colors.muted, fontWeight: '600' },
  link: { marginTop: 8, color: colors.forest, fontWeight: '800' },
  section: { marginTop: 18, marginBottom: 8, fontSize: 18, fontWeight: '700', color: colors.ink },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 10 },
  rowLabel: { color: colors.muted, fontWeight: '600' },
  rowValue: { flex: 1, textAlign: 'right', color: colors.ink, fontWeight: '700' },
  policy: { marginTop: 14, color: colors.muted, lineHeight: 20 },
  address: { marginTop: 8, color: colors.ink, fontWeight: '600', lineHeight: 20 },
  cancel: {
    marginTop: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.danger,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelLabel: { color: colors.danger, fontWeight: '800' },
  missing: { paddingHorizontal: 20, color: colors.ink },
});
