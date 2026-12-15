import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PrimaryButton, TopBar } from '../components/ui';
import { Capitalize, KeyboardBehavior, KeyboardTap, KeyboardType, Os, ProfileField } from '../constants/enums';
import { useApp } from '../context/AppContext';
import { colors } from '../theme';
import { isISODate } from '../utils/dates';

export function ProfileScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { user, updateUser, copy } = useApp();
  const [form, setForm] = useState(user);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const set = (key: ProfileField, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setMessage(null);
    setError(null);
  };

  const save = () => {
    const name = form.name.trim();
    const phone = form.phone.trim();
    const email = form.email.trim();
    const valid = name.length > 1 && phone.length >= 6 && email.includes('@') && isISODate(form.dob.trim());
    if (!valid) {
      setError(copy.profileError);
      setMessage(null);
      return;
    }
    updateUser({
      name,
      phone,
      email,
      dob: form.dob.trim(),
      city: form.city.trim(),
      nationality: form.nationality.trim(),
    });
    setError(null);
    setMessage(copy.savedProfile);
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === Os.Ios ? KeyboardBehavior.Padding : undefined}>
      <TopBar title={copy.profileTitle} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]} keyboardShouldPersistTaps={KeyboardTap.Handled}>
        <Image source={{ uri: form.avatar }} style={styles.avatar} />
        <Text style={styles.member}>
          {copy.memberSince} {user.memberSince}
        </Text>
        <Field label={copy.name} value={form.name} onChangeText={(value) => set(ProfileField.Name, value)} />
        <Field label={copy.phone} value={form.phone} onChangeText={(value) => set(ProfileField.Phone, value)} keyboardType={KeyboardType.Phone} />
        <Field
          label={copy.email}
          value={form.email}
          onChangeText={(value) => set(ProfileField.Email, value)}
          keyboardType={KeyboardType.Email}
          autoCapitalize={Capitalize.None}
        />
        <Field label={copy.dob} value={form.dob} onChangeText={(value) => set(ProfileField.Dob, value)} placeholder={copy.dobHint} />
        <Field label={copy.homeCity} value={form.city} onChangeText={(value) => set(ProfileField.City, value)} />
        <Field label={copy.nationality} value={form.nationality} onChangeText={(value) => set(ProfileField.Nationality, value)} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {message ? <Text style={styles.saved}>{message}</Text> : null}
        <PrimaryButton label={copy.saveProfile} onPress={save} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  autoCapitalize,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardType;
  autoCapitalize?: Capitalize;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 20, alignItems: 'stretch' },
  avatar: { width: 96, height: 96, borderRadius: 48, alignSelf: 'center', backgroundColor: colors.sage },
  member: { textAlign: 'center', marginTop: 10, marginBottom: 16, color: colors.gold, fontWeight: '800' },
  field: { marginBottom: 12 },
  label: { marginBottom: 6, color: colors.muted, fontSize: 12, fontWeight: '700' },
  input: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    minHeight: 50,
    fontSize: 16,
    color: colors.ink,
    fontWeight: '600',
  },
  error: { color: colors.danger, marginBottom: 10, lineHeight: 20 },
  saved: { color: colors.forest, fontWeight: '700', marginBottom: 10 },
});
