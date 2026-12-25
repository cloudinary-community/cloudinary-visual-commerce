// Break lab service worker. It changes Cloudinary responses only for lab pages opened with
// ?break=order or ?break=list, and only inside this browser. Public assets stay untouched.
const LIST = "/demo/image/list/red_sneaker_360_pgw_demo.json";
const UNPADDED_FRAME = /\/360\/red_sneaker_360-(\d)$/;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.hostname !== "res.cloudinary.com") return;
  if (url.pathname !== LIST && !UNPADDED_FRAME.test(url.pathname)) return;
  event.respondWith(respond(event, url));
});

async function respond(event, url) {
  const client = event.clientId ? await self.clients.get(event.clientId) : null;
  const mode = client ? new URL(client.url).searchParams.get("break") : null;

  // Simulated: the tag list is unavailable, as when Resource list delivery is restricted.
  if (mode === "list" && url.pathname === LIST) {
    return new Response("Simulated in this browser: tag list unavailable", { status: 404, headers: { "Access-Control-Allow-Origin": "*", "X-Simulated": "list-unavailable" } });
  }
  // Simulated: the same 36 frames, as if they had been uploaded without zero padding (-1 … -36).
  if (mode === "order" && url.pathname === LIST) {
    const data = await (await fetch(event.request)).json();
    data.resources = data.resources.map((r) => ({ ...r, public_id: r.public_id.replace(/-0(\d)$/, "-$1") }));
    return new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "X-Simulated": "unpadded-frame-names" } });
  }
  // An unpadded frame name is mapped back to the real, padded file so every frame still loads.
  const frame = url.pathname.match(UNPADDED_FRAME);
  if (frame) {
    url.pathname = url.pathname.replace(UNPADDED_FRAME, "/360/red_sneaker_360-0$1");
    return fetch(url.href, { mode: "cors", credentials: "omit" });
  }
  return fetch(event.request);
}
