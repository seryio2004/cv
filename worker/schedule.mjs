const madrid = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Madrid",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
});
const dayMs = 86400000;
export const quarter = 900000;
// The offset is measured in the afternoon of each day, including DST changes.
export function days(now) {
  const start = Date.parse(madrid.format(now).slice(0, 10) + "T00:00:00Z");
  const result = [];
  for (let n = 0; n < 28; n++) {
    const day = start + n * dayMs;
    if ([0, 6].includes(new Date(day).getUTCDay())) continue;
    const afternoon = day + 14 * 3600000;
    const localHour = Number(madrid.format(afternoon).slice(-2));
    const first = afternoon + (16 - localHour) * 3600000;
    const times = Array.from(
      { length: 16 },
      (_, i) => first + i * quarter,
    ).filter((t) => t > now);
    if (times.length)
      result.push({ date: new Date(day).toISOString().slice(0, 10), times });
  }
  return result;
}
