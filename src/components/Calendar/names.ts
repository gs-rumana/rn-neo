import { toUTC } from './dates';

import type { CalendarDate } from '../../typings/components';

type Names = {
  month: (date: CalendarDate) => string;
  day: (date: CalendarDate) => string;
  number: (value: number) => string;
  weekdays: { short: string; long: string }[];
};

// Creating an Intl formatter takes Hermes milliseconds, so each is made once.
const cache = new Map<string | undefined, Names>();

export function getNames(locale: string | undefined): Names {
  let names = cache.get(locale);

  if (!names) {
    try {
      names = createNames(locale);
    } catch {
      // Not a language tag, e.g. `en_US`.
      names = createNames(undefined);
    }

    cache.set(locale, names);
  }

  return names;
}

function createNames(locale: string | undefined): Names {
  const formatter = (options: Intl.DateTimeFormatOptions) => {
    const intl = new Intl.DateTimeFormat(locale, {
      ...options,
      // The grid is Gregorian, also where another calendar is the default.
      calendar: 'gregory',
      timeZone: 'UTC',
    });

    return (date: CalendarDate) => intl.format(toUTC(date));
  };

  const short = formatter({ weekday: 'short' });
  const long = formatter({ weekday: 'long' });
  const number = new Intl.NumberFormat(locale, { useGrouping: false });

  return {
    month: formatter({ month: 'long', year: 'numeric' }),
    day: formatter({
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
    number: (value) => number.format(value),
    weekdays: [0, 1, 2, 3, 4, 5, 6].map((index) => {
      // 4 January 1970 was a Sunday.
      const date = `1970-01-0${4 + index}`;

      return { short: short(date), long: long(date) };
    }),
  };
}
