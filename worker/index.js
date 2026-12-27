// Static assets on Workers ignore Range requests, and without them a browser can't seek a video.
// Only /media/* runs through here (see wrangler.jsonc); every other file is served directly.

/** @returns {{start: number, end: number} | "unsatisfiable" | null} null means: send the whole file */
export function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header?.trim() ?? "");
  if (!m || (!m[1] && !m[2])) return null;
  if (!m[1]) {
    const length = Number(m[2]);
    return length ? { start: Math.max(0, size - length), end: size - 1 } : "unsatisfiable";
  }
  const start = Number(m[1]);
  const end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (m[2] && Number(m[2]) < start) return null;
  return start >= size ? "unsatisfiable" : { start, end };
}

// The assets binding streams files without a Content-Length, so count the bytes once per file version.
const sizes = new Map();
async function sizeOf(asset, request, env) {
  const known = Number(asset.headers.get("Content-Length"));
  if (known) return known;
  const key = `${new URL(request.url).pathname} ${asset.headers.get("ETag")}`;
  if (!sizes.has(key)) {
    const copy = await env.ASSETS.fetch(new Request(request.url));
    let size = 0;
    for await (const chunk of copy.body) size += chunk.byteLength;
    sizes.set(key, size);
  }
  return sizes.get(key);
}

async function copyRange(body, writable, start, end) {
  const reader = body.getReader();
  const writer = writable.getWriter();
  try {
    let at = 0;
    while (at <= end) {
      const { done, value } = await reader.read();
      if (done) break;
      const from = Math.max(0, start - at);
      const to = Math.min(value.byteLength, end + 1 - at);
      if (from < to) await writer.write(value.subarray(from, to));
      at += value.byteLength;
    }
    await writer.close();
  } catch (error) {
    // The viewer seeked again or left: nothing more to send.
    await writer.abort(error).catch(() => {});
  } finally {
    await reader.cancel().catch(() => {});
  }
}

export default {
  async fetch(request, env, ctx) {
    const asset = await env.ASSETS.fetch(request);
    if (asset.status !== 200) return asset;

    const headers = new Headers(asset.headers);
    headers.set("Accept-Ranges", "bytes");
    const whole = () => new Response(asset.body, { status: 200, headers });

    const wanted = request.headers.get("Range");
    const ifRange = request.headers.get("If-Range");
    if (request.method !== "GET" || !wanted || (ifRange && ifRange !== asset.headers.get("ETag"))) return whole();

    const size = await sizeOf(asset, request, env);
    const range = parseRange(wanted, size);
    if (!range) return whole();
    if (range === "unsatisfiable") {
      await asset.body?.cancel();
      headers.set("Content-Range", `bytes */${size}`);
      headers.delete("Content-Length");
      return new Response(null, { status: 416, headers });
    }

    const { start, end } = range;
    const { readable, writable } = new FixedLengthStream(end - start + 1);
    ctx.waitUntil(copyRange(asset.body, writable, start, end));
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    headers.set("Content-Length", String(end - start + 1));
    return new Response(readable, { status: 206, headers });
  },
};
