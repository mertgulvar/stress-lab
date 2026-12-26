/* Stress Lab: bütün site telefonda durur. Yeni sürüm arkada iner, uygulama bir sonraki açılışta ona geçer. */
const AD = 'stresslab-', SURUM = '__SURUM__', DEPO = AD + SURUM, L = __LISTE__
const kok = new URL('./', self.location).href, tam = f => new URL(f || './', kok).href
const haber = async m => { for (const c of await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })) c.postMessage(m) }
self.addEventListener('install', e => e.waitUntil((async () => {
  const d = await caches.open(DEPO), eski = (await caches.keys()).filter(k => k.startsWith(AD) && k !== DEPO); let n = 0; const sira = [...L]
  const al = async f => {
    const u = tam(f); if (await d.match(u)) return
    // adı içeriğine göre değişen dosya önceki sürümde varsa yeniden indirilmez
    if (/^assets\//.test(f)) for (const k of eski) { const r = await (await caches.open(k)).match(u); if (r) { await d.put(u, r); return } }
    for (let i = 0; ; i++) try { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(f + ' ' + r.status); await d.put(u, r.redirected ? new Response(await r.blob(), { headers: r.headers }) : r); return } catch (h) { if (i > 2) throw h; await new Promise(r => setTimeout(r, 400 << i)) }
  }
  await Promise.all(Array.from({ length: 6 }, async () => { while (sira.length) { await al(sira.shift()); n++; if (n % 5 === 0 || n === L.length) haber({ iniyor: n / L.length }) } }))
})()))
self.addEventListener('activate', e => e.waitUntil((async () => {
  // bir önceki sürüm durur: o an açık olan eski sayfa kalan parçalarını oradan alır
  const k = (await caches.keys()).filter(k => k.startsWith(AD) && k !== DEPO); for (const e of k.slice(0, -1)) await caches.delete(e); await self.clients.claim(); haber({ hazir: true }) })()))
self.addEventListener('message', e => { if (e.data === 'gec') self.skipWaiting() })
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || !q.url.startsWith(kok)) return
  const u = new URL(q.url); u.search = ''; u.hash = ''; const a = u.href.replace(/index\.html$/, '')
  e.respondWith((async () => { const d = await caches.open(DEPO), r = await d.match(a) ?? (q.mode === 'navigate' ? undefined : await caches.match(a)) ?? (q.mode === 'navigate' ? await d.match(tam('')) : undefined); return r ?? fetch(q) })())
})
