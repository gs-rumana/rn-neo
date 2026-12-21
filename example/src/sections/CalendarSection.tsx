import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Badge,
  Calendar,
  type CalendarDate,
  type CalendarRange,
  Pressable,
  Text,
} from 'rn-neo';

/** A day counted from today, in the user's time zone. */
function fromToday(days: number): CalendarDate {
  const date = new Date();
  date.setDate(date.getDate() + days);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

const isWeekend = (date: CalendarDate) =>
  [0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay());

export default function CalendarSection() {
  const [delivery, setDelivery] = useState<CalendarDate | null>(null);
  const [stay, setStay] = useState<CalendarRange | null>({
    start: fromToday(3),
    end: fromToday(12),
  });

  return (
    <View style={styles.section}>
      <Text fontWeight="bold">Delivery day</Text>
      <Calendar
        accessibilityLabel="Delivery day"
        value={delivery}
        onChange={setDelivery}
        min={fromToday(0)}
        max={fromToday(60)}
        isDateDisabled={isWeekend}
      />
      <View style={styles.row}>
        <Badge>{delivery ?? 'No day yet'}</Badge>
        <Pressable
          paddingVertical="sm"
          backgroundColor="surface"
          disabled={!delivery}
          onPress={() => setDelivery(null)}
        >
          <Text color="onSurface">Clear</Text>
        </Pressable>
      </View>

      <Text fontWeight="bold">Your stay, in German, from Monday</Text>
      <Calendar
        range
        accessibilityLabel="Your stay"
        value={stay}
        onChange={setStay}
        weekStartsOn={1}
        locale="de"
        activeBackgroundColor="secondary"
      />
      <Text>
        {stay ? `${stay.start} to ${stay.end ?? '…'}` : 'No days yet'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
