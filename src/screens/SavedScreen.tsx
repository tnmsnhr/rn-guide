import { CommonActions, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FlatList, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HotelCard } from '../components/HotelCard';
import { useApp } from '../context/AppContext';
import { ScreenNames } from '../navigation/routes';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts } from '../theme';

export function SavedScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { copy, savedIds, lookupHotel, isSignedIn } = useApp();
  const stays = savedIds.map((id) => lookupHotel(id)).filter((hotel) => hotel != null);
  const cardWidth = (width - 40 - 12) / 2;

  if (!isSignedIn) return <View style={styles.locked} />;

  return (
    <FlatList
      data={stays}
      keyExtractor={(item) => item.id}
      numColumns={2}
      columnWrapperStyle={stays.length > 1 ? styles.columns : undefined}
      contentContainerStyle={[styles.list, { paddingTop: insets.top + 12 }]}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.brand}>{copy.brand}</Text>
          <Text style={styles.title}>{copy.savedStays}</Text>
        </View>
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyBody}>{copy.savedEmpty}</Text>
          <Pressable
            onPress={() => navigation.dispatch(CommonActions.navigate({ name: ScreenNames.Home }))}
            style={styles.button}
          >
            <Text style={styles.buttonLabel}>{copy.browse}</Text>
          </Pressable>
        </View>
      }
      renderItem={({ item }) => (
        <HotelCard hotel={item} width={cardWidth} onPress={() => navigation.navigate(ScreenNames.HotelDetails, { hotelId: item.id })} />
      )}
    />
  );
}

const styles = StyleSheet.create({
  locked: { flex: 1, backgroundColor: colors.bg },
  list: { paddingHorizontal: 20, paddingBottom: 130, gap: 12 },
  columns: { gap: 12 },
  header: { marginBottom: 8 },
  brand: { fontFamily: fonts.display, fontSize: 16, color: colors.forest },
  title: { marginTop: 4, fontSize: 32, fontWeight: '700', letterSpacing: -0.7, color: colors.ink },
  empty: { paddingTop: 28, gap: 14 },
  emptyBody: { color: colors.muted, fontSize: 16, lineHeight: 22 },
  button: {
    alignSelf: 'flex-start',
    backgroundColor: colors.forest,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  buttonLabel: { color: colors.white, fontWeight: '800' },
});
