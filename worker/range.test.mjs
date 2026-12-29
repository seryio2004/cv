import { test } from "node:test";
import assert from "node:assert/strict";
import { serveVideo } from "./range.mjs";

const bytes = Uint8Array.from({ length: 1000 }, (_, i) => i % 251);
function ask(headers = {}, { sized = true } = {}) {
  const assets = {
    fetch: async (request) => {
      assert.equal(request.headers.get("Range"), null);
      const body = new ReadableStream({
        start(controller) {
          for (let i = 0; i < 1000; i += 128)
            controller.enqueue(bytes.slice(i, i + 128));
          controller.close();
        },
      });
      const out = { ETag: '"v1"', "Content-Type": "video/mp4" };
      if (sized) out["Content-Length"] = "1000";
      return new Response(body, { headers: out });
    },
  };
  return serveVideo(new Request("https://x.test/a.mp4", { headers }), assets);
}
const read = async (response) => new Uint8Array(await response.arrayBuffer());

test("Los tráileres se sirven por partes", async () => {
  for (const [range, from, to] of [
    ["bytes=0-1", 0, 1],
    ["bytes=100-399", 100, 399],
    ["bytes=990-", 990, 999],
    ["bytes=-10", 990, 999],
    ["bytes=900-5000", 900, 999],
  ])
    for (const sized of [true, false]) {
      const response = await ask({ Range: range }, { sized });
      assert.equal(response.status, 206, range);
      assert.equal(
        response.headers.get("Content-Range"),
        `bytes ${from}-${to}/1000`,
      );
      assert.equal(response.headers.get("Content-Length"), `${to - from + 1}`);
      assert.equal(response.headers.get("Content-Type"), "video/mp4");
      assert.deepEqual(await read(response), bytes.slice(from, to + 1));
    }
});

test("Sin rango válido se sirve el vídeo entero", async () => {
  for (const headers of [
    {},
    { Range: "bytes=-" },
    { Range: "bytes=0-1,5-6" },
    { Range: "bytes=0-1", "If-Range": '"v0"' },
  ]) {
    const response = await ask(headers);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Accept-Ranges"), "bytes");
    assert.equal((await read(response)).length, 1000);
  }
  const outside = await ask({ Range: "bytes=1000-" });
  assert.equal(outside.status, 416);
  assert.equal(outside.headers.get("Content-Range"), "bytes */1000");
});
