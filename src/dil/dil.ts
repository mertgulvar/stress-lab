/* Dil, sayfa açılırken index.html içinde seçilir: adresteki ?dil=en, sonra kayıtlı seçim, sonra tarayıcının dili.
   Metinler derleme sırasında dil/en-*.txt sözlüğünden çevrilir (dil/eklenti.ts). Dil değişince sayfa yeniden açılır. */
export const EN = !!(globalThis as { __EN?: boolean }).__EN, YEREL = EN ? 'en' : 'tr', yuzde = (n: number) => EN ? n + '%' : '%' + n
export const DIGER = EN ? { kisa: 'TR', ad: 'Türkçeye geç' } : { kisa: 'EN', ad: 'Switch to English' }
export const dilSec = (d: 'tr' | 'en') => {
  if ((d === 'en') === EN) return
  try { localStorage.setItem('stresslab.dil', d); if (localStorage.getItem('stresslab.dil') === d) { location.reload(); return } } catch { /* kayıt kapalı: seçimi adres taşır */ }
  const u = new URL(location.href); u.searchParams.set('dil', d); location.replace(u.href)
}
