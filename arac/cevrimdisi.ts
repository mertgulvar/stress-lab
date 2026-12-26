import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
/* Derleme bitince dist'teki bütün dosyaları listeleyip sw.js'i yazar. Telefon siteyi bir kez açınca hepsi iner, sonra internet gerekmez. */
const ATLA = /^(sw\.js|kapak-.*|\.nojekyll)$/
export function cevrimdisi() {
  let kok = 'dist'
  return { name: 'cevrimdisi', apply: 'build' as const, configResolved(c: { build: { outDir: string } }) { kok = c.build.outDir }, closeBundle() {
    const gez = (d: string): string[] => readdirSync(d).flatMap(a => { const y = join(d, a); return statSync(y).isDirectory() ? gez(y) : [relative(kok, y).replaceAll('\\', '/')] })
    const l = gez(kok).filter(f => !ATLA.test(f)).sort(), h = createHash('sha256'); for (const f of l) h.update(f).update(readFileSync(join(kok, f)))
    writeFileSync(join(kok, 'sw.js'), readFileSync(join(import.meta.dirname, 'sw.js'), 'utf8').replace('__SURUM__', h.digest('hex').slice(0, 12)).replace('__LISTE__', JSON.stringify(l.map(f => f.replace(/(^|\/)index\.html$/, '$1')))))
  } }
}
