import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { ion } from './ui';
import { A11y, Icon, Message, Role } from '../constants/enums';
import { useApp } from '../context/AppContext';
import { colors, shadow } from '../theme';
import type { Hotel } from '../types';
import { money, placeLabel } from '../utils/format';

export function HotelCard({
  hotel,
  width,
  onPress,
}: {
  hotel: Hotel;
  width: number;
  onPress: () => void;
}) {
  const { copy, isSaved, toggleSaved } = useApp();
  const saved = isSaved(hotel.id);

  return (
    <Pressable accessibilityRole={Role.Button} onPress={onPress} style={[styles.card, shadow.card, { width }]}>
      <View>
        <Image source={{ uri: hotel.images[0] }} style={[styles.image, { width }]} />
        <View style={styles.category}>
          <Text style={styles.categoryText}>{copy[hotel.category]}</Text>
        </View>
        <Pressable
          accessibilityLabel={saved ? A11y.RemoveSaved : A11y.SaveStay}
          onPress={() => toggleSaved(hotel.id)}
          style={styles.heart}
        >
          <Ionicons name={ion(saved ? Icon.Heart : Icon.HeartOutline)} size={18} color={saved ? colors.clay : colors.ink} />
        </Pressable>
      </View>
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>
          {hotel.name}
        </Text>
        <Text style={styles.city} numberOfLines={1}>
          {placeLabel(hotel)}
        </Text>
        <View style={styles.meta}>
          <Ionicons name={ion(Icon.Star)} size={13} color={colors.star} />
          <Text style={styles.rating}>{hotel.rating ? hotel.rating.toFixed(1) : Message.NoRating}</Text>
          {hotel.reviewCount ? <Text style={styles.reviews}>({hotel.reviewCount})</Text> : null}
        </View>
        <Text style={styles.price}>
          {money(hotel.pricePerNight)}
          <Text style={styles.perNight}> / {copy.perNight}</Text>
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: 'hidden',
  },
  image: {
    height: 148,
    backgroundColor: '#E7E0D4',
  },
  category: {
    position: 'absolute',
    left: 10,
    top: 10,
    backgroundColor: 'rgba(255,252,248,0.92)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.forest,
  },
  heart: {
    position: 'absolute',
    right: 10,
    top: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,252,248,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: 12, gap: 3 },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.2,
    minHeight: 38,
  },
  city: { color: colors.muted, fontSize: 12, fontWeight: '500' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  rating: { fontSize: 12, fontWeight: '700', color: colors.ink },
  reviews: { fontSize: 12, color: colors.muted },
  price: { marginTop: 6, fontSize: 15, fontWeight: '700', color: colors.clay },
  perNight: { fontSize: 12, fontWeight: '500', color: colors.muted },
});
