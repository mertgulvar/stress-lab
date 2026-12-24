/**
 * EŞYA KATALOĞU. Yeni eşya eklemek için yalnız bu dosyaya kayıt eklenir.
 * parts[0] ana parçadır: çatlak ve dağılma onda olur. Koordinatlar eşya merkezine göre, y aşağı.
 */
import { circ, rr, smooth, type V } from '../engine/geom'
import { box, flood, lin, line, path, rad, rim, rnd, specks } from '../engine/art'
import type { G, ItemDef, PartDef } from '../engine/types'

export const KATEGORILER = ['Mutfak', 'Elektronik', 'Ev ve salon', 'Oyuncaklar', 'Kâğıt ve ambalaj', 'Yiyecekler', 'Atölye', 'Sıra dışı'] as const

/** Ahşap dokusu: v dikey damar. */
function wood(g: G, w: number, h: number, v: boolean, a = '#c98a4b', b = '#a9682f', seed = 5) {
  flood(g, v ? lin(g, -w / 2, 0, w / 2, 0, '#e0a869', a, b) : lin(g, 0, -h / 2, 0, h / 2, '#e3ad70', a, b))
  const f = rnd(seed), L = v ? h : w, S = v ? w : h
  for (let i = 0; i < S / 2.6; i++) { const o = -S / 2 + f() * S; g.strokeStyle = f() > .5 ? 'rgba(92,46,14,.32)' : 'rgba(255,214,160,.3)'; g.lineWidth = .5 + f(); g.beginPath(); for (let t = 0; t <= 8; t++) { const x = -L / 2 + (L * t) / 8, y = o + Math.sin(t * .9 + i) * S * .05; v ? g.lineTo(y, x) : g.lineTo(x, y) } g.stroke() }
}
const mirror = (p: V[]): V[] => p.map(v => [-v[0], v[1]] as V).reverse()

/* ---------- 1 porselen tabak ---------- */
const tabak: ItemDef = {
  id: 'tabak', ad: 'Porselen tabak', kategori: 'Mutfak', malzeme: 'seramik', kg: .55, dayanim: 3, ses: 'seramik',
  imza: 'Çatlak dallanır, dilimlere ayrılır, bir dilim kenarı üstünde dönüp yatar.', son: 'shatter', onerilen: 'cekic',
  parts: [{
    id: 'ana', poly: circ(90, 56), side: 7, thick: 8, cut: '#efe3cf', frac: { style: 'star', k: [6, 7], sub: 1, rough: .4, min: 700 },
    draw(g) {
      flood(g, rad(g, -34, -46, 10, 150, '#ffffff', '#f6f3ee', '#d9d3cb'))
      g.strokeStyle = '#2b4fb0'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 84, 0, 7); g.stroke()
      for (let i = 0; i < 18; i++) {
        g.save(); g.rotate((i / 18) * Math.PI * 2); g.translate(0, -71)
        g.fillStyle = '#3560cf'; g.beginPath(); g.moveTo(0, -8); g.bezierCurveTo(8, -3, 6, 6, 0, 9); g.bezierCurveTo(-6, 6, -8, -3, 0, -8); g.fill()
        g.fillStyle = '#ff7a1a'; g.beginPath(); g.arc(12, 1, 2.3, 0, 7); g.fill(); g.restore()
      }
      // çukurun iç gölgesi
      g.fillStyle = rad(g, 14, 18, 26, 62, '#fffdf9', [.72, '#f3efe8'], [.93, '#ddd6cc'], '#c8c0b4'); g.beginPath(); g.arc(0, 0, 57, 0, 7); g.fill()
      g.strokeStyle = '#2b4fb0'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.stroke()
      g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 77, 3.55, 4.35); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 45, .35, 1.15); g.stroke()
    },
  }],
  hit: [{ do: 'burst', p: 'toz', n: 7, col: ['#ffffff', '#e8dcc8'] }],
  end: [{ do: 'burst', p: 'toz', n: 26, col: ['#ffffff', '#e8dcc8'] }, { do: 'spin' }],
}

/* ---------- 2 cam bardak ---------- */
const bT = 47, bB = 36, bH = 68
const bardakYan: V[] = [[-bB, bH - 18], [-bT, -bH], ...Array.from({ length: 13 }, (_, i) => { const a = Math.PI + (i / 12) * Math.PI; return [Math.cos(a) * bT, -bH + Math.sin(a) * 9] as V }), [bB, bH - 18]]
const bardak: ItemDef = {
  id: 'bardak', ad: 'Cam bardak', kategori: 'Mutfak', malzeme: 'cam', kg: .3, dayanim: 2, ses: 'cam',
  imza: 'Önce tınlar, sonra küçük parçalara dağılır. Dibi bütün kalıp yuvarlanır.', son: 'shatter', onerilen: 'cekic',
  parts: [{
    id: 'ana', poly: bardakYan, thick: 4, cut: '#b9fff0',
    draw(g) {
      flood(g, lin(g, -48, 0, 48, 0, 'rgba(214,250,255,.5)', [.16, 'rgba(160,214,226,.2)'], [.5, 'rgba(190,232,240,.13)'], [.84, 'rgba(140,196,212,.26)'], 'rgba(206,248,255,.55)'))
      g.fillStyle = 'rgba(220,250,255,.2)'; g.beginPath(); g.ellipse(0, -bH, bT, 9, 0, 0, 7); g.fill()
      g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2.6; g.beginPath(); g.ellipse(0, -bH, bT - 1.2, 8, 0, 0, 7); g.stroke()
      line(g, 'rgba(255,255,255,.75)', 2.4, -bT + 1.4, -bH, -bB + 1.4, bH); line(g, 'rgba(225,250,255,.7)', 2.4, bT - 1.4, -bH, bB - 1.4, bH)
      g.fillStyle = 'rgba(255,255,255,.62)'; g.beginPath(); g.moveTo(-34, -50); g.lineTo(-24, -49); g.lineTo(-20, 38); g.lineTo(-27, 38); g.fill()
      g.fillStyle = 'rgba(255,255,255,.34)'; g.beginPath(); g.moveTo(-19, -49); g.lineTo(-15, -49); g.lineTo(-13, 38); g.lineTo(-16, 38); g.fill()
      g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(33, -44); g.lineTo(37, -44); g.lineTo(30, 30); g.lineTo(28, 30); g.fill()
    },
  }, {
    id: 'dip', tag: 'dip', z: 1, thick: 5, cut: '#b9fff0', poly: [[-bB, bH - 19], [bB, bH - 19], [bB - 3, bH - 3], [bB - 8, bH + 2], [-bB + 8, bH + 2], [-bB + 3, bH - 3]], solid: true,
    draw(g) {
      flood(g, lin(g, 0, 48, 0, 70, 'rgba(226,255,252,.72)', [.35, 'rgba(120,196,204,.5)'], [.7, 'rgba(210,255,250,.8)'], 'rgba(120,190,200,.7)'))
      g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, bH - 17, bB - 2, 4.5, 0, 0, 7); g.stroke()
      line(g, 'rgba(255,255,255,.9)', 2.4, -24, bH - 5, -6, bH - 4); line(g, 'rgba(255,255,255,.6)', 1.6, 6, bH - 6, 22, bH - 6)
    },
  }],
  hit: [{ do: 'burst', p: 'cam', n: 4, speed: .6 }],
  end: [{ do: 'burst', p: 'cam', n: 40, speed: 1.2 }],
}

/* ---------- 3 plastik saklama kabı ---------- */
const kap: ItemDef = {
  id: 'kap', ad: 'Plastik saklama kabı', kategori: 'Mutfak', malzeme: 'plastik', kg: .35, dayanim: 4, ses: 'plastik',
  imza: 'Göçüp geri atar. Sonunda kapağı fırlar, köşesi çatlar.', son: 'shatter', onerilen: 'lastik', cell: 13,
  parts: [{
    id: 'ana', poly: rr(168, 92, [5, 5, 24, 24], -84, -38).map(v => [v[0] * (1 - (v[1] + 38) / 92 * .1), v[1]] as V), thick: 3, cut: '#d9fffb', solid: true, frac: { style: 'star', k: [3, 3], sub: 1, rough: .3, min: 500 },
    draw(g) {
      flood(g, lin(g, -84, -30, 84, 50, 'rgba(150,244,238,.86)', [.45, 'rgba(56,196,198,.74)'], 'rgba(22,132,148,.86)'))
      g.fillStyle = 'rgba(8,84,98,.28)'; box(g, -66, -22, 132, 66, 16); g.fill()
      g.fillStyle = 'rgba(200,255,250,.2)'; box(g, -60, -30, 120, 62, 14); g.fill()
      for (let i = 0; i < 4; i++) line(g, 'rgba(230,255,252,.55)', 1.4, 48, 30 - i * 15, 60, 30 - i * 15)
      g.fillStyle = 'rgba(255,255,255,.72)'; box(g, -70, -24, 9, 54, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.42)'; box(g, -56, -24, 4, 40, 2); g.fill()
      line(g, 'rgba(255,255,255,.6)', 2, -60, 49, 40, 49)
    },
  }, {
    id: 'kapak', tag: 'kapak', at: [0, -47], z: 2, side: 9, thick: 5, cut: '#ffc79a', poly: rr(186, 20, 7), solid: true, frac: { style: 'split', k: [1, 1], min: 300 },
    draw(g) { flood(g, lin(g, 0, -10, 0, 10, '#ffb277', '#ff7a1a', '#cf5204')); line(g, 'rgba(255,235,214,.9)', 2.4, -82, -5, 50, -5); line(g, 'rgba(120,40,0,.4)', 2, -86, 4, 86, 4) },
  }, ...[-1, 1].map((s, i): PartDef => ({
    id: 'mandal' + i, tag: 'mandal', at: [s * 86, -36], z: 3, side: 4, thick: 4, cut: '#ffc79a', poly: rr(14, 34, 4),
    draw(g) { flood(g, lin(g, -7, 0, 7, 0, '#ff9c55', '#e8630b')); line(g, 'rgba(120,40,0,.5)', 1.6, -4, 8, 4, 8); line(g, 'rgba(255,230,205,.8)', 1.6, -4, -10, -4, 4) },
  }))],
  hit: [{ do: 'white', r: 20 }],
  stages: [{ at: 1.8, acts: [{ do: 'detach', tag: 'mandal', n: [1, 1], near: 400, pop: 1 }] }, { at: 2.8, acts: [{ do: 'detach', tag: 'mandal', pop: 1 }, { do: 'detach', tag: 'kapak', pop: 1.9 }] }],
  end: [{ do: 'burst', p: 'kirinti', n: 12, col: ['#7de8e3', '#c9fffb', '#2aa9b0'] }],
}

/* ---------- 4 ahşap sandalye ---------- */
const bacak = (id: string, x: number, y0: number, y1: number, back: boolean, z: number): PartDef => ({
  id, tag: 'ayak', at: [x, (y0 + y1) / 2], z, side: 6, thick: 6, cut: '#efc18a', solid: true, frac: { style: 'grain', k: [2, 2], sub: 1, rough: .9, step: 6, min: 60 },
  poly: [[-6.5, -(y1 - y0) / 2], [6.5, -(y1 - y0) / 2], [4.6, (y1 - y0) / 2], [-4.6, (y1 - y0) / 2]],
  draw(g) { wood(g, 13, y1 - y0, true, back ? '#a56a34' : '#c98a4b', back ? '#7d4a1f' : '#a9682f', x + 90) },
})
const cita = (id: string, y: number, h: number, w: number, tag: string): PartDef => ({
  id, tag, at: [3, y], z: -1, side: 5, thick: 5, cut: '#efc18a', solid: true, frac: { style: 'grain', axis: 0, k: [1, 2], sub: 2, rough: .9, step: 6, min: 50 },
  poly: tag === 'baslik' ? smooth([[-w / 2, -h / 2 + 5], [-w / 5, -h / 2 - 3], [w / 5, -h / 2 - 3], [w / 2, -h / 2 + 5], [w / 2, h / 2], [0, h / 2 + 3], [-w / 2, h / 2]], 4) : rr(w, h, 2), draw(g) { wood(g, w, h + 6, false, '#c98a4b', '#a9682f', Math.abs(y) + 3) },
})
const sandalye: ItemDef = {
  id: 'sandalye', ad: 'Ahşap sandalye', kategori: 'Ev ve salon', malzeme: 'ahsap', kg: 2.2, dayanim: 5, ses: 'ahsap',
  imza: 'Ayakları tek tek kopar, sırtlığı kıymıklanarak ayrılır.', son: 'shatter', onerilen: 'tokmak',
  parts: [{
    id: 'ana', z: 1, side: 0, thick: 8, cut: '#efc18a', solid: true, poly: [[-52, 0], [58, 0], [68, 18], [68, 30], [-64, 30], [-64, 18]], frac: { style: 'grain', axis: 0, k: [1, 1], sub: 3, rough: .9, step: 7, min: 150 },
    draw(g) {
      g.save(); g.translate(2, 9); wood(g, 140, 20, false, '#dba063', '#c98a4b', 11); g.restore()
      g.fillStyle = lin(g, 0, 18, 0, 31, '#b87637', '#8a5222'); g.fillRect(-90, 18, 200, 40); line(g, 'rgba(255,222,176,.85)', 1.6, -64, 18.6, 68, 18.6)
      g.fillStyle = 'rgba(80,38,8,.16)'; g.beginPath(); g.ellipse(4, 9, 36, 5.5, 0, 0, 7); g.fill()
    },
  }, bacak('ao1', -55, 28, 112, false, 2), bacak('ao2', 58, 28, 112, false, 2), bacak('aa1', -40, 24, 98, true, -3), bacak('aa2', 47, 24, 98, true, -3),
  ...[-46, 52].map((x, i): PartDef => ({ id: 'dik' + i, tag: 'dikme', at: [x, -58], z: -2, side: 6, thick: 6, cut: '#efc18a', solid: true, frac: { style: 'grain', k: [2, 2], sub: 1, rough: .9, step: 6, min: 60 }, poly: [[-4.5, -62], [4.5, -62], [6.5, 62], [-6.5, 62]], draw(g) { wood(g, 13, 124, true, '#b87637', '#8a5222', i + 31) } })),
  cita('c1', -38, 11, 92, 'cita'), cita('c2', -64, 11, 92, 'cita'), cita('bas', -100, 24, 116, 'baslik')],
  hit: [{ do: 'burst', p: 'kiymik', n: 9 }],
  stages: [
    { at: .9, acts: [{ do: 'detach', tag: 'cita', n: [1, 1], near: 400, pop: .6 }] },
    { at: 1.8, acts: [{ do: 'detach', tag: 'ayak', n: [1, 1], near: 400, pop: .7 }] },
    { at: 2.7, acts: [{ do: 'detach', tag: 'ayak', n: [1, 1], near: 400, pop: .7 }, { do: 'detach', tag: 'cita', n: [1, 1], pop: .5 }] },
    { at: 3.7, acts: [{ do: 'detach', tag: 'ayak', n: [1, 1], pop: .7 }, { do: 'shatter', tag: 'baslik' }, { do: 'burst', p: 'kiymik', n: 16 }] },
  ],
  end: [{ do: 'shatter', tag: 'dikme' }, { do: 'burst', p: 'kiymik', n: 30 }, { do: 'burst', p: 'toz', n: 10, col: ['#d9b080'] }],
}

/* ---------- 5 karton koli ---------- */
const koli: ItemDef = {
  id: 'koli', ad: 'Karton koli', kategori: 'Kâğıt ve ambalaj', malzeme: 'karton', kg: .8, dayanim: 4, ses: 'karton', cell: 11,
  imza: 'Köşeleri çöker, akordeon gibi katlanır, bandı yırtılır.', son: 'wreck', onerilen: 'pres',
  parts: [{
    id: 'ana', solid: true, side: 74, thick: 4, cut: '#e3c090', poly: rr(168, 128, 1), frac: { style: 'split', k: [2, 3], sub: 1, rough: .85, step: 6, min: 900 },
    draw(g) {
      flood(g, lin(g, -84, -64, 84, 64, '#dcb07a', '#cf9f66', '#b98750'))
      const f = rnd(3); for (let i = 0; i < 60; i++) line(g, f() > .5 ? 'rgba(120,76,32,.12)' : 'rgba(255,232,196,.16)', .7, -84, -64 + f() * 128, 84, -64 + f() * 128)
      specks(g, 90, -84, -64, 168, 128, .3, .9, 'rgba(110,66,26,.3)', 9)
      line(g, 'rgba(96,56,20,.5)', 1.6, 0, 6, 0, 64)
      // baskı: yukarı okları ve kırılacak eşya işareti
      g.strokeStyle = g.fillStyle = 'rgba(70,40,18,.78)'
      for (const x of [-60, -42]) { g.beginPath(); g.moveTo(x, 18); g.lineTo(x + 7, 28); g.lineTo(x + 2.4, 28); g.lineTo(x + 2.4, 44); g.lineTo(x - 2.4, 44); g.lineTo(x - 2.4, 28); g.lineTo(x - 7, 28); g.fill() }
      g.fillRect(-70, 48, 38, 3); g.lineWidth = 3; g.beginPath(); g.moveTo(44, 20); g.lineTo(66, 20); g.bezierCurveTo(66, 34, 60, 36, 55, 36); g.bezierCurveTo(50, 36, 44, 34, 44, 20); g.moveTo(55, 36); g.lineTo(55, 47); g.moveTo(47, 49); g.lineTo(63, 49); g.stroke()
      g.fillStyle = '#f3ead9'; g.fillRect(26, -40, 44, 30); g.fillStyle = '#3a3a40'; for (let i = 0, x = 30; x < 65; i++) { const w = 1 + ((i * 7) % 4) * .8; g.fillRect(x, -36, w, 15); x += w + 1.7 } g.fillRect(30, -17, 24, 2.4)
    },
  }, {
    id: 'bant', tag: 'bant', at: [0, -36], z: 1, side: 74, topOnly: true, thick: 0, cut: '#e8d9a8', poly: rr(30, 56, 0),
    draw(g) { flood(g, lin(g, -15, 0, 15, 0, '#f0dfae', '#e2ca8b', '#d3b873')); line(g, 'rgba(255,255,255,.7)', 2.4, -9, -28, -9, 24); for (let i = 0; i < 8; i++) line(g, 'rgba(255,250,225,.4)', 1, -15, -24 + i * 7, 15, -26 + i * 7) },
  }],
  hit: [{ do: 'dent', dep: 9, sig: 24, push: 1 }, { do: 'burst', p: 'lif', n: 4 }],
  stages: [
    { at: 1.7, acts: [{ do: 'accordion', amt: .2 }, { do: 'shatter', tag: 'bant' }, { do: 'sound', id: 'yirt' }] },
    { at: 2.7, acts: [{ do: 'accordion', amt: .26 }] },
  ],
  end: [{ do: 'accordion', amt: .4 }, { do: 'burst', p: 'toz', n: 16, col: ['#cba878'], spread: 1.4 }, { do: 'burst', p: 'lif', n: 14 }],
}

/* ---------- 6 tost makinesi ---------- */
const dilim = (id: string, x: number): PartDef => ({
  id, tag: 'ekmek', hidden: true, at: [x, -74], z: -1, mat: 'yiyecek', side: 9, thick: 9, cut: '#f1d09a', kg: .12, frac: { style: 'split', k: [1, 2], rough: .6, min: 260 },
  poly: smooth([[-27, -14], [-26, -26], [-13, -31], [0, -28], [13, -31], [26, -26], [27, -14], [24, 0], [25, 26], [0, 28], [-25, 26], [-24, 0]], 4),
  draw(g) { flood(g, '#9c5a22'); g.save(); g.scale(.86, .86); path(g, this.poly); g.restore(); g.fillStyle = rad(g, -4, -6, 2, 40, '#f6d49a', '#e4ad66', '#b8732f'); g.fill(); specks(g, 34, -20, -24, 40, 46, .6, 1.8, 'rgba(140,78,26,.45)', 21 + x) },
})
const tost: ItemDef = {
  id: 'tost', ad: 'Tost makinesi', kategori: 'Mutfak', malzeme: 'metal', kg: 2.6, dayanim: 6, ses: 'metal', cell: 11,
  imza: 'Her darbede göçer, dördüncüde iki dilim ekmek fırlar, sonda ızgarası çıkar.', son: 'wreck', onerilen: 'cekic',
  parts: [{
    id: 'ana', solid: true, side: 58, thick: 4, cut: '#c3ccd6', poly: rr(186, 118, [34, 34, 12, 12]),
    draw(g) {
      flood(g, lin(g, 0, -59, 0, 59, '#f4f8fb', [.1, '#cfd8e0'], [.3, '#eef3f7'], [.46, '#8d99a6'], [.52, '#6b7683'], [.6, '#b7c1cb'], [.86, '#dfe6ec'], '#7d8894'))
      g.fillStyle = lin(g, -93, 0, 93, 0, 'rgba(255,255,255,.55)', [.12, 'rgba(255,255,255,0)'], [.85, 'rgba(20,28,40,0)'], 'rgba(20,28,40,.42)'); g.fillRect(-93, -59, 186, 118)
      g.fillStyle = '#22262d'; g.fillRect(-93, 42, 186, 20); line(g, 'rgba(255,255,255,.35)', 1.4, -90, 42.6, 90, 42.6)
      g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-46, -34, 26, 5, -.12, 0, 7); g.fill()
      rim(g, this.poly, 'rgba(255,255,255,.8)', 'rgba(30,40,56,.5)', 3)
      for (let i = 0; i < 3; i++) { g.fillStyle = i === 1 ? '#ff7a1a' : '#5d6773'; g.beginPath(); g.arc(-66 + i * 12, 22, 3, 0, 7); g.fill() }
    },
  }, { id: 'yuva', tag: 'yuva', at: [12, -73], z: 1, poly: [[-68, 8], [-60, -7], [66, -7], [58, 8]], draw(g) { flood(g, '#20242a'); g.fillStyle = lin(g, 0, -7, 0, 8, '#0c0e11', '#3a2013'); g.fill(); for (const y of [-3.4, 3.6]) { g.fillStyle = '#050607'; g.beginPath(); g.ellipse(-1, y, 52, 2.5, 0, 0, 7); g.fill() } line(g, 'rgba(255,255,255,.65)', 1.2, -66, 7.2, 57, 7.2) } },
  { id: 'dugme', tag: 'dugme', at: [54, 14], z: 2, mat: 'plastik', side: 7, thick: 6, cut: '#3a3f47', poly: circ(15, 24), draw(g) { flood(g, rad(g, -5, -6, 1, 20, '#5b636e', '#2c3138', '#15181c')); line(g, '#ff7a1a', 3, 0, -3, 0, -11) } },
  { id: 'kol', tag: 'kol', at: [92, -14], z: 2, mat: 'plastik', side: 6, thick: 6, cut: '#3a3f47', poly: rr(24, 13, 5), draw(g) { flood(g, lin(g, 0, -7, 0, 7, '#59616c', '#1d2126')); line(g, 'rgba(255,255,255,.5)', 1.6, -7, -3.4, 7, -3.4) } },
  ...[-64, 64].map((x, i): PartDef => ({ id: 'tak' + i, tag: 'tak', at: [x, 62], z: -1, mat: 'lastik', solid: true, thick: 4, cut: '#111', poly: rr(26, 9, 3), draw(g) { flood(g, '#131518') } })),
  dilim('ek1', -26), dilim('ek2', 34),
  { id: 'izgara', tag: 'izgara', hidden: true, at: [4, 0], z: 3, side: 5, thick: 4, cut: '#a7b0ba', kg: .4, poly: rr(132, 62, 4), draw(g) { flood(g, 'rgba(40,20,10,.55)'); g.fillStyle = rad(g, 0, 0, 4, 76, 'rgba(255,150,50,.95)', 'rgba(255,84,16,.55)', 'rgba(80,20,0,.3)'); g.fillRect(-70, -34, 140, 68); for (let i = -60; i <= 60; i += 12) line(g, '#d8dfe6', 2.6, i, -30, i, 30); for (const y of [-29, 0, 29]) line(g, '#eef2f6', 3, -64, y, 64, y) } }],
  ropes: [{ from: [-88, 40], n: 15, seg: 8, w: 5, col: '#24282f', dir: [-1, .2], plug: '#3a4049' }],
  hit: [{ do: 'dent', dep: 20, sig: 21, push: 1 }, { do: 'burst', p: 'kivilcim', n: 7 }],
  stages: [
    { at: 2.7, acts: [{ do: 'detach', tag: 'dugme', pop: 1.1 }] },
    { at: 3.6, acts: [{ do: 'detach', tag: 'ekmek', pop: 2.7 }, { do: 'sound', id: 'yay' }, { do: 'burst', p: 'kirinti', n: 16, col: ['#b8732f', '#8a4c18'], up: 1.4, at: [12, -76] }] },
    { at: 4.7, acts: [{ do: 'detach', tag: 'kol', pop: .9 }, { do: 'detach', tag: 'tak', n: [1, 1], pop: .4 }] },
  ],
  end: [{ do: 'detach', tag: 'izgara', pop: 1.2 }, { do: 'burst', p: 'kivilcim', n: 26, speed: 1.3 }, { do: 'hide', tag: 'yuva' }, { do: 'dent', dep: 30, sig: 46, push: 1.7 }, { do: 'ropeoff' }],
}

/* ---------- 7 yastık ---------- */
const yP: V[] = smooth([[-96, -62], [-50, -57], [0, -60], [50, -57], [96, -62], [90, -30], [93, 0], [90, 32], [96, 62], [50, 57], [0, 61], [-50, 57], [-96, 62], [-90, 32], [-93, 0], [-90, -30]], 4)
const yastik: ItemDef = {
  id: 'yastik', ad: 'Yastık', kategori: 'Ev ve salon', malzeme: 'kumas', kg: .7, dayanim: 5, ses: 'kumas', cell: 15,
  imza: 'Çöküp kabarır. Dikişi açılınca tüyler havada süzülür.', son: 'shatter', onerilen: 'tokmak',
  parts: [{
    id: 'ana', solid: true, poly: yP, thick: 13, cut: '#fbf8f0', frac: { style: 'split', axis: 1.35, k: [1, 1], sub: 1, rough: .5, step: 9, min: 2600 },
    draw(g) {
      flood(g, rad(g, -36, -30, 8, 150, '#8f90ff', '#6162e6', '#3a378f'))
      g.save(); g.globalAlpha = .5; for (let i = -7; i < 8; i++) { g.strokeStyle = i % 2 ? '#a9abff' : '#5151cf'; g.lineWidth = 3; g.beginPath(); g.moveTo(i * 24 - 60, -70); g.quadraticCurveTo(i * 24 + 6, 0, i * 24 + 60, 70); g.stroke() } g.restore()
      for (const [x, y, a] of [[-78, -46, .6], [78, -46, 2.5], [-78, 46, -.6], [78, 46, -2.5]]) for (let k = -1; k < 2; k++) { g.strokeStyle = 'rgba(30,26,92,.42)'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a + k * .35) * 26, y + Math.sin(a + k * .35) * 22); g.stroke() }
      g.fillStyle = rad(g, -30, -30, 4, 66, 'rgba(255,255,255,.36)', 'rgba(255,255,255,0)'); g.fillRect(-100, -70, 200, 140)
      rim(g, yP, 'rgba(240,238,255,.9)', 'rgba(26,20,84,.55)', 4); g.strokeStyle = '#f3ecdc'; g.lineWidth = 7; path(g, yP); g.stroke(); g.setLineDash([3, 4]); g.strokeStyle = '#b9ae98'; g.lineWidth = 1.2; g.stroke(); g.setLineDash([])
    },
  }, { id: 'dolgu', tag: 'dolgu', hidden: true, at: [70, 4], z: 1, carry: 1, poly: smooth([[-7, -44], [6, -40], [16, -28], [13, -14], [22, -2], [14, 12], [18, 26], [6, 38], [-6, 42], [-1, 20], [-8, 0], [-1, -22]], 4), draw(g) { flood(g, rad(g, -2, -12, 2, 50, '#ffffff', '#f3f0e8', '#cfc9bd')); const f = rnd(8); for (let i = 0; i < 26; i++) { g.strokeStyle = f() > .5 ? 'rgba(170,160,145,.4)' : 'rgba(255,255,255,.9)'; g.lineWidth = 1.6; g.beginPath(); g.arc(-10 + f() * 28, -42 + f() * 84, 3 + f() * 6, f() * 6, f() * 6 + 2); g.stroke() } } }],
  hit: [{ do: 'burst', p: 'toz', n: 4, col: ['#d9d8ff'] }],
  stages: [{ at: 1.8, acts: [{ do: 'show', tag: 'dolgu' }, { do: 'sound', id: 'yirt' }, { do: 'burst', p: 'tuy', n: 14, at: [76, 0] }] }, { at: 2.8, acts: [{ do: 'burst', p: 'tuy', n: 16, at: [70, 0] }] }, { at: 3.8, acts: [{ do: 'burst', p: 'tuy', n: 22 }] }],
  end: [{ do: 'sound', id: 'yirt' }, { do: 'burst', p: 'tuy', n: 60, up: 1.2, spread: 1.5 }],
}

/* ---------- 8 sünger blok ---------- */
const sunger: ItemDef = {
  id: 'sunger', ad: 'Sünger blok', kategori: 'Atölye', malzeme: 'sunger', kg: .3, dayanim: 7, ses: 'sunger', cell: 12,
  imza: 'Dibine kadar ezilir, iki saniyede kabarır, yırtılınca gözenekli kenarı görünür.', son: 'shatter', onerilen: 'pres',
  parts: [{
    id: 'ana', solid: true, side: 56, thick: 40, cut: '#f0bb3c', poly: rr(172, 96, 7),
    draw(g) {
      flood(g, lin(g, -86, -48, 70, 60, '#ffe07a', '#f8c743', '#dd9f22')); const f = rnd(12)
      for (let i = 0; i < 230; i++) { const x = -86 + f() * 172, y = -48 + f() * 96, r = 1 + f() * f() * 5; g.fillStyle = `rgba(150,92,10,${.28 + f() * .3})`; g.beginPath(); g.ellipse(x, y, r, r * (.6 + f() * .4), f() * 3, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,243,190,.6)'; g.lineWidth = .8; g.beginPath(); g.arc(x, y + .6, r, .3, 2.6); g.stroke() }
    },
  }],
  hit: [{ do: 'burst', p: 'kirinti', n: 3, col: ['#f3c64a', '#e2a92a'] }],
  end: [{ do: 'sound', id: 'yirt' }, { do: 'burst', p: 'kirinti', n: 34, col: ['#ffe07a', '#f3c64a', '#d79a1f'] }],
}

/* ---------- 9 domates ---------- */
const dP: V[] = smooth([[0, -47], [26, -55], [54, -42], [66, -8], [58, 28], [32, 50], [0, 54], [-32, 50], [-58, 28], [-66, -8], [-54, -42], [-26, -55]], 5)
const domates: ItemDef = {
  id: 'domates', ad: 'Domates', kategori: 'Yiyecekler', malzeme: 'yiyecek', kg: .3, dayanim: 2, ses: 'yiyecek', cell: 12,
  imza: 'Gerilir, patlayınca suyu ve çekirdeği fışkırır, kabuğu buruşuk kalır.', son: 'wreck', onerilen: 'tokmak',
  parts: [{
    id: 'ana', solid: true, poly: dP,
    draw(g) {
      flood(g, rad(g, -22, -26, 4, 104, '#ff8a63', [.22, '#f8462c'], [.65, '#d9241c'], '#8d0f16'))
      for (const x of [-38, 0, 36]) { g.strokeStyle = 'rgba(120,8,14,.13)'; g.lineWidth = 9; g.beginPath(); g.moveTo(x * .2, -46); g.quadraticCurveTo(x * 1.5, 0, x * .5, 52); g.stroke() }
      g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-30, -26, 13, 7, -.7, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-44, -8, 4, 7, .3, 0, 7); g.fill()
      g.strokeStyle = 'rgba(255,150,110,.5)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 50, .5, 1.3); g.stroke()
    },
  }, { id: 'sap', tag: 'sap', at: [0, -45], z: 1, mat: 'karton', thick: 0, poly: [[-3, -16], [4, -17], [5, -4], [26, -10], [14, 2], [30, 13], [8, 7], [2, 20], [-5, 7], [-28, 14], [-13, 2], [-25, -9], [-5, -4]], draw(g) { flood(g, lin(g, -24, -14, 24, 18, '#8fd14f', '#4e9a2c', '#2d6b1c')) } },
  { id: 'kabuk', tag: 'kabuk', hidden: true, solid: true, at: [0, 40], z: 0, poly: smooth([[-70, 11], [-58, 3], [-44, 6], [-30, -5], [-16, 2], [2, -9], [15, 0], [33, -4], [48, 5], [68, 10], [54, 14], [-56, 14]], 4), draw(g) { flood(g, lin(g, 0, -14, 0, 14, '#ff6a47', '#d9241c', '#980f16')); for (let i = -6; i < 7; i++) { line(g, 'rgba(110,4,12,.32)', 3, i * 13 + (i % 3) * 3, 12, i * 11 + 6, -8); if (i % 2) line(g, 'rgba(255,190,160,.6)', 1.6, i * 13 - 4, 6, i * 11 + 2, -5) } } },
  ...[0, 1, 2].map((i): PartDef => ({ id: 'et' + i, tag: 'et', hidden: true, at: [-26 + i * 26, 4], z: 1, kg: .05, poly: smooth([[-15, -6], [-4, -14], [12, -10], [16, 4], [6, 13], [-11, 11]], 4), draw(g) { flood(g, rad(g, -4, -5, 1, 20, '#ffa07c', '#f0503a', '#c22a1e')); specks(g, 5, -9, -7, 18, 14, 1.4, 2.2, '#ffe39a', 5 + i) } }))],
  stages: [{ at: .9, acts: [{ do: 'burst', p: 'damla', n: 8, col: ['#ff5a3c', '#ff8a5c'] }, { do: 'stain', col: '#d9341f', size: 18 }, { do: 'detach', tag: 'sap', pop: .8 }] }],
  end: [{ do: 'hide', tag: 'ana' }, { do: 'show', tag: 'kabuk' }, { do: 'detach', tag: 'sap', pop: 1.5 }, { do: 'detach', tag: 'et', pop: 1 }, { do: 'burst', p: 'damla', n: 60, speed: 1.35, col: ['#ff4a2c', '#ff7a4c', '#e02c1c'] }, { do: 'burst', p: 'cekirdek', n: 24, speed: 1.1, col: ['#ffe39a', '#f6d070'] }, { do: 'stain', col: '#d9341f', size: 120 }, { do: 'sound', id: 'patla' }],
}

/* ---------- 10 jöle küpü ---------- */
const jole: ItemDef = {
  id: 'jole', ad: 'Jöle küpü', kategori: 'Sıra dışı', malzeme: 'jole', kg: .6, dayanim: 1, ses: 'jole', cell: 11,
  imza: 'Böldükçe küçük küpler de aynı şekilde sallanır.', son: 'shatter', onerilen: 'kesici',
  parts: [{
    id: 'ana', solid: true, side: 62, thick: 50, cut: '#ff5f9e', frac: { style: 'split', axis: Math.PI / 2, k: [1, 1], rough: .06, min: 900 }, poly: rr(138, 128, 13),
    draw(g) {
      flood(g, lin(g, -69, -64, 60, 70, 'rgba(255,140,186,.88)', [.4, 'rgba(255,62,132,.82)'], 'rgba(190,14,92,.92)'))
      g.fillStyle = rad(g, 26, 34, 4, 70, 'rgba(255,196,214,.62)', 'rgba(255,120,170,0)'); g.fillRect(-70, -70, 140, 140)
      const f = rnd(4); for (let i = 0; i < 13; i++) { const x = -52 + f() * 104, y = -46 + f() * 96, r = 1.4 + f() * 3.4; g.fillStyle = 'rgba(255,214,228,.42)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(x - r * .3, y - r * .3, r * .35, 0, 7); g.fill() }
      rim(g, this.poly, 'rgba(255,240,247,.95)', 'rgba(130,0,62,.5)', 4)
      g.fillStyle = 'rgba(255,255,255,.82)'; box(g, -56, -52, 44, 9, 5); g.fill(); box(g, -56, -38, 9, 22, 5); g.fill()
    },
  }],
  hit: [{ do: 'burst', p: 'damla', n: 4, col: ['#ff6aa6'] }],
  end: [{ do: 'burst', p: 'damla', n: 12, col: ['#ff6aa6', '#ff9cc4'] }],
}

/* ---------- 11 eski klavye ---------- */
const harf = ['1234567890*-', 'QWERTYUIOPĞÜ', 'ASDFGHJKLŞİ,', '<ZXCVBNMÖÇ.']
const tuslar: PartDef[] = []
harf.forEach((r, j) => {
  const off = [-116, -110, -105, -112][j]; const row = [...r]
  const key = (id: string, x: number, w: number, t: string, col = '#efe6d2', ink = '#4b4538'): PartDef => ({ id, tag: 'tus', at: [x, -27 + j * 18.5], z: 2 + j * .1, side: 9, thick: 9, cut: '#cfc4ab', carry: .72, kg: .02, poly: rr(w, 15.6, 2.6), draw(g) { flood(g, lin(g, 0, -8, 0, 8, '#fffaf0', col, '#cdc2a8')); g.fillStyle = 'rgba(255,255,255,.5)'; box(g, -w / 2 + 2, -6.2, w - 4, 10, 2); g.fill(); g.fillStyle = ink; g.font = '700 8.4px Onest Variable, Arial'; g.textAlign = 'center'; g.fillText(t, 0, 2.6) } })
  row.forEach((c, i) => tuslar.push(key(`t${j}_${i}`, off + 14 + i * 18.4, 16.4, c)))
  const lw = off + 14 - 8.2 + 131 - 1.6; if (lw > 7) tuslar.push(key(`t${j}_l`, -131 + lw / 2, lw, '', '#b9b19c'))
  const end = off + 14 + row.length * 18.4 - 9.2 + 1, w = 133 - end; if (w > 12) tuslar.push(key(`t${j}_s`, end + w / 2, w - 1.6, j === 2 ? '↵' : '', j === 2 ? '#ff7a1a' : '#b9b19c', j === 2 ? '#3a1600' : '#4b4538'))
})
for (const [i, x, w] of [[0, -112, 26], [1, -82, 26], [2, -4, 118], [3, 73, 26], [4, 106, 34]] as const) tuslar.push({ id: 'b' + i, tag: 'tus', at: [x, 47], z: 2.5, side: 9, thick: 9, cut: '#cfc4ab', carry: .72, kg: .03, poly: rr(w, 15.6, 2.6), draw(g) { flood(g, lin(g, 0, -8, 0, 8, '#fffaf0', i === 2 ? '#efe6d2' : '#b9b19c', '#a79d86')); g.fillStyle = 'rgba(255,255,255,.4)'; box(g, -w / 2 + 2, -6.2, w - 4, 10, 2); g.fill() } })
const klavye: ItemDef = {
  id: 'klavye', ad: 'Eski klavye', kategori: 'Elektronik', malzeme: 'plastik', kg: 1.1, dayanim: 4, ses: 'plastik', cell: 17,
  imza: 'Vurulan bölgenin tuşları fırlar, sonda gövdesi bükülüp ikiye ayrılır.', son: 'shatter', onerilen: 'cekic',
  parts: [{
    id: 'ana', solid: true, side: 22, thick: 12, cut: '#cbbf9f', poly: rr(286, 122, 9), frac: { style: 'split', axis: Math.PI / 2, k: [1, 1], rough: .5, step: 9, min: 1500 },
    draw(g) {
      flood(g, lin(g, 0, -60, 0, 60, '#e9dfc6', '#d6caab', '#b7a985')); rim(g, this.poly, 'rgba(255,252,240,.9)', 'rgba(90,76,44,.5)', 3)
      g.fillStyle = '#5a5342'; box(g, -132, -37, 264, 96, 5); g.fill(); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(-132, -37, 264, 5)
      // tuşların altındaki lastik yuvalar
      for (const k of tuslar) { const [x, y] = k.at!; g.fillStyle = '#3d382c'; box(g, x - 5, y - 4.5, 10, 9, 2); g.fill(); g.fillStyle = '#c9bd9c'; g.beginPath(); g.arc(x, y, 2.5, 0, 7); g.fill() }
      for (let i = 0; i < 3; i++) { g.fillStyle = i ? '#4e7a3c' : '#9dff6a'; box(g, 88 + i * 13, -51, 8, 4, 1.5); g.fill() }
      for (let i = 0; i < 9; i++) line(g, 'rgba(90,76,44,.35)', 1.6, -124 + i * 6, -53, -124 + i * 6, -45)
    },
  }, ...tuslar],
  ropes: [{ from: [-60, -62], n: 17, seg: 8, w: 5, col: '#cabd9c', dir: [-1, -.8], plug: '#8d8468' }],
  soft: { squash: .8, give: 7, plastic: .3 },
  hit: [{ do: 'detach', tag: 'tus', n: [6, 10], near: 52, pop: 1.25 }],
  stages: [{ at: 2.8, acts: [{ do: 'detach', tag: 'tus', n: [5, 8], pop: .9 }] }],
  end: [{ do: 'detach', tag: 'tus', n: [9, 14], pop: 1.3 }, { do: 'detach', tag: 'tus', n: [1, 1], pop: 2.6, last: true }, { do: 'burst', p: 'kirinti', n: 14, col: ['#d6caab', '#5a5342'] }],
}

/* ---------- 12 oyuncak araba ---------- */
const aP: V[] = smooth([[-104, 6], [-100, -10], [-76, -18], [-52, -22], [-32, -48], [-10, -54], [22, -54], [44, -44], [58, -22], [88, -17], [104, -6], [106, 14], [98, 22], [0, 24], [-98, 22]], 4)
const teker = (id: string, x: number): PartDef => ({
  id, tag: 'teker', at: [x, 24], z: 4, axle: true, mat: 'lastik', thick: 5, side: 6, cut: '#0d0e10', kg: .16, poly: circ(23, 28),
  draw(g) { flood(g, rad(g, -7, -8, 4, 30, '#4a4e56', '#1e2024', '#0c0d0f')); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1.4; for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283; g.beginPath(); g.moveTo(Math.cos(a) * 19, Math.sin(a) * 19); g.lineTo(Math.cos(a) * 24, Math.sin(a) * 24); g.stroke() } g.fillStyle = rad(g, -4, -5, 1, 15, '#ffffff', '#cdd5dd', '#7d8792'); g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill(); g.fillStyle = '#3a4049'; for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; g.beginPath(); g.arc(Math.cos(a) * 7.6, Math.sin(a) * 7.6, 2.6, 0, 7); g.fill() } g.fillStyle = '#ff7a1a'; g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fill() },
})
const CAMLAR: V[][] = [[[-28, -24], [-22, -42], [-8, -47], [0, -47], [0, -24]], [[8, -24], [8, -47], [22, -46], [38, -38], [46, -24]]]
const araba: ItemDef = {
  id: 'araba', ad: 'Oyuncak araba', kategori: 'Oyuncaklar', malzeme: 'metal', kg: 1, dayanim: 4, ses: 'metal', cell: 11,
  imza: 'Tekerlekleri ayrılıp yuvarlanır, kaportası göçer, tamponu düşer.', son: 'wreck', onerilen: 'cekic',
  parts: [{
    id: 'ana', solid: true, side: 16, thick: 4, cut: '#1d5fd6', poly: aP,
    draw(g) {
      flood(g, lin(g, 0, -56, 0, 26, '#7fd0ff', [.3, '#2f8dff'], [.62, '#1c62e0'], '#0f3a96')); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.moveTo(-104, 0); g.quadraticCurveTo(0, -10, 106, 2); g.lineTo(106, 7); g.quadraticCurveTo(0, -4, -104, 6); g.fill()
      // camların arkası: karanlık kabin ve koltuklar
      g.save(); g.translate(0, 0); for (const q of CAMLAR) { path(g, q); g.fillStyle = '#0a1228'; g.fill(); g.save(); path(g, q); g.clip(); g.fillStyle = '#ff7a1a'; box(g, q[0][0] + 12, -38, 11, 22, 4); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-40, -50, 100, 7); g.restore() } g.restore()
      line(g, 'rgba(8,30,90,.55)', 1.5, 6, -20, 8, 20); line(g, 'rgba(8,30,90,.4)', 1.5, -40, -18, -38, 14); line(g, 'rgba(8,30,90,.4)', 1.5, 52, -18, 48, 14); g.fillStyle = '#dfe7ee'; box(g, 14, -13, 13, 4, 2); g.fill()
      for (const x of [-62, 60]) { g.fillStyle = '#0a1838'; g.beginPath(); g.arc(x, 24, 28, 0, 7); g.fill() }
      rim(g, aP, 'rgba(220,244,255,.9)', 'rgba(4,16,64,.5)', 3)
    },
  }, ...CAMLAR.map((p, i): PartDef => ({ id: 'cam' + i, tag: 'cam', z: 1, mat: 'cam', thick: 3, cut: '#c9fff2', poly: p, frac: { style: 'star', k: [5, 6], sub: 3, rough: .2, min: 14 }, draw(g) { flood(g, lin(g, -30, -48, 40, -20, '#dffbff', '#8fc7de', '#4d86a8')); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); const x = i ? 14 : -18; g.moveTo(x, -50); g.lineTo(x + 7, -50); g.lineTo(x - 4, -20); g.lineTo(x - 11, -20); g.fill() } })),
  { id: 'tampon', tag: 'tampon', at: [103, 14], z: 2, side: 7, thick: 6, cut: '#e6ecf2', kg: .15, poly: rr(15, 18, 5), draw(g) { flood(g, lin(g, 0, -9, 0, 9, '#ffffff', '#aeb8c2', '#6d7782')) } },
  { id: 'arka', tag: 'tampon', at: [-103, 14], z: 2, side: 7, thick: 6, cut: '#e6ecf2', kg: .15, poly: rr(13, 16, 5), draw(g) { flood(g, lin(g, 0, -9, 0, 9, '#ffffff', '#aeb8c2', '#6d7782')) } },
  { id: 'far', tag: 'far', at: [97, -7], z: 2, mat: 'cam', thick: 3, cut: '#fff3c0', poly: circ(6.5, 14), frac: { style: 'star', k: [4, 5], rough: .2, min: 4 }, draw(g) { flood(g, rad(g, -2, -2, 0, 9, '#fffdf0', '#ffe27a', '#e0a020')) } },
  teker('tek1', -62), teker('tek2', 60)],
  hit: [{ do: 'dent', dep: 16, sig: 14, push: .9 }, { do: 'burst', p: 'kivilcim', n: 5 }],
  stages: [
    { at: .9, acts: [{ do: 'shatter', tag: 'far' }] },
    { at: 1.8, acts: [{ do: 'detach', tag: 'tampon', n: [1, 1], near: 500, pop: .7 }, { do: 'shatter', tag: 'cam' }] },
    { at: 2.7, acts: [{ do: 'detach', tag: 'teker', n: [1, 1], near: 500, pop: 1 }] },
  ],
  end: [{ do: 'detach', tag: 'teker', pop: 1.3 }, { do: 'detach', tag: 'tampon', pop: 1 }, { do: 'dent', dep: 26, sig: 24, push: 1.5 }, { do: 'burst', p: 'kivilcim', n: 20 }],
}

export const ITEMS: ItemDef[] = [tabak, bardak, kap, tost, klavye, yastik, sandalye, araba, koli, domates, sunger, jole]
export const BYID = new Map(ITEMS.map(d => [d.id, d]))

/** Turuncu top: kütüphanede yok, odaları bağlayan parça. */
export const TOP: ItemDef = {
  id: 'top', ad: 'Stres topu', kategori: 'Oyuncaklar', malzeme: 'lastik', kg: .35, dayanim: 1e9, ses: 'lastik', imza: 'Hep seninle.', son: 'wreck', cell: 9,
  parts: [{ id: 'ana', solid: true, poly: circ(27, 32), draw(g) { flood(g, rad(g, -9, -11, 2, 44, '#ffc48a', [.3, '#ff8a2b'], [.75, '#f26405'], '#a83c00')); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-10, -12, 6.5, 4, -.7, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,190,130,.55)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 22, .5, 1.4); g.stroke() } }],
}
