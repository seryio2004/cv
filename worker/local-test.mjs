// Integration test against localhost with synthetic data.
import assert from "node:assert/strict";
const origin = "http://127.0.0.1:9197";
const send = (name, data) =>
  fetch(origin + "/api/" + name, {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
const slots = async () => (await fetch(origin + "/api/slots")).json();
const slot = (await slots())[3].times.at(-1);
assert.equal((await send("agenda", { action: "list" })).status, 401);
assert.equal(
  (await send("book", { name: "Test", phone: "600000004", slot: slot + 60000 }))
    .status,
  409,
);
const responses = await Promise.all(
  ["600000004", "600000005"].map((phone) =>
    send("book", { slot, name: "Test", phone }),
  ),
);
assert.deepEqual(responses.map((r) => r.status).sort(), [201, 409]);
const { code } = await responses.find((r) => r.ok).json();
try {
  const availability = await slots();
  assert(!JSON.stringify(availability).includes("+346000000"));
  assert(!availability.some((d) => d.times.includes(slot)));
  assert.equal((await send("cancel", { code: "a".repeat(64) })).status, 404);
} finally {
  assert.equal((await send("cancel", { code })).status, 200);
}
assert((await slots()).some((d) => d.times.includes(slot)));
console.log("Concurrencia, privacidad, validación y cancelación correctas");
