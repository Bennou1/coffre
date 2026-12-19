// Garde une copie du site sur le téléphone : sans réseau, l'app s'ouvre avec les derniers chiffres reçus.
const CACHE = "patrimoine-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  const cle = r.url.split("#")[0].split("?")[0];
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const rep = await Promise.race([fetch(r), new Promise((_, ko) => setTimeout(() => ko(new Error("lent")), 8000))]);
      if (rep.ok) c.put(cle, rep.clone());
      return rep;
    } catch (err) {
      const vieux = (await c.match(cle)) || (r.mode === "navigate" ? await c.match(new URL("./", location).href) : null);
      if (vieux) return vieux;
      throw err;
    }
  })());
});
