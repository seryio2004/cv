const tz = { timeZone: "Europe/Madrid" };
export const time = (t) =>
  new Date(t).toLocaleTimeString("es-ES", {
    ...tz,
    hour: "2-digit",
    minute: "2-digit",
  });
export const date = (t) =>
  new Date(t).toLocaleDateString("es-ES", {
    ...tz,
    weekday: "long",
    day: "numeric",
    month: "long",
  });
const stamp = (t) => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, "");
export function calendar(link, slot, phone) {
  const start = stamp(slot);
  const content = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SRM Labs//Consultas//ES",
    "BEGIN:VEVENT",
    "UID:" + start + "@srm.continuousdisintegration.com",
    "DTSTAMP:" + stamp(Date.now()),
    "DTSTART:" + start,
    "DTEND:" + stamp(slot + 900000),
    "SUMMARY:Consulta telefónica · SRM Labs",
    "DESCRIPTION:Teléfono " + phone,
    "BEGIN:VALARM",
    "TRIGGER:-PT10M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Consulta en 10 minutos",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
  link.href = "data:text/calendar;charset=utf-8," + encodeURIComponent(content);
  link.download = "consulta-" + start + ".ics";
}
export async function api(route, body, password) {
  const headers = { "Content-Type": "application/json" };
  if (password)
    headers.Authorization = "Bearer " + encodeURIComponent(password);
  const response = await fetch("/api/" + route, {
    method: body ? "POST" : "GET",
    headers,
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok)
    throw Object.assign(new Error(result.error || "Agenda no disponible."), {
      status: response.status,
    });
  return result;
}
