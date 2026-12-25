const DAY = 24 * 60;

/** Minutes as "45 min", "2 h 35 min" or "1 day 10 h". */
export function formatLead(minutes: number): string {
  const days = Math.floor(minutes / DAY);
  const hours = Math.floor((minutes % DAY) / 60);
  const rest = minutes % 60;
  return [
    days && `${days} ${days === 1 ? 'day' : 'days'}`,
    hours && `${hours} h`,
    rest && `${rest} min`,
  ]
    .filter(Boolean)
    .join(' ');
}

/** Clock time that falls `before` minutes ahead of a meal at "HH:MM". */
export function clockTime(meal: string, before: number): string {
  const [hours, minutes] = meal.split(':').map(Number);
  const at = hours * 60 + minutes - before;
  const daysEarlier = -Math.floor(at / DAY);
  const inDay = at + daysEarlier * DAY;
  const pad = (value: number) => String(value).padStart(2, '0');
  const clock = `${pad(Math.floor(inDay / 60))}:${pad(inDay % 60)}`;
  if (daysEarlier === 0) return clock;
  return daysEarlier === 1
    ? `${clock} the day before`
    : `${clock}, ${daysEarlier} days before`;
}
