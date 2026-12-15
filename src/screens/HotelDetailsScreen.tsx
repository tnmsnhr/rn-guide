import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import {
  Image,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { guestsText, IconButton, ion, nightsText, PrimaryButton, Stepper } from '../components/ui';
import { A11y, Amenity, Icon, MapUrl, Message, Role } from '../constants/enums';
import { useApp } from '../context/AppContext';
import { openAuth, openRoute } from '../navigation/protect';
import { ScreenNames } from '../navigation/routes';
import type { RootStackParamList } from '../navigation/types';
import { colors, shadow } from '../theme';
import { formatLong, formatShort } from '../utils/dates';
import { money, placeLabel, quoteStay } from '../utils/format';
const AMENITY_ICONS: Record<string, Icon> = {
  [Amenity.Wifi]: Icon.WifiOutline,
  [Amenity.Pool]: Icon.WaterOutline,
  [Amenity.Spa]: Icon.SparklesOutline,
  [Amenity.Breakfast]: Icon.CafeOutline,
  [Amenity.Gym]: Icon.BarbellOutline,
  [Amenity.Parking]: Icon.CarOutline,
  [Amenity.AirConditioning]: Icon.SnowOutline,
  [Amenity.Restaurant]: Icon.RestaurantOutline,
  [Amenity.Bar]: Icon.WineOutline,
  [Amenity.OceanView]: Icon.EyeOutline,
  [Amenity.Fireplace]: Icon.FlameOutline,
  [Amenity.RoomService]: Icon.BedOutline,
  [Amenity.Cafe]: Icon.CafeOutline,
};

export function HotelDetailsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, ScreenNames.HotelDetails>>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { copy, search, isSaved, toggleSaved, addBooking, user, lookupHotel, enrichHotel, isSignedIn } = useApp();
  const hotel = lookupHotel(route.params.hotelId);

  useEffect(() => {
    void enrichHotel(route.params.hotelId);
  }, [enrichHotel, route.params.hotelId]);
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState(false);
  const [guests, setGuests] = useState(search.guests);

  if (!hotel) {
    return (
      <View style={[styles.missing, { paddingTop: insets.top + 20 }]}>
        <TopMissing onBack={() => navigation.goBack()} />
        <Text style={styles.missingText}>{Message.MissingStay}</Text>
      </View>
    );
  }

  const saved = isSaved(hotel.id);
  const quote = quoteStay(hotel, search.checkIn, search.checkOut);

  const openMaps = () => {
    const query = encodeURIComponent(hotel.address);
    const url = Platform.select({
      ios: `${MapUrl.Apple}${query}`,
      android: `${MapUrl.Geo}${query}`,
      default: `${MapUrl.Google}${query}`,
    });
    if (url) void Linking.openURL(url);
  };

  const confirm = () => {
    if (!isSignedIn) {
      setOpen(false);
      openAuth();
      return;
    }
    const nextQuote = quoteStay(hotel, search.checkIn, search.checkOut);
    const booking = addBooking({
      hotelId: hotel.id,
      checkIn: search.checkIn,
      checkOut: search.checkOut,
      guests,
      total: nextQuote.total,
      guestName: user.name,
      hotel,
    });
    setOpen(false);
    openRoute({ name: ScreenNames.BookingDetails, params: { bookingId: booking.id } });
  };

  return (
    <View style={styles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(event) => setPage(Math.round(event.nativeEvent.contentOffset.x / width))}
        >
          {hotel.images.map((uri) => (
            <Image key={uri} source={{ uri }} style={{ width, height: 390, backgroundColor: '#E7E0D4' }} />
          ))}
        </ScrollView>
        <View style={styles.dots}>
          {hotel.images.map((uri, index) => (
            <View key={uri} style={[styles.dot, index === page && styles.dotOn]} />
          ))}
        </View>

        <View style={styles.sheet}>
          <Text style={styles.category}>{copy[hotel.category]}</Text>
          <Text style={styles.name}>{hotel.name}</Text>
          <Text style={styles.place}>{placeLabel(hotel)}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name={ion(Icon.Star)} size={15} color={colors.star} />
            <Text style={styles.rating}>
              {hotel.rating ? hotel.rating.toFixed(1) : '—'}
              {hotel.reviewCount ? ` · ${hotel.reviewCount} ${copy.reviews.toLowerCase()}` : ''}
            </Text>
          </View>

          <View style={styles.dateCard}>
            <View style={styles.dateCopy}>
              <Text style={styles.kicker}>{copy.yourDates}</Text>
              <Text style={styles.dateValue}>
                {formatShort(search.checkIn)} – {formatShort(search.checkOut)}
              </Text>
              <Text style={styles.dateMeta}>
                {nightsText(quote.nights, copy.night, copy.nights)} · {guestsText(search.guests, copy.guestLabel, copy.guestsLabel)} · {hotel.room}
              </Text>
            </View>
            <Pressable onPress={() => navigation.navigate(ScreenNames.Search)}>
              <Text style={styles.change}>{copy.change}</Text>
            </Pressable>
          </View>

          <Text style={styles.section}>{copy.about}</Text>
          <Text style={styles.body}>{hotel.description}</Text>

          {hotel.amenities.length ? (
            <>
              <Text style={styles.section}>{copy.amenities}</Text>
              <View style={styles.amenities}>
                {hotel.amenities.map((amenity) => (
                  <View key={amenity} style={styles.amenity}>
                    <Ionicons name={ion(AMENITY_ICONS[amenity] ?? Icon.EllipseOutline)} size={16} color={colors.forest} />
                    <Text style={styles.amenityLabel}>{amenity}</Text>
                  </View>
                ))}
              </View>
            </>
          ) : null}

          {hotel.reviews.length ? (
            <>
              <Text style={styles.section}>{copy.reviews}</Text>
              {hotel.reviews.map((review) => (
                <View key={review.id} style={styles.review}>
                  <View style={styles.reviewHead}>
                    <Text style={styles.reviewName}>{review.name}</Text>
                    <Text style={styles.reviewDate}>{review.date}</Text>
                  </View>
                  <Text style={styles.body}>{review.text}</Text>
                </View>
              ))}
            </>
          ) : null}

          <Text style={styles.section}>{copy.theArea}</Text>
          <View style={styles.address}>
            <Ionicons name={ion(Icon.LocationOutline)} size={18} color={colors.forest} />
            <Text style={styles.addressText}>{hotel.address}</Text>
          </View>
          <Pressable onPress={openMaps}>
            <Text style={styles.change}>{copy.openMaps}</Text>
          </Pressable>
          {hotel.bookingUrl ? (
            <Pressable onPress={() => void Linking.openURL(hotel.bookingUrl!)} style={styles.liveRate}>
              <Text style={styles.change}>{copy.viewLiveRate}</Text>
            </Pressable>
          ) : null}
          {hotel.checkedAt ? <Text style={styles.checkedAt}>{copy.ratesChecked}</Text> : null}
        </View>
      </ScrollView>

      <View style={[styles.floatBack, { top: insets.top + 8 }]}>
        <IconButton icon={Icon.ChevronBack} label={A11y.Back} onPress={() => navigation.goBack()} />
      </View>
      <View style={[styles.floatHeart, { top: insets.top + 8 }]}>
        <IconButton
          icon={saved ? Icon.Heart : Icon.HeartOutline}
          label={A11y.Save}
          color={saved ? colors.clay : colors.ink}
          onPress={() => toggleSaved(hotel.id)}
        />
      </View>

      <View style={[styles.footer, shadow.float, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <View>
          <Text style={styles.footerPrice}>{money(quote.total)}</Text>
          <Text style={styles.footerMeta}>{hotel.taxesIncluded === false ? copy.taxesMayApply : copy.includesTaxes}</Text>
        </View>
        <Pressable accessibilityRole={Role.Button} accessibilityLabel={copy.reserve} onPress={() => setOpen(true)} style={styles.reserve}>
          <Text style={styles.reserveLabel}>{copy.reserve}</Text>
        </Pressable>
      </View>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />
        <View style={[styles.modal, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <Text style={styles.modalTitle}>{hotel.name}</Text>
          <Text style={styles.dateMeta}>
            {formatLong(search.checkIn)} – {formatLong(search.checkOut)}
          </Text>
          <View style={styles.modalGuest}>
            <Text style={styles.section}>{copy.guestsTitle}</Text>
            <Stepper value={guests} onChange={setGuests} />
          </View>
          <PriceLine label={copy.subtotal} value={money(quote.subtotal)} />
          <PriceLine label={copy.taxes} value={money(quote.taxes)} />
          <PriceLine label={copy.total} value={money(quote.total)} strong />
          <Text style={styles.policy}>{copy.policy}</Text>
          <PrimaryButton label={copy.confirm} onPress={confirm} />
        </View>
        </View>
      </Modal>
    </View>
  );
}

function PriceLine({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.priceLine}>
      <Text style={[styles.priceLabel, strong && styles.priceStrong]}>{label}</Text>
      <Text style={[styles.priceLabel, strong && styles.priceStrong]}>{value}</Text>
    </View>
  );
}

function TopMissing({ onBack }: { onBack: () => void }) {
  return <IconButton icon={Icon.ChevronBack} label={A11y.Back} onPress={onBack} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  sheet: {
    marginTop: -28,
    backgroundColor: colors.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 22,
  },
  dots: { position: 'absolute', top: 356, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,252,248,0.55)' },
  dotOn: { backgroundColor: colors.white, width: 16 },
  category: { color: colors.gold, fontWeight: '800', fontSize: 12, letterSpacing: 0.6, textTransform: 'uppercase' },
  name: { marginTop: 6, fontSize: 32, lineHeight: 36, fontWeight: '700', letterSpacing: -0.7, color: colors.ink },
  place: { marginTop: 6, color: colors.muted, fontSize: 15, fontWeight: '600' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  rating: { fontWeight: '700', color: colors.ink },
  dateCard: {
    marginTop: 18,
    padding: 14,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  dateCopy: { flex: 1 },
  kicker: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  dateValue: { marginTop: 4, fontWeight: '700', color: colors.ink, fontSize: 15 },
  dateMeta: { marginTop: 4, color: colors.muted, fontSize: 13, fontWeight: '500' },
  change: { color: colors.forest, fontWeight: '800' },
  section: { marginTop: 22, marginBottom: 8, fontSize: 18, fontWeight: '700', color: colors.ink },
  body: { color: colors.ink, fontSize: 15, lineHeight: 23 },
  amenities: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  amenity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.card,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  amenityLabel: { fontWeight: '600', color: colors.ink, fontSize: 13 },
  review: {
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    marginBottom: 10,
  },
  reviewHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  reviewName: { fontWeight: '700', color: colors.ink },
  reviewDate: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  address: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  addressText: { flex: 1, color: colors.ink, lineHeight: 22, fontWeight: '500' },
  floatBack: { position: 'absolute', left: 16 },
  floatHeart: { position: 'absolute', right: 16 },
  footer: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 12,
    backgroundColor: colors.card,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  footerPrice: { fontSize: 20, fontWeight: '800', color: colors.ink },
  footerMeta: { color: colors.muted, fontSize: 12, fontWeight: '600', marginTop: 2 },
  reserve: {
    backgroundColor: colors.clay,
    borderRadius: 16,
    paddingHorizontal: 22,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reserveLabel: { color: colors.white, fontWeight: '800', fontSize: 16 },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: colors.overlay },
  modal: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    gap: 8,
  },
  modalTitle: { fontSize: 24, fontWeight: '700', color: colors.ink },
  modalGuest: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  priceLine: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  priceLabel: { color: colors.muted, fontWeight: '600' },
  priceStrong: { color: colors.ink, fontWeight: '800', fontSize: 16 },
  policy: { color: colors.muted, lineHeight: 20, marginVertical: 8 },
  missing: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 20 },
  missingText: { marginTop: 16, color: colors.ink, fontSize: 16 },
  liveRate: { marginTop: 10 },
  checkedAt: { marginTop: 8, color: colors.muted, fontSize: 12, fontWeight: '600' },
});
