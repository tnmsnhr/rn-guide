import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ion } from './ui';
import { A11y, Icon, WEEKDAY_MARKS } from '../constants/enums';
import { useApp } from '../context/AppContext';
import { colors } from '../theme';
import { formatMonth, parseISODate, startOfToday, toISODate } from '../utils/dates';

function monthCells(year: number, month: number): (string | null)[] {
  const firstWeekday = new Date(year, month, 1).getDay();
  const count = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = Array.from({ length: firstWeekday }, () => null);
  for (let day = 1; day <= count; day += 1) {
    cells.push(toISODate(new Date(year, month, day)));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function StayCalendar({
  checkIn,
  checkOut,
  onChange,
}: {
  checkIn: string;
  checkOut: string;
  onChange: (checkIn: string, checkOut: string) => void;
}) {
  const { copy } = useApp();
  const initial = parseISODate(checkIn);
  const [cursor, setCursor] = useState({ year: initial.getFullYear(), month: initial.getMonth() });
  const [draftIn, setDraftIn] = useState<string | null>(null);
  const today = toISODate(startOfToday());
  const cells = monthCells(cursor.year, cursor.month);
  const start = draftIn ?? checkIn;
  const end = draftIn ? null : checkOut;
  const todayDate = startOfToday();
  const atMinMonth = cursor.year === todayDate.getFullYear() && cursor.month === todayDate.getMonth();

  const shiftMonth = (delta: number) => {
    const next = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: next.getFullYear(), month: next.getMonth() });
  };

  const select = (iso: string) => {
    if (iso < today) return;
    if (!draftIn) {
      setDraftIn(iso);
      return;
    }
    if (iso <= draftIn) {
      setDraftIn(iso);
      return;
    }
    onChange(draftIn, iso);
    setDraftIn(null);
  };

  return (
    <View style={styles.card}>
      <View style={styles.monthRow}>
        <Pressable accessibilityLabel={A11y.PreviousMonth} disabled={atMinMonth} onPress={() => shiftMonth(-1)} style={styles.monthButton}>
          <Ionicons name={ion(Icon.ChevronBack)} size={18} color={atMinMonth ? colors.line : colors.ink} />
        </Pressable>
        <Text style={styles.month}>{formatMonth(cursor.year, cursor.month)}</Text>
        <Pressable accessibilityLabel={A11y.NextMonth} onPress={() => shiftMonth(1)} style={styles.monthButton}>
          <Ionicons name={ion(Icon.ChevronForward)} size={18} color={colors.ink} />
        </Pressable>
      </View>
      <Text style={styles.hint}>{draftIn ? copy.selectCheckout : copy.selectCheckIn}</Text>
      <View style={styles.weekdays}>
        {WEEKDAY_MARKS.map((day, index) => (
          <Text key={`${day}-${index}`} style={styles.weekday}>
            {day}
          </Text>
        ))}
      </View>
      <View style={styles.grid}>
        {cells.map((iso, index) => {
          if (!iso) return <View key={`empty-${index}`} style={styles.cell} />;
          const disabled = iso < today;
          const isStart = iso === start;
          const isEnd = end != null && iso === end;
          const inRange = end != null && iso > start && iso < end;
          return (
            <Pressable
              key={iso}
              disabled={disabled}
              onPress={() => select(iso)}
              style={[styles.cell, inRange && styles.inRange, isStart && styles.rangeStart, isEnd && styles.rangeEnd]}
            >
              <View style={[styles.day, (isStart || isEnd) && styles.endpoint]}>
                <Text style={[styles.dayText, disabled && styles.disabledText, (isStart || isEnd) && styles.endpointText]}>
                  {Number(iso.slice(-2))}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
  },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  monthButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  month: { fontSize: 16, fontWeight: '700', color: colors.ink },
  hint: { textAlign: 'center', color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8 },
  weekdays: { flexDirection: 'row' },
  weekday: { width: `${100 / 7}%`, textAlign: 'center', color: colors.muted, fontSize: 11, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, height: 44, alignItems: 'center', justifyContent: 'center' },
  inRange: { backgroundColor: colors.sage },
  rangeStart: { backgroundColor: colors.sage, borderTopLeftRadius: 22, borderBottomLeftRadius: 22 },
  rangeEnd: { backgroundColor: colors.sage, borderTopRightRadius: 22, borderBottomRightRadius: 22 },
  day: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  endpoint: { backgroundColor: colors.forest },
  dayText: { fontSize: 14, fontWeight: '600', color: colors.ink },
  endpointText: { color: colors.white, fontWeight: '700' },
  disabledText: { color: '#C8BEB2' },
});
