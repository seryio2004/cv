import { api, calendar, date, time } from "./calendar.js";
const $ = (id) => document.getElementById(id);
const form = $("booking"),
  notice = $("notice");
let days = [],
  page = 0,
  slot,
  selected,
  code;
function option(label, active, choose) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.setAttribute("aria-pressed", active);
  button.onclick = () => {
    choose();
    button.focus({ preventScroll: true });
  };
  return button;
}
function drawTimes() {
  $("customer").hidden = !slot;
  $("when").textContent = selected.times.length
    ? date(selected.date + "T12:00Z")
    : "Día completo. Elige otra fecha.";
  $("times").replaceChildren(
    ...selected.times.map((t) =>
      option(time(t), t === slot, () => {
        slot = t;
        notice.textContent = "";
        $("customer").hidden = false;
        for (const item of $("times").children)
          item.setAttribute("aria-pressed", item.textContent === time(t));
        $("book").textContent = "Confirmar llamada a las " + time(t);
      }),
    ),
  );
}
function drawDays() {
  $("prev").disabled = page === 0;
  $("next").disabled = page + 4 >= days.length;
  $("days").replaceChildren(
    ...days.slice(page, page + 4).map((day) => {
      const d = new Date(day.date + "T12:00Z");
      const label = d
        .toLocaleDateString("es-ES", {
          weekday: "short",
          day: "numeric",
          month: "short",
          timeZone: "Europe/Madrid",
        })
        .replaceAll(".", "")
        .split(" ")
        .join("\n");
      const b = option(label, selected === day, () => {
        selected = day;
        slot = null;
        notice.textContent = "";
        for (const item of $("days").children)
          item.setAttribute("aria-pressed", item === b);
        drawTimes();
      });
      b.setAttribute(
        "aria-label",
        date(d) + (day.times.length ? "" : ", completo"),
      );
      return b;
    }),
  );
  drawTimes();
}
function move(delta) {
  page += delta;
  slot = null;
  selected = days[page];
  drawDays();
}
$("prev").onclick = () => move(-4);
$("next").onclick = () => move(4);
async function load(message = "") {
  notice.textContent = "Consultando disponibilidad…";
  form.hidden = true;
  try {
    days = await api("slots");
    const index = days.findIndex((d) => d.times.length);
    if (index < 0) {
      notice.textContent = "No quedan huecos en las próximas cuatro semanas.";
      return;
    }
    selected = days[index];
    page = index - (index % 4);
    slot = null;
    drawDays();
    notice.textContent = message;
    form.hidden = false;
  } catch {
    notice.textContent =
      "No he podido cargar la agenda. Recarga la página o escríbeme para acordar una hora.";
  }
}
function receipt(isNew) {
  form.hidden = true;
  $("receipt").hidden = false;
  $("receipt-title").textContent = isNew
    ? "Llamada reservada"
    : "Gestionar llamada";
  $("receipt-time").textContent =
    date(slot) + " · " + time(slot) + " – " + time(slot + 900000) + " (Madrid)";
  $("calendar").hidden = !isNew;
  $("save-link").hidden = !isNew;
  calendar($("calendar"), slot, "+34 644 936 402");
  $("receipt-title").focus();
}
form.onsubmit = async (event) => {
  event.preventDefault();
  if (!slot || $("book").disabled) return;
  const data = { ...Object.fromEntries(new FormData(form)), slot };
  for (const el of form.elements) el.disabled = true;
  notice.textContent = "Reservando…";
  try {
    const result = await api("book", data);
    code = result.code;
    slot = result.slot;
    history.replaceState(null, "", "#cancelar=" + slot + "." + code);
    form.reset();
    notice.textContent = "Guarda el enlace por si necesitas cancelar.";
    receipt(true);
  } catch (error) {
    if (error.status === 409) await load(error.message);
    else
      notice.textContent = error.status
        ? error.message
        : "No se ha podido confirmar la reserva. Escríbeme para comprobarla.";
  } finally {
    for (const el of form.elements) el.disabled = false;
    $("prev").disabled = page === 0;
    $("next").disabled = page + 4 >= days.length;
  }
};
$("save-link").onclick = async () => {
  try {
    await navigator.clipboard.writeText(new URL("#cancelar="+slot+"."+code, location.href).href);
    notice.textContent = "Enlace privado copiado.";
  } catch {
    notice.textContent =
      "Copia la dirección de esta página para guardar el enlace privado.";
  }
};
$("cancel").onclick = async () => {
  if (!confirm("¿Quieres cancelar la llamada y liberar la hora?")) return;
  $("cancel").disabled = true;
  try {
    await api("cancel", { code });
    history.replaceState(null, "", "#consulta");
    $("receipt").hidden = true;
    await load("Llamada cancelada. Puedes elegir otro horario.");
  } catch (e) {
    notice.textContent = e.status
      ? e.message
      : "No se pudo confirmar la cancelación.";
  } finally {
    $("cancel").disabled = false;
  }
};
const match = location.hash.match(/^#cancelar=(\d{13})\.([a-f0-9]{64})$/);
if (match) {
  slot = Number(match[1]);
  code = match[2];
  receipt(false);
  $("consulta").scrollIntoView();
} else load();
