import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { A11y, Icon, Role, Tone } from '../constants/enums';
import { colors, fonts, shadow } from '../theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export function ion(name: Icon): IconName {
  return name as IconName;
}

export function IconButton({
  icon,
  label,
  onPress,
  color = colors.ink,
}: {
  icon: Icon;
  label: string;
  onPress: () => void;
  color?: string;
}) {
  return (
    <Pressable
      accessibilityRole={Role.Button}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
    >
      <Ionicons name={ion(icon)} size={22} color={color} />
    </Pressable>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  icon,
  tone = Tone.Forest,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  icon?: Icon;
  tone?: Tone;
}) {
  return (
    <Pressable
      accessibilityRole={Role.Button}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primary,
        tone === Tone.Clay && { backgroundColor: colors.clay },
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {icon ? <Ionicons name={ion(icon)} size={18} color={colors.white} /> : null}
      <Text style={styles.primaryLabel}>{label}</Text>
    </Pressable>
  );
}

export function Stepper({
  value,
  onChange,
  min = 1,
  max = 8,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <View style={styles.stepper}>
      <Pressable
        accessibilityLabel={A11y.Decrease}
        disabled={value <= min}
        onPress={() => onChange(value - 1)}
        style={[styles.step, value <= min && styles.disabled]}
      >
        <Ionicons name={ion(Icon.Remove)} size={18} color={colors.ink} />
      </Pressable>
      <Text style={styles.stepValue}>{value}</Text>
      <Pressable
        accessibilityLabel={A11y.Increase}
        disabled={value >= max}
        onPress={() => onChange(value + 1)}
        style={[styles.step, value >= max && styles.disabled]}
      >
        <Ionicons name={ion(Icon.Add)} size={18} color={colors.ink} />
      </Pressable>
    </View>
  );
}

export function TopBar({
  title,
  subtitle,
  onBack,
  right,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
      {onBack ? <IconButton icon={Icon.ChevronBack} label={A11y.Back} onPress={onBack} /> : <View style={styles.iconSpacer} />}
      <View style={styles.topCopy}>
        <Text style={styles.topTitle} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.topSubtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right ?? <View style={styles.iconSpacer} />}
    </View>
  );
}

export function guestsText(count: number, guestLabel: string, guestsLabel: string): string {
  return count === 1 ? `1 ${guestLabel}` : `${count} ${guestsLabel}`;
}

export function nightsText(count: number, night: string, nights: string): string {
  return count === 1 ? `1 ${night}` : `${count} ${nights}`;
}

const styles = StyleSheet.create({
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSpacer: { width: 42, height: 42 },
  pressed: { opacity: 0.82 },
  disabled: { opacity: 0.4 },
  primary: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 18,
  },
  primaryLabel: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: 'hidden',
  },
  step: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: {
    minWidth: 28,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  topCopy: { flex: 1 },
  topTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.4,
  },
  topSubtitle: {
    marginTop: 2,
    color: colors.muted,
    fontSize: 13,
    fontWeight: '500',
  },
});

export const cardShadow = shadow.card;
export const brandFont = fonts.display;
