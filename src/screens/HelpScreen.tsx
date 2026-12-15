import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TopBar } from '../components/ui';
import { Contact, LinkScheme } from '../constants/enums';
import { useApp } from '../context/AppContext';
import { faqs } from '../i18n';
import { colors } from '../theme';

export function HelpScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { copy, language } = useApp();
  const [open, setOpen] = useState<number | null>(0);
  const items = faqs[language];

  return (
    <View style={styles.screen}>
      <TopBar title={copy.helpTitle} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        <Text style={styles.intro}>{copy.helpIntro}</Text>
        {items.map((item, index) => {
          const expanded = open === index;
          return (
            <Pressable key={item.q} onPress={() => setOpen(expanded ? null : index)} style={styles.card}>
              <Text style={styles.question}>{item.q}</Text>
              {expanded ? <Text style={styles.answer}>{item.a}</Text> : null}
            </Pressable>
          );
        })}
        <Text style={styles.section}>{copy.contact}</Text>
        <Pressable onPress={() => void Linking.openURL(`${LinkScheme.Mailto}${Contact.Email}`)} style={styles.contact}>
          <Text style={styles.contactLabel}>{copy.emailUs}</Text>
          <Text style={styles.contactValue}>{Contact.Email}</Text>
        </Pressable>
        <Pressable onPress={() => void Linking.openURL(`${LinkScheme.Tel}${Contact.Phone}`)} style={styles.contact}>
          <Text style={styles.contactLabel}>{copy.callUs}</Text>
          <Text style={styles.contactValue}>{Contact.PhoneLabel}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 20, gap: 10 },
  intro: { color: colors.muted, fontSize: 15, lineHeight: 22, marginBottom: 6 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
  },
  question: { fontWeight: '800', color: colors.ink, fontSize: 15 },
  answer: { marginTop: 8, color: colors.ink, lineHeight: 21 },
  section: { marginTop: 12, fontSize: 18, fontWeight: '700', color: colors.ink },
  contact: {
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
  },
  contactLabel: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  contactValue: { marginTop: 4, fontWeight: '700', color: colors.forest },
});
