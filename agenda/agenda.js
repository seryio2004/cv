import { api, calendar, date, time } from "/assets/calendar.js";
const $ = (id) => document.getElementById(id);
let password = "",
  days = [],
  seen = null,
  timer,
  loading = false;
const request = (body) => api("agenda", body, password);
const el = (tag, label) => {
  const a = document.createElement(tag);
  a.textContent = label;
  return a;
};
function hours() {
  const day = days.find((d) => d.date === $("day").value);
  const slots = day?.times || [];
  $("hour").replaceChildren(...slots.map((t) => new Option(time(t), t)));
  $("block-btn").disabled = !slots.length;
}
async function refresh() {
  if (loading || !password) return;
  loading = true;
  const key = password;
  try {
    const result = await request({ action: "list" });
    if (!password || key !== password) return;
    const calls = result.calls;
    days = result.days
      .map((d) => ({
        ...d,
        times: d.times.filter((t) => !calls.some((c) => c.slot === t)),
      }))
      .filter((d) => d.times.length);
    const day = $("day").value,
      hour = $("hour").value;
    $("day").replaceChildren(
      ...days.map((d) => new Option(date(d.date + "T12:00Z"), d.date)),
    );
    if (days.some((d) => d.date === day)) $("day").value = day;
    hours();
    if ([...$("hour").options].some((o) => o.value === hour))
      $("hour").value = hour;
    $("login").hidden = true;
    $("pass").value = "";
    $("private").hidden = $("exit").hidden = false;
    $("status").textContent = "Actualizada a las " + time(Date.now());
    const rows = calls.map(({ slot, phone, name }) => {
      const row = document.createElement("article");
      row.append(
        el("strong", date(slot) + " · " + time(slot)),
        el("span", name || "Bloqueado"),
      );
      if (phone) {
        const link = el("a", phone);
        link.href = "tel:" + phone;
        const download = el("a", "Calendario");
        calendar(download, slot, phone);
        row.append(link, download);
      }
      if (slot > Date.now()) {
        const remove = el("button", phone ? "Cancelar cita" : "Desbloquear");
        remove.onclick = () => {
          if (
            confirm(
              "¿Liberar el hueco del " +
                date(slot) +
                " a las " +
                time(slot) +
                "?",
            )
          )
            change({ action: "remove", slot, phone });
        };
        row.append(remove);
      }
      return row;
    });
    $("calls").replaceChildren(
      ...(rows.length
        ? rows
        : [el("p", "No hay llamadas ni bloqueos pendientes.")]),
    );
    const active = new Set(calls.filter((c) => c.phone).map((c) => c.slot));
    const fresh = [...active].filter((t) => seen && !seen.has(t));
    seen = active;
    if (!timer) timer = setInterval(refresh, 60000);
    if ("Notification" in window) {
      $("notify").hidden = Notification.permission !== "default";
      if (fresh.length && Notification.permission === "granted") {
        try {
          new Notification("Nueva consulta de SRM Labs", {
            body: date(fresh[0]) + " · " + time(fresh[0]),
          });
        } catch {}
      }
    }
  } catch (e) {
    $("status").textContent = e.status
      ? e.message
      : "No se ha podido actualizar la agenda.";
  } finally {
    loading = false;
  }
}
async function change(data) {
  try {
    await request(data);
    await refresh();
  } catch (e) {
    $("status").textContent = e.status
      ? e.message
      : "Actualiza para comprobar los cambios.";
  }
}
$("login").onsubmit = (e) => {
  e.preventDefault();
  password = $("pass").value.trim();
  refresh();
};
$("day").onchange = hours;
$("refresh").onclick = refresh;
$("block").onsubmit = (e) => {
  e.preventDefault();
  change({ action: "block", slot: Number($("hour").value) });
};
$("exit").onclick = () => location.reload();
$("notify").onclick = async () => {
  await Notification.requestPermission();
  refresh();
};
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
