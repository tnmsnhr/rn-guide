import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StayCalendar } from '../components/StayCalendar';
import { guestsText, ion, PrimaryButton, Stepper, TopBar } from '../components/ui';
import { A11y, Capitalize, Icon, KeyboardTap, LocationError, ReturnKey, Role } from '../constants/enums';
import { useApp } from '../context/AppContext';
import { POPULAR_CITIES } from '../data/hotels';
import { ScreenNames } from '../navigation/routes';
import type { RootStackParamList } from '../navigation/types';
import { colors } from '../theme';

export function SearchScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const { copy, search, setSearch, detectLocation, locating, locationError } = useApp();
  const ready = search.location.trim().length >= 2 && search.checkOut > search.checkIn;

  return (
    <View style={styles.screen}>
      <TopBar title={copy.whereNext} onBack={() => navigation.goBack()} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps={KeyboardTap.Handled} showsVerticalScrollIndicator={false}>
        <Text style={styles.label}>{copy.whereTo}</Text>
        <View style={styles.inputWrap}>
          <Ionicons name={ion(Icon.Search)} size={18} color={colors.muted} />
          <TextInput
            value={search.location}
            onChangeText={(location) => setSearch({ location })}
            placeholder={copy.searchDestinations}
            placeholderTextColor={colors.muted}
            style={styles.input}
            autoCapitalize={Capitalize.Words}
            autoCorrect={false}
            returnKeyType={ReturnKey.Search}
          />
          {search.location ? (
            <Pressable accessibilityLabel={A11y.Clear} onPress={() => setSearch({ location: '' })}>
              <Ionicons name={ion(Icon.CloseCircle)} size={18} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>
        <Pressable onPress={() => void detectLocation()} style={styles.locate}>
          <Ionicons name={ion(Icon.Navigate)} size={16} color={colors.forest} />
          <Text style={styles.locateLabel}>{locating ? copy.locating : copy.useMyLocation}</Text>
        </Pressable>
        {locationError ? (
          <Text style={styles.error}>{locationError === LocationError.Denied ? copy.locDenied : copy.locFailed}</Text>
        ) : null}

        <Text style={styles.label}>{copy.popular}</Text>
        <View style={styles.cities}>
          {POPULAR_CITIES.map((city) => {
            const active = search.location.toLowerCase() === city.toLowerCase();
            return (
              <Pressable
                key={city}
                accessibilityRole={Role.Button}
                onPress={() => setSearch({ location: city })}
                style={[styles.city, active && styles.cityOn]}
              >
                <Text style={[styles.cityLabel, active && styles.cityLabelOn]}>{city}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>{copy.dates}</Text>
        <StayCalendar
          checkIn={search.checkIn}
          checkOut={search.checkOut}
          onChange={(checkIn, checkOut) => setSearch({ checkIn, checkOut })}
        />

        <View style={styles.guestRow}>
          <View>
            <Text style={styles.labelInline}>{copy.guestsTitle}</Text>
            <Text style={styles.guestMeta}>{guestsText(search.guests, copy.guestLabel, copy.guestsLabel)}</Text>
          </View>
          <Stepper value={search.guests} max={6} onChange={(guests) => setSearch({ guests })} />
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <PrimaryButton
          label={copy.searchStays}
          icon={Icon.Search}
          disabled={!ready}
          onPress={() => navigation.navigate(ScreenNames.Results)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, paddingBottom: 24, gap: 8 },
  label: { marginTop: 8, marginBottom: 8, fontSize: 13, fontWeight: '700', color: colors.muted },
  labelInline: { fontSize: 16, fontWeight: '700', color: colors.ink },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    minHeight: 54,
  },
  input: { flex: 1, fontSize: 16, color: colors.ink, fontWeight: '600', paddingVertical: 12 },
  locate: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8 },
  locateLabel: { color: colors.forest, fontWeight: '700' },
  error: { color: colors.danger, fontSize: 13, lineHeight: 18 },
  cities: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  city: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
  },
  cityOn: { backgroundColor: colors.forest, borderColor: colors.forest },
  cityLabel: { fontWeight: '700', color: colors.ink, fontSize: 13 },
  cityLabelOn: { color: colors.white },
  guestRow: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
  },
  guestMeta: { marginTop: 2, color: colors.muted, fontWeight: '600' },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
});
