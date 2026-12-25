import { readFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseSync } from 'oxc-parser'
/* Derleme sırasında her Türkçe metni (EN ? "İngilizce" : "Türkçe") yapar. Kaynak kod Türkçe kalır, sözlük dil/en-*.txt içindedir.
   Anahtar: metnin kendisi, "özellik:metin" ya da "dosya.ts:metin". Şablonlarda ${0}, ${1}. */
const K = dirname(fileURLToPath(import.meta.url)), S = new Map<string, string>()
for (const f of ['en-1.txt', 'en-2.txt', 'en-3.txt']) for (const l of readFileSync(join(K, f), 'utf8').split('\n')) { const i = l.indexOf(' ¦ '); if (i > 0) S.set(l.slice(0, i).replaceAll('\\n', '\n'), l.slice(i + 3).replaceAll('\\n', '\n')) }
export const eksik = new Map<string, string>(), supheli = new Map<string, string>(), kullanilan = new Set<string>()
const E = 'globalThis.__EN', TR = /[çğıöşüÇĞİÖŞÜ]/
type N = { type: string; start: number; end: number; [k: string]: unknown }
export function ceviri() {
  return { name: 'ceviri', enforce: 'pre' as const, transform(kod: string, id: string) {
    id = id.split('?')[0]; if (!/\/src\/.*\.tsx?$/.test(id) || id.endsWith('/dil/dil.ts')) return
    const ad = basename(id), r = parseSync(id, kod, { sourceType: 'module', lang: id.endsWith('x') ? 'tsx' : 'ts' }), yer: [number, number, string][] = []
    const bul = (t: string, p?: string) => { for (const k of [p && p + ':' + t, ad + ':' + t, t]) if (k && S.has(k)) { kullanilan.add(k); return S.get(k)! } if (TR.test(t) && !/^#|precision/.test(t)) eksik.set(t, ad); return null }
    const gez = (n: N | null, ust: N | null, alan: string, prop?: string): void => {
      if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { for (const x of n) gez(x as N, ust, alan, prop); return } if (typeof n.type !== 'string') return
      if (/^(Import|ExportAll|TS(?!AsExpression|Satisfies|NonNull))/.test(n.type)) return
      if (n.type === 'Property' && !n.computed) { const k = n.key as N; gez(n.value as N, n, 'value', (k.name ?? k.value) as string); return }
      if (n.type === 'CallExpression') { const c = n.callee as N, a = n.arguments as N[], m = c.type === 'MemberExpression' ? ((c.property as N).name as string) : ''; if (/^toLocale/.test(m ?? '') && a.length === 1 && a[0].type === 'Literal' && a[0].value === 'tr') { yer.push([a[0].start, a[0].end, `(${E}?"en":"tr")`]); gez(c, n, 'callee'); return } }
      if (n.type === 'JSXText') { const h = n.value as string, t = h.replace(/\s*\n\s*/g, ' '), g = t.trim(); if (!g) return; const c = bul(g); if (c === null && /[a-z]{2}/i.test(g)) supheli.set(g, ad); if (c !== null) { const o = t.startsWith(' ') ? ' ' : '', s = t.endsWith(' ') ? ' ' : ''; yer.push([n.start, n.end, `{${E}?${JSON.stringify(o + c + s)}:${JSON.stringify(o + g + s)}}`]) } return }
      if (n.type === 'Literal') { if (typeof n.value !== 'string') return; const c = bul(n.value, prop); if (c === null && (/^(ad|ipucu|alt|birim|yer|dug|soz|imza|grup)$/.test(prop ?? '') || ust?.type === 'JSXAttribute' && /^(aria-label|title|placeholder|alt)$/.test(((ust.name as N).name as string) ?? '') || /^[a-z]+ [a-z ]+$/.test(n.value) || ust?.type === 'JSXExpressionContainer' || ust?.type === 'ConditionalExpression' && /^[a-z]{3,}$/.test(n.value) && id.endsWith('x'))) supheli.set(n.value, ad); if (c !== null) { const d = `(${E}?${JSON.stringify(c)}:${JSON.stringify(n.value)})`; yer.push([n.start, n.end, ust?.type === 'JSXAttribute' ? `{${d}}` : d]) } return }
      if (n.type === 'TemplateLiteral') { const q = n.quasis as N[], x = n.expressions as N[], anah = q.map((k, i) => (k.value as { cooked: string }).cooked + (i < x.length ? '${' + i + '}' : '')).join(''), c = ust?.type === 'TaggedTemplateExpression' ? null : bul(anah, prop); if (c === null) { if (/[a-z]{3}/.test(anah.replace(/\$\{\d+\}/g, '')) && id.endsWith('x')) supheli.set('`' + anah, ad); for (const k of x) gez(k, n, 'expressions'); return }
        // iki dilin de ifadeleri çevrilmiş kaynaktan gelir
        const ic = x.map(k => cevir(kod, k)), yap = (s: string) => '`' + s.split(/(\$\{\d+\})/).map(p => { const m = /^\$\{(\d+)\}$/.exec(p); return m ? '${' + ic[+m[1]] + '}' : p.replace(/[`\\]/g, '\\$&').replace(/\$\{/g, '\\${').replace(/\n/g, '\\n') }).join('') + '`'; yer.push([n.start, n.end, `(${E}?${yap(c)}:${yap(anah)})`]); return }
      for (const k in n) if (k !== 'type' && k !== 'start' && k !== 'end' && k !== 'typeAnnotation' && k !== 'typeArguments' && k !== 'returnType') { const v = n[k]; if (v && typeof v === 'object') gez(v as N, n, k, n.type === 'ConditionalExpression' || n.type === 'LogicalExpression' || n.type === 'ArrayExpression' ? prop : undefined) }
    }
    const cevir = (kk: string, n: N): string => { const e = yer.length; gez(n, null, ''); const p = yer.splice(e).sort((a, b) => b[0] - a[0]); let s = kk.slice(n.start, n.end); for (const [a, b, t] of p) s = s.slice(0, a - n.start) + t + s.slice(b - n.start); return s }
    gez(r.program as unknown as N, null, ''); if (!yer.length) return; yer.sort((a, b) => b[0] - a[0]); let s = kod; for (const [a, b, t] of yer) s = s.slice(0, a) + t + s.slice(b); return { code: s, map: null }
  }, buildEnd() { if (process.env.DIL) console.warn('şüpheli: ' + [...supheli].map(([t, f]) => f + ': ' + t).join('\n  ')); if (eksik.size) console.warn('çevrilmemiş: ' + [...eksik].map(([t, f]) => `${f}: ${t}`).join('\n  ')); const bos = [...S.keys()].filter(k => !kullanilan.has(k)); if (bos.length) console.warn('sözlükte olup kullanılmayan: ' + bos.length + '\n  ' + bos.slice(0, 60).join(' ¦ ')) } }
}
