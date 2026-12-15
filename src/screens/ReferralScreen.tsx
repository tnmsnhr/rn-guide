import * as Clipboard from 'expo-clipboard';
import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PrimaryButton, TopBar } from '../components/ui';
import { Tone } from '../constants/enums';
import { useApp } from '../context/AppContext';
import { colors } from '../theme';

export function ReferralScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { copy, user } = useApp();
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    await Clipboard.setStringAsync(user.referralCode);
    setCopied(true);
  };

  const share = () => {
    void Share.share({
      message: `${copy.referralBody} ${user.referralCode}`,
    });
  };

  return (
    <View style={styles.screen}>
      <TopBar title={copy.referralTitle} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        <Text style={styles.body}>{copy.referralBody}</Text>
        <View style={styles.codeCard}>
          <Text style={styles.kicker}>{copy.yourCode}</Text>
          <Text style={styles.code}>{user.referralCode}</Text>
        </View>
        <View style={styles.actions}>
          <View style={styles.action}>
            <PrimaryButton label={copied ? copy.copied : copy.copyCode} onPress={() => void copyCode()} />
          </View>
        </View>
        <PrimaryButton label={copy.shareCode} tone={Tone.Clay} onPress={share} />
        <View style={styles.stats}>
          <Stat label={copy.earned} value="$50" />
          <Stat label={copy.friendsJoined} value="2" />
        </View>
        <Step title={copy.step1Title} body={copy.step1} />
        <Step title={copy.step2Title} body={copy.step2} />
        <Step title={copy.step3Title} body={copy.step3} />
      </ScrollView>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Step({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.step}>
      <Text style={styles.stepTitle}>{title}</Text>
      <Text style={styles.stepBody}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 20, gap: 12 },
  body: { color: colors.ink, fontSize: 16, lineHeight: 24 },
  codeCard: {
    backgroundColor: colors.forest,
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
  },
  kicker: { color: '#D5E6DF', fontWeight: '700' },
  code: { marginTop: 6, color: colors.white, fontSize: 36, fontWeight: '800', letterSpacing: 1 },
  actions: { flexDirection: 'row' },
  action: { flex: 1 },
  stats: { flexDirection: 'row', gap: 10 },
  stat: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
  },
  statValue: { fontSize: 24, fontWeight: '800', color: colors.clay },
  statLabel: { marginTop: 4, color: colors.muted, fontWeight: '700' },
  step: {
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
  },
  stepTitle: { fontWeight: '800', color: colors.ink, fontSize: 16 },
  stepBody: { marginTop: 4, color: colors.muted, lineHeight: 20 },
});
