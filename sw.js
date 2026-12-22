importScripts("data.js");
const CACHE = "fleurs-v1";
const FICHIERS = ["./","index.html","data.js","config.js","manifest.webmanifest","icon.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(r => r || fetch(e.request))));
// Le serveur ne fait que "réveiller" : le message est calculé ici, sur le téléphone
self.addEventListener("push", e => e.waitUntil((async () => {
  const dues = aFaire(await lire());
  const body = dues.length
    ? "À faire : " + dues.map(p => (p.bouquet ? "changer l'eau de " : "arroser ") + p.nom).join(", ")
    : "Rien à faire aujourd'hui, tes plantes vont bien.";
  await self.registration.showNotification(dues.length ? "Tes fleurs ont besoin de toi 🌸" : "Mes fleurs 🌿", {body, icon:"icon.png"});
})()));
self.addEventListener("notificationclick", e => { e.notification.close(); e.waitUntil(self.clients.openWindow("./")); });
