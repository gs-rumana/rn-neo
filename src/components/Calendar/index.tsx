import {
  type ComponentRef,
  forwardRef,
  memo,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  AccessibilityInfo,
  Platform,
  Pressable as RNPressable,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import Box, { type BoxRef } from '../Box';
import Glyph from '../internal/Glyph';
import Pressable from '../Pressable';
import Text from '../Text';

import { pressOnSpace } from '../../core/a11y/pressOnSpace';
import { isRTL } from '../../core/a11y/isRTL';
import { useNeo } from '../../core/hooks/useNeo';
import { useBorderStyles } from '../../core/hooks/styles/useBorderStyles';
import { fill } from '../../core/styles/fill';

import { resolveColorFromBG, resolveColors } from '../../resolvers/colors';

import {
  addDays,
  addMonths,
  clampDate,
  daysInMonth,
  FIRST_DAY,
  getToday,
  LAST_DAY,
  startOfMonth,
  validDate,
  weekday,
} from './dates';
import { getNames } from './names';

import type {
  CalendarDate,
  CalendarProps,
  CalendarRange,
} from '../../typings/components';

const isWeb = Platform.OS === 'web';

// Days can be circles, but a frame this round would cut off its own corners.
const MAX_RADIUS = 24;

const WEEK = [0, 1, 2, 3, 4, 5, 6];
// No month takes more than six, and always drawing six keeps the height the same.
const WEEKS = [0, 1, 2, 3, 4, 5];

type KeyEvent = {
  key: string;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  currentTarget: unknown;
  preventDefault: () => void;
};

const Calendar = memo(
  forwardRef<BoxRef, CalendarProps>(
    (
      {
        range,
        value,
        onChange,

        defaultMonth,
        onMonthChange,
        min: minProp,
        max: maxProp,
        isDateDisabled,
        weekStartsOn = 0,
        locale,

        backgroundColor = 'surface',
        activeBackgroundColor = 'primary',

        border,
        borderColor,
        borderSize,
        radius,
        shadow,
        shadowColor,
        shadowSize,
        padding = 'md',
        style,

        ...props
      },
      ref
    ) => {
      const { theme } = useNeo();

      const borderEnabled = border ?? theme.border ?? false;
      const borderStyles = useBorderStyles({
        border: borderEnabled,
        borderColor,
        borderSize,
        radius,
      });

      const min = validDate(minProp) ?? FIRST_DAY;
      const max = validDate(maxProp) ?? LAST_DAY;
      const today = getToday();

      const picked = pickedDays(value);
      const pickedKey = `${picked.start}/${picked.end}`;

      const [shown, setShown] = useState(() => ({
        month: startOfMonth(validDate(defaultMonth) ?? picked.start ?? today),
        // The value this month was chosen for.
        pickedKey,
      }));

      // A value set from outside brings its own month into view. One picked
      // here is in view already.
      const outOfView =
        picked.start !== undefined &&
        shown.pickedKey !== pickedKey &&
        ![picked.start, picked.end].some(
          (date) => date && startOfMonth(date) === shown.month
        );
      const month = startOfMonth(
        clampDate(outOfView ? picked.start! : shown.month, min, max)
      );

      // Remembered, so the month stays when the value is cleared later.
      useEffect(() => {
        setShown((last) =>
          last.month === month && last.pickedKey === pickedKey
            ? last
            : { month, pickedKey }
        );
      }, [month, pickedKey]);

      const names = getNames(locale);
      const offset = (weekday(month) - weekStartsOn + 7) % 7;
      const length = daysInMonth(month);

      const isDisabled = (date: CalendarDate) =>
        date < min || date > max || !!isDateDisabled?.(date);

      const showMonth = (next: CalendarDate) => {
        if (next === month) return;

        setShown({ month: next, pickedKey });
        onMonthChange?.(next);
      };

      const move = (months: number) => {
        const next = startOfMonth(addMonths(month, months));
        showMonth(next);

        // Android and the web announce the title themselves, as a live region.
        if (Platform.OS === 'ios') {
          AccessibilityInfo.announceForAccessibility(names.month(next));
        }
      };

      const press = (date: CalendarDate) => {
        if (isDisabled(date)) return;

        if (!range) {
          onChange(date);
        } else if (!picked.start || picked.end) {
          onChange({ start: date, end: null });
        } else if (date < picked.start) {
          onChange({ start: date, end: picked.start });
        } else {
          onChange({ start: picked.start, end: date });
        }
      };

      // On the web the grid is one tab stop, and the arrow keys move inside it.
      const [focused, setFocused] = useState<CalendarDate>();
      const tabStopRef = useRef<ComponentRef<typeof RNPressable>>(null);

      useEffect(() => {
        if (focused) {
          tabStopRef.current?.focus();
        }
      }, [focused]);

      const days = Array.from(
        { length },
        (_, index) =>
          `${month.slice(0, 8)}${String(index + 1).padStart(2, '0')}`
      );
      const tabStop =
        [focused, picked.start, picked.end, today].find(
          (date) => date && days.includes(date) && date >= min && date <= max
        ) ??
        days.find((date) => !isDisabled(date)) ??
        days[0];

      const handleKeyDown = (event: KeyEvent) => {
        if (event.altKey || event.ctrlKey || event.metaKey || !tabStop) return;

        const rtl = isRTL(event.currentTarget);
        const column = (weekday(tabStop) - weekStartsOn + 7) % 7;

        const targets: Record<string, () => CalendarDate> = {
          ArrowLeft: () => addDays(tabStop, rtl ? 1 : -1),
          ArrowRight: () => addDays(tabStop, rtl ? -1 : 1),
          ArrowUp: () => addDays(tabStop, -7),
          ArrowDown: () => addDays(tabStop, 7),
          Home: () => addDays(tabStop, -column),
          End: () => addDays(tabStop, 6 - column),
          PageUp: () => addMonths(tabStop, -1),
          PageDown: () => addMonths(tabStop, 1),
        };
        const target = targets[event.key]?.();

        if (!target) return;

        event.preventDefault();

        const next = clampDate(target, min, max);
        showMonth(startOfMonth(next));
        setFocused(next);
      };

      const webDayProps = (date: CalendarDate): object | undefined =>
        isWeb
          ? {
              'role': 'gridcell',
              'tabIndex': date === tabStop ? 0 : -1,
              'aria-current': date === today ? 'date' : undefined,
              'onFocus': () => setFocused(date),
              ...pressOnSpace(() => press(date)),
            }
          : undefined;

      const color = resolveColorFromBG(backgroundColor, theme.colors);
      const activeColor = resolveColorFromBG(
        activeBackgroundColor,
        theme.colors
      );
      const activeBackground = resolveColors(
        activeBackgroundColor,
        theme.colors
      );

      const renderMove = (months: -1 | 1) => {
        const disabled =
          months < 0 ? month <= startOfMonth(min) : month >= startOfMonth(max);

        return (
          <Pressable
            accessibilityLabel={months < 0 ? 'Previous month' : 'Next month'}
            backgroundColor={backgroundColor}
            border={borderEnabled}
            borderColor={borderColor}
            borderSize={borderSize}
            radius={radius}
            shadow={shadow}
            shadowColor={shadowColor}
            shadowSize="sm"
            padding={0}
            disabled={disabled}
            hitSlop={4}
            onPress={() => move(months)}
            style={[styles.move, disabled && styles.disabled]}
          >
            <Glyph
              name={months < 0 ? 'chevron-start' : 'chevron-end'}
              color={resolveColors(color, theme.colors)}
            />
          </Pressable>
        );
      };

      const renderDay = (date: CalendarDate, index: number) => {
        const disabled = isDisabled(date);
        const isEnd = date === picked.start || date === picked.end;
        const selected =
          isEnd ||
          (!!picked.start &&
            !!picked.end &&
            date > picked.start &&
            date < picked.end);
        const isToday = date === today;
        const dayColor = selected ? activeColor : color;

        return (
          <RNPressable
            // By place rather than by date, so another month reuses the views.
            key={index}
            ref={date === tabStop ? tabStopRef : undefined}
            accessibilityRole="button"
            {...webDayProps(date)}
            accessibilityLabel={
              isToday && !isWeb ? `Today, ${names.day(date)}` : names.day(date)
            }
            aria-selected={selected}
            aria-disabled={disabled}
            disabled={disabled}
            onPress={() => press(date)}
            style={({ pressed }) => [
              styles.cell,
              isEnd && borderStyles,
              isEnd && { backgroundColor: activeBackground },
              pressed && styles.pressed,
            ]}
          >
            <Text
              color={dayColor}
              fontWeight={isEnd || isToday ? 'bold' : 'medium'}
              // The cell can't grow with the text.
              maxFontSizeMultiplier={2}
              style={disabled && styles.disabledDay}
            >
              {names.number(index + 1)}
            </Text>

            {isToday ? (
              <View
                style={[
                  styles.today,
                  { backgroundColor: resolveColors(dayColor, theme.colors) },
                ]}
              />
            ) : null}
          </RNPressable>
        );
      };

      return (
        <Box
          ref={ref}
          role="group"
          backgroundColor={backgroundColor}
          border={borderEnabled}
          borderColor={borderColor}
          borderSize={borderSize}
          radius={Math.min(Number(borderStyles.borderRadius ?? 0), MAX_RADIUS)}
          shadow={shadow ?? theme.shadow}
          shadowColor={shadowColor}
          shadowSize={shadowSize}
          padding={padding}
          style={[styles.calendar, style]}
          {...props}
        >
          <View style={styles.header}>
            {renderMove(-1)}
            <Text
              // React Native ignores aria-live on Text.
              accessibilityLiveRegion="polite"
              color={color}
              fontSize="lg"
              fontWeight="bold"
              style={styles.title}
            >
              {names.month(month)}
            </Text>
            {renderMove(1)}
          </View>

          <View
            {...(isWeb && {
              'role': 'grid',
              'aria-label': names.month(month),
              'aria-multiselectable': range,
              'onKeyDown': handleKeyDown,
            })}
          >
            {/* Every day says its weekday by name, so on phones this row is only for the eye. */}
            <View style={styles.week} aria-hidden={!isWeb} role={webRow}>
              {WEEK.map((index) => {
                const name = names.weekdays[(index + weekStartsOn) % 7]!;

                return (
                  <Text
                    key={index}
                    color={color}
                    fontSize="sm"
                    maxFontSizeMultiplier={1.4}
                    numberOfLines={1}
                    style={styles.weekday}
                    {...(isWeb && {
                      'role': 'columnheader',
                      'aria-label': name.long,
                    })}
                  >
                    {name.short}
                  </Text>
                );
              })}
            </View>

            {WEEKS.map((week) => {
              const first = week * 7 - offset;
              const empty = first >= length;

              return (
                <View
                  key={week}
                  style={styles.week}
                  role={empty ? undefined : webRow}
                  aria-hidden={empty}
                >
                  {empty ? null : (
                    <Band
                      picked={picked}
                      days={WEEK.map((index) => days[first + index])}
                      color={activeBackground}
                    />
                  )}

                  {WEEK.map((column) => {
                    const index = first + column;
                    const date = days[index];

                    return date ? (
                      renderDay(date, index)
                    ) : (
                      <View
                        key={index}
                        style={styles.cell}
                        role={empty ? undefined : webCell}
                      />
                    );
                  })}
                </View>
              );
            })}
          </View>
        </Box>
      );
    }
  )
);

Calendar.displayName = 'Calendar';

export default Calendar;

// Native has no table navigation, and would read these as meaning nothing.
const webRow = isWeb ? 'row' : undefined;
const webCell = isWeb ? 'cell' : undefined;

type Picked = { start?: CalendarDate; end?: CalendarDate };

function pickedDays(
  value: CalendarDate | CalendarRange | null | undefined
): Picked {
  if (!value || typeof value === 'string') {
    return { start: validDate(value) };
  }

  const start = validDate(value.start);
  const end = validDate(value.end);

  return start && end && end < start
    ? { start: end, end: start }
    : { start, end: start && end };
}

type BandProps = {
  picked: Picked;
  days: (CalendarDate | undefined)[];
  color: ViewStyle['backgroundColor'];
};

/**
 * The strip that joins the two ends of a range, for one week. It is one view,
 * as a piece per day would leave hairlines between them, and it runs from the
 * middle of the first day to the middle of the last, under their blocks.
 */
function Band({ picked: { start, end }, days, color }: BandProps) {
  if (!start || !end || start === end) return null;

  const inside = days.map((date) => !!date && date >= start && date <= end);
  const first = inside.indexOf(true);
  const last = inside.lastIndexOf(true);

  if (first < 0) return null;

  // Counted in halves of a day.
  const from = first * 2 + (days[first] === start ? 1 : 0);
  const to = last * 2 + (days[last] === end ? 1 : 2);

  return (
    <View style={styles.band} aria-hidden>
      <View style={{ flex: from }} />
      <View style={{ flex: to - from, backgroundColor: color }} />
      <View style={{ flex: 14 - to }} />
    </View>
  );
}

const styles = StyleSheet.create({
  calendar: {
    maxWidth: 420,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  move: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
  },
  week: {
    flexDirection: 'row',
    marginTop: 4,
  },
  weekday: {
    flexGrow: 1,
    flexShrink: 1,
    width: 40,
    textAlign: 'center',
  },
  // Grows from here to fill the week. It also gives the calendar a width of
  // its own where nothing stretches it, such as in a row.
  cell: {
    flexGrow: 1,
    flexShrink: 1,
    width: 40,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  band: {
    ...fill,
    flexDirection: 'row',
  },
  today: {
    position: 'absolute',
    bottom: 5,
    width: 14,
    height: 3,
  },
  pressed: {
    opacity: 0.6,
  },
  disabled: {
    opacity: 0.5,
  },
  disabledDay: {
    opacity: 0.5,
    textDecorationLine: 'line-through',
  },
});
