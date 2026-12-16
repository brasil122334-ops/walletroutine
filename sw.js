'use strict';
// Recibe los comprobantes que se comparten desde otras apps (Mercado Pago, galería, etc.).
// Guarda la imagen y abre la app, que la lee con el asistente.
const CACHE = 'mft-compartido';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'POST' || !url.pathname.endsWith('/compartir-comprobante')) return;
  e.respondWith((async () => {
    try {
      const datos = await e.request.formData();
      const archivo = datos.get('comprobante');
      if (archivo && archivo.size) {
        const cache = await caches.open(CACHE);
        await cache.put('imagen', new Response(archivo, { headers: { 'Content-Type': archivo.type || (/\.pdf$/i.test(archivo.name || '') ? 'application/pdf' : 'image/jpeg') } }));
      }
    } catch (err) { /* si falla, se abre la app igual */ }
    return Response.redirect('./?compartido=1', 303);
  })());
});
