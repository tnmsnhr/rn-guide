import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton, PrimaryButton } from '../components/ui';
import { A11y, AutoComplete, Capitalize, ContentType, DemoAccount, Icon, KeyboardBehavior, KeyboardTap, Os, ReturnKey, Role } from '../constants/enums';
import { useApp } from '../context/AppContext';
import { ScreenNames } from '../navigation/routes';
import type { AuthStackParamList } from '../navigation/types';
import { colors, fonts } from '../theme';

export function LoginScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const insets = useSafeAreaInsets();
  const { signIn, copy, setPendingRoute } = useApp();
  const [username, setUsername] = useState<string>(DemoAccount.Username);
  const [password, setPassword] = useState<string>(DemoAccount.Password);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(true);

  const submit = () => {
    const ok = signIn(username, password);
    if (!ok) {
      setError(copy.loginError);
      return;
    }
    setError(null);
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === Os.Ios ? KeyboardBehavior.Padding : undefined}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 36, paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps={KeyboardTap.Handled}
      >
        <View style={[styles.back, { top: insets.top + 8 }]}>
          <IconButton
            icon={Icon.ChevronDown}
            label={A11y.Close}
            onPress={() => {
              setPendingRoute(null);
              navigation.getParent()?.goBack();
            }}
          />
        </View>
        <Text style={styles.brand}>{copy.brand}</Text>
        <Text style={styles.title}>{copy.loginTitle}</Text>
        <Text style={styles.hint}>{copy.loginHint}</Text>

        <View style={styles.card}>
          <Text style={styles.label}>{copy.username}</Text>
          <TextInput
            value={username}
            onChangeText={(value) => {
              setUsername(value);
              setError(null);
            }}
            autoCapitalize={Capitalize.None}
            autoCorrect={false}
            autoComplete={AutoComplete.Username}
            textContentType={ContentType.Username}
            returnKeyType={ReturnKey.Next}
            placeholder={copy.username}
            placeholderTextColor={colors.muted}
            style={styles.input}
          />

          <Text style={[styles.label, styles.passwordLabel]}>{copy.password}</Text>
          <View style={styles.passwordRow}>
            <TextInput
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                setError(null);
              }}
              autoCapitalize={Capitalize.None}
              autoCorrect={false}
              autoComplete={AutoComplete.Password}
              textContentType={ContentType.Password}
              secureTextEntry={!showPassword}
              returnKeyType={ReturnKey.Go}
              onSubmitEditing={submit}
              placeholder={copy.password}
              placeholderTextColor={colors.muted}
              style={[styles.input, styles.passwordInput]}
            />
            <Pressable
              accessibilityRole={Role.Button}
              accessibilityLabel={showPassword ? copy.hidePassword : copy.showPassword}
              onPress={() => setShowPassword((current) => !current)}
              style={styles.toggle}
            >
              <Text style={styles.toggleLabel}>{showPassword ? copy.hidePassword : copy.showPassword}</Text>
            </Pressable>
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}
          <View style={styles.button}>
            <PrimaryButton label={copy.login} onPress={submit} />
          </View>
          <Pressable accessibilityRole={Role.Button} onPress={() => navigation.navigate(ScreenNames.Signup)} style={styles.link}>
            <Text style={styles.linkLabel}>{copy.createAccount}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 20, flexGrow: 1, justifyContent: 'center' },
  back: { position: 'absolute', top: 0, left: 20 },
  brand: {
    fontFamily: fonts.display,
    fontSize: 32,
    color: colors.forest,
  },
  title: {
    marginTop: 18,
    fontSize: 34,
    lineHeight: 38,
    fontWeight: '700',
    letterSpacing: -0.8,
    color: colors.ink,
  },
  hint: {
    marginTop: 8,
    marginBottom: 22,
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
  },
  label: { marginBottom: 6, color: colors.muted, fontSize: 12, fontWeight: '700' },
  passwordLabel: { marginTop: 12 },
  input: {
    backgroundColor: colors.bg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    minHeight: 50,
    fontSize: 16,
    color: colors.ink,
    fontWeight: '600',
  },
  passwordRow: { position: 'relative', justifyContent: 'center' },
  passwordInput: { paddingRight: 72 },
  toggle: {
    position: 'absolute',
    right: 12,
    height: 50,
    justifyContent: 'center',
  },
  toggleLabel: { color: colors.forest, fontWeight: '700', fontSize: 13 },
  error: { color: colors.danger, marginTop: 12, marginBottom: 4, lineHeight: 20 },
  button: { marginTop: 16 },
  link: { marginTop: 16, alignItems: 'center', minHeight: 44, justifyContent: 'center' },
  linkLabel: { color: colors.forest, fontWeight: '700', fontSize: 15 },
});
