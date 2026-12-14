import { test } from "node:test";
import assert from "node:assert/strict";
import { days, quarter } from "./schedule.mjs";
for (const start of ["2027-03-19", "2027-10-22"]) {
  test("Madrid, cambio horario " + start, () => {
    const calendar = days(Date.parse(start + "T00:00Z"));
    assert.equal(calendar.length, 20);
    for (const { date, times } of calendar) {
      assert(![6, 0].includes(new Date(date).getUTCDay()));
      assert.equal(times.length, 16);
      times.forEach((t, i) => {
        assert.equal(t, times[0] + i * quarter);
        assert.equal(
          new Date(t).toLocaleTimeString("es-ES", {
            timeZone: "Europe/Madrid",
            hour: "2-digit",
            minute: "2-digit",
          }),
          Math.floor(16 + i / 4) + ":" + ["00", "15", "30", "45"][i % 4],
        );
      });
    }
  });
}
test("El último hueco de viernes no se puede reservar una vez iniciado", () => {
  const t = Date.parse("2026-12-18T18:45Z");
  assert.deepEqual(days(t - 1)[0].times, [t]);
  assert.equal(days(t)[0].date, "2026-12-21");
});
