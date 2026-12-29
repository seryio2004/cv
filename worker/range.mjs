// Workers static assets ignore Range. Safari needs 206 responses to play video,
// and every browser needs them to seek.
export async function serveVideo(request, assets) {
  const range = request.headers.get("Range");
  const headers = new Headers(request.headers);
  headers.delete("Range");
  const source = await assets.fetch(
    new Request(request.url, { method: request.method, headers }),
  );
  const out = new Headers(source.headers);
  if (source.ok) out.set("Accept-Ranges", "bytes");
  const full = () =>
    new Response(source.body, { status: source.status, headers: out });
  const match = /^bytes=(\d*)-(\d*)$/.exec(range?.trim() ?? "");
  const condition = request.headers.get("If-Range");
  if (
    request.method !== "GET" ||
    source.status !== 200 ||
    !match ||
    !(match[1] || match[2]) ||
    (condition && condition !== source.headers.get("ETag"))
  )
    return full();

  let body = source.body;
  let size = Number(source.headers.get("Content-Length"));
  if (!size) {
    const bytes = await source.arrayBuffer();
    size = bytes.byteLength;
    body = new Response(bytes).body;
  }
  const start = match[1]
    ? Number(match[1])
    : Math.max(0, size - Number(match[2]));
  const end =
    match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (start > end) {
    await body.cancel();
    out.set("Content-Range", `bytes */${size}`);
    out.delete("Content-Length");
    return new Response(null, { status: 416, headers: out });
  }
  const length = end - start + 1;
  out.set("Content-Range", `bytes ${start}-${end}/${size}`);
  out.set("Content-Length", String(length));
  const { readable, writable } = globalThis.FixedLengthStream
    ? new FixedLengthStream(length)
    : new TransformStream();
  copy(body, writable, start, end + 1).catch(() => {});
  return new Response(readable, { status: 206, headers: out });
}

async function copy(body, writable, start, stop) {
  const reader = body.getReader();
  const writer = writable.getWriter();
  let offset = 0;
  try {
    while (offset < stop) {
      const { done, value } = await reader.read();
      if (done) break;
      const from = Math.max(0, start - offset);
      const to = Math.min(value.byteLength, stop - offset);
      if (from < to) await writer.write(value.subarray(from, to));
      offset += value.byteLength;
    }
    await writer.close();
  } catch (error) {
    await writer.abort(error).catch(() => {});
  } finally {
    await reader.cancel().catch(() => {});
  }
}
