import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ion, TopBar } from '../components/ui';
import { Icon } from '../constants/enums';
import { useApp } from '../context/AppContext';
import { languages, type LanguageCode } from '../i18n';
import { colors } from '../theme';

export function LanguageScreen() {
  const navigation = useNavigation();
  const { copy, language, setLanguage } = useApp();

  const choose = (code: LanguageCode) => setLanguage(code);

  return (
    <View style={styles.screen}>
      <TopBar title={copy.languageTitle} onBack={() => navigation.goBack()} />
      <Text style={styles.hint}>{copy.languageHint}</Text>
      <View style={styles.list}>
        {languages.map((item) => {
          const active = item.code === language;
          return (
            <Pressable key={item.code} onPress={() => choose(item.code)} style={[styles.row, active && styles.rowOn]}>
              <View>
                <Text style={styles.native}>{item.native}</Text>
                <Text style={styles.english}>{item.label}</Text>
              </View>
              {active ? <Ionicons name={ion(Icon.CheckmarkCircle)} size={22} color={colors.forest} /> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  hint: { paddingHorizontal: 20, color: colors.muted, lineHeight: 20, marginBottom: 12 },
  list: { paddingHorizontal: 20, gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
  },
  rowOn: { borderColor: colors.forest, backgroundColor: colors.sage },
  native: { fontSize: 17, fontWeight: '800', color: colors.ink },
  english: { marginTop: 2, color: colors.muted, fontWeight: '600' },
});
