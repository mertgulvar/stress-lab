/**
 * EŞYA KATALOĞU. Yeni eşya eklemek için yalnız bu dosyaya kayıt eklenir.
 * parts[0] ana parçadır: çatlak ve dağılma onda olur. Koordinatlar eşya merkezine göre, y aşağı.
 */
import { circ, rr, smooth, type V } from '../engine/geom'
import { box, flood, lin, line, path, rad, rim, rnd, specks } from '../engine/art'
import type { G, ItemDef, PartDef } from '../engine/types'

export const KATEGORILER = ['Mutfak', 'Elektronik', 'Ofis ve kırtasiye', 'Ev ve salon', 'Oyuncaklar', 'Kâğıt ve ambalaj', 'Banyo ve temizlik', 'Yiyecekler', 'Atölye ve malzemeler', 'Eğlenceli ve sıra dışı'] as const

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
  id: 'sunger', ad: 'Sünger blok', kategori: 'Atölye ve malzemeler', malzeme: 'sunger', kg: .3, dayanim: 7, ses: 'sunger', cell: 12,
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
  id: 'jole', ad: 'Jöle küpü', kategori: 'Eğlenceli ve sıra dışı', malzeme: 'jole', kg: .6, dayanim: 1, ses: 'jole', cell: 11,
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

/* ================= PAKET 2: kalan 88 eşya ================= */
const pt = (id: string, poly: V[], draw: (g: G, q: V[]) => void, o: Partial<PartDef> = {}): PartDef => ({ id, poly, draw(g) { draw(g, poly) }, ...o })
const it = (id: string, ad: string, kategori: string, malzeme: ItemDef['malzeme'], kg: number, dayanim: number, imza: string, parts: PartDef[], o: Partial<ItemDef> = {}): ItemDef => ({ id, ad, kategori, malzeme, kg, dayanim, imza, ses: malzeme, parts, son: 'shatter', ...o })
const gx = (g: G, w: number, ...s: (string | [number, string])[]) => flood(g, lin(g, -w / 2, 0, w / 2, 0, ...s))
const gy = (g: G, h: number, ...s: (string | [number, string])[]) => flood(g, lin(g, 0, -h / 2, 0, h / 2, ...s))
const top3 = (g: G, r: number, ...s: (string | [number, string])[]) => flood(g, rad(g, -r * .35, -r * .42, r * .04, r * 1.55, ...s))
const isik = (g: G, x: number, y: number, w: number, h: number, a = .7) => { g.fillStyle = `rgba(255,255,255,${a})`; box(g, x, y, w, h, Math.min(w, h) / 2); g.fill() }
const kutu = (g: G, c: string | CanvasGradient, x: number, y: number, w: number, h: number, r = 0) => { g.fillStyle = c; box(g, x, y, w, h, r); g.fill() }
const disk = (g: G, c: string | CanvasGradient, x: number, y: number, r: number, ry = r) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); g.fill() }
const yaz = (g: G, t: string, x: number, y: number, px: number, c: string) => { g.fillStyle = c; g.font = `700 ${px}px Onest Variable, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y) }
/** Sağ yarı profilden döner cisim silüeti. */
const torna = (h: V[]): V[] => [...h, ...h.slice().reverse().map(([x, y]) => [-x, y] as V)]
const yay = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 12): V[] => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as V })
/** Halka parçası (kulp, sap). */
const kemer = (cx: number, cy: number, rx: number, ry: number, w: number, a0: number, a1: number, n = 14): V[] => [...yay(cx, cy, rx, ry, a0, a1, n), ...yay(cx, cy, rx - w, ry - w, a1, a0, n)]
const S = { solid: true }, PI = Math.PI
const kagitlar = (n: number, w: number, h: number, x: number, y: number, tag = 'sayfa', draw?: (g: G, i: number) => void): PartDef[] => Array.from({ length: n }, (_, i) => pt('sf' + tag + i, rr(w, h, 1), g => { gy(g, h, '#ffffff', '#f2efe8'); draw ? draw(g, i) : [0, 1, 2, 3, 4, 5].forEach(k => line(g, 'rgba(70,90,130,.4)', 1.4, -w * .36, -h * .32 + k * h * .12, w * (k % 3 ? .36 : .2), -h * .32 + k * h * .12)) }, { tag, at: [x, y], z: -1 - i * .01, mat: 'kagit', thick: 1, hafif: true, hidden: true, kg: .01 }))

/* ---------- A. Mutfak ---------- */
const kupa = it('kupa', 'Seramik kupa', 'Mutfak', 'seramik', .4, 3, 'Önce kulpu kopar, sonra gövde üçe ayrılır, kahve damlaları sıçrar.', [
  pt('ana', [...yay(0, -44, 44, 8, PI, 2 * PI, 10), [44, 38], [36, 48], [-36, 48], [-44, 38]], g => {
    gx(g, 88, '#5fd4c4', [.3, '#22a79a'], '#0c5f5e'); g.fillStyle = '#f6efe2'; g.fillRect(-50, 4, 100, 24); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#ff7a1a' : '#0c5f5e'; g.beginPath(); g.moveTo(-44 + i * 16, 26); g.lineTo(-36 + i * 16, 7); g.lineTo(-28 + i * 16, 26); g.fill() }
    disk(g, '#eafaf6', 0, -44, 44, 8); disk(g, '#3a1f10', 0, -42.5, 38, 6); disk(g, 'rgba(190,120,60,.7)', -10, -43, 18, 2.6); isik(g, -36, -30, 8, 66, .6)
  }, { ...S, thick: 8, cut: '#f4ead8', frac: { style: 'star', k: [3, 3], rough: .45, min: 500 } }),
  pt('kulp', kemer(43, -2, 30, 30, 11, -PI * .46, PI * .46), g => { top3(g, 60, '#5fd4c4', '#22a79a', '#0c5f5e') }, { tag: 'kulp', z: -1, side: 5, thick: 8, cut: '#f4ead8', yatma: true }),
], { hit: [{ do: 'burst', p: 'damla', n: 5, col: ['#4a2814', '#6b3d1e'], at: [0, -46] }], stages: [{ at: .9, acts: [{ do: 'detach', tag: 'kulp', pop: .9 }] }], end: [{ do: 'burst', p: 'damla', n: 34, col: ['#4a2814', '#6b3d1e', '#2f180b'] }, { do: 'stain', col: '#4a2814', size: 90 }, { do: 'sound', id: 'su', vol: .5 }] })

const kavanoz = it('kavanoz', 'Cam kavanoz', 'Mutfak', 'cam', .5, 3, 'Kapağı fırlayıp bozuk para gibi döner, gövde kalın parçalara ayrılır.', [
  pt('ana', torna([[30, -48], [32, -40], [48, -30], [50, 44], [42, 54]]), g => {
    gx(g, 100, 'rgba(214,250,255,.55)', [.18, 'rgba(170,220,230,.26)'], [.8, 'rgba(140,196,212,.3)'], 'rgba(214,250,255,.6)'); kutu(g, lin(g, -44, 0, 44, 0, 'rgba(255,196,64,.95)', 'rgba(244,150,20,.95)', 'rgba(176,86,0,.95)'), -45, -12, 90, 62, 12); disk(g, 'rgba(255,224,130,.95)', 0, -12, 45, 5)
    kutu(g, '#fbf6ea', -30, 4, 60, 30, 4); yaz(g, 'BAL', 0, 20, 17, '#a85400'); isik(g, -42, -26, 7, 66, .75); line(g, 'rgba(255,255,255,.7)', 2, 49, -28, 49, 42)
  }, { ...S, thick: 8, cut: '#c9fff2', frac: { style: 'star', k: [5, 6], sub: 4, rough: .22, min: 220 } }),
  pt('kapak', rr(70, 18, 4), g => { gy(g, 18, '#ffe39a', '#e0a020', '#8f5b00'); for (let i = -8; i < 9; i++) line(g, 'rgba(90,50,0,.35)', 1.2, i * 4, -5, i * 4, 8); line(g, 'rgba(255,255,255,.8)', 2, -30, -6.5, 28, -6.5) }, { ...S, at: [0, -55], z: 1, mat: 'metal', side: 8, thick: 6, cut: '#e0a020', para: true }),
], { hit: [{ do: 'burst', p: 'cam', n: 4, speed: .6 }], stages: [{ at: .9, acts: [{ do: 'detach', tag: 'kapak', pop: 1.5 }, { do: 'sound', id: 'zurna', vol: .6 }] }], end: [{ do: 'burst', p: 'cam', n: 18 }, { do: 'burst', p: 'damla', n: 22, col: ['#f49614', '#ffc440'], speed: .6 }, { do: 'stain', col: '#e88a10', size: 96 }] })

const sise = it('sise', 'Boş cam şişe', 'Mutfak', 'cam', .45, 2, 'Boynu tek parça kopar, gövdesi uzun parçalar halinde kırılır.', [
  pt('ana', torna([[17, -34], [31, -12], [33, 76], [27, 82]]), g => { gx(g, 66, 'rgba(150,240,150,.75)', [.2, 'rgba(46,150,70,.62)'], [.75, 'rgba(18,92,44,.72)'], 'rgba(120,220,130,.75)'); kutu(g, '#f4ecd8', -33, 10, 66, 40); kutu(g, '#c8442c', -33, 14, 66, 4); kutu(g, '#c8442c', -33, 42, 66, 4); disk(g, '#c8442c', 0, 30, 9); disk(g, '#f4ecd8', 0, 30, 4); isik(g, -26, -10, 6, 84, .6); isik(g, 20, 0, 3, 70, .3) }, { ...S, thick: 4, cut: '#a8f0b0', frac: { style: 'grain', k: [3, 4], sub: 3, rough: .25, step: 11, min: 160 } }),
  pt('boyun', torna([[11, -96], [13, -95], [13, -86], [10.5, -84], [11, -54], [17, -33]]), g => { flood(g, lin(g, -16, 0, 16, 0, 'rgba(150,240,150,.8)', 'rgba(36,130,60,.7)', 'rgba(120,220,130,.75)')); isik(g, -8, -80, 4, 40, .7) }, { ...S, z: 1, thick: 5, cut: '#a8f0b0', yatma: true, frac: { style: 'star', k: [3, 4], rough: .2, min: 90 } }),
], { end: [{ do: 'burst', p: 'cam', n: 26, col: ['#b8f5be', '#ffffff'] }] })

const kase = it('kase', 'Seramik kase', 'Mutfak', 'seramik', .6, 3, 'Ortadan ikiye ayrılır, iki yarım beşik gibi sallanıp durur.', [
  pt('ana', [[-78, -30], [78, -30], ...yay(0, -30, 78, 74, 0, PI, 18).slice(1, -1).map(([x, y]) => [x, Math.min(y, 40)] as V)], g => { flood(g, rad(g, -30, -20, 6, 130, '#ff9a7a', '#e4573a', '#8f2414')); for (let j = 0; j < 3; j++) for (let i = -5; i < 6; i++) { g.strokeStyle = 'rgba(255,240,220,.9)'; g.lineWidth = 2.6; g.beginPath(); g.arc(i * 17 + (j % 2) * 8.5, -4 + j * 14, 8, PI, 0); g.stroke() } line(g, '#fff4e2', 7, -78, -28, 78, -28); isik(g, -58, -14, 8, 26, .5) }, { ...S, thick: 10, cut: '#f6e6d0', yatma: true, frac: { style: 'split', axis: PI / 2, k: [1, 1], rough: .5, min: 900 } }),
  pt('ic', yay(0, -30, 77, 11, PI, 2 * PI, 18), g => { gy(g, 60, '#7a1c0e', '#c44a30') }, { z: -1, carry: 0 }),
], { hit: [{ do: 'burst', p: 'toz', n: 6, col: ['#ffffff'] }], end: [{ do: 'hide', tag: 'ic' }, { do: 'burst', p: 'toz', n: 16, col: ['#f6e6d0'] }] })

const caydanlik = it('caydanlik', 'Çaydanlık', 'Mutfak', 'metal', 1.4, 5, 'Kırılmaz, göçer. Kapağı havaya fırlar, emziği bükülür.', [
  pt('ana', smooth([[-34, -34], [0, -38], [34, -34], [58, 0], [54, 36], [40, 44], [-40, 44], [-54, 36], [-58, 0]], 4), g => { flood(g, rad(g, -24, -20, 4, 110, '#ffffff', [.25, '#d8e0e8'], [.6, '#8b97a4'], '#3c4550')); disk(g, 'rgba(255,255,255,.85)', -26, -12, 14, 6); kutu(g, 'rgba(20,28,40,.28)', -60, 30, 120, 20); line(g, 'rgba(255,255,255,.5)', 1.6, -46, 30, 46, 30) }, { ...S, thick: 4, cut: '#c3ccd6' }),
  pt('emzik', [[-52, -4], [-82, -36], [-96, -40], [-98, -32], [-86, -24], [-58, 26]], g => { flood(g, lin(g, -98, -40, -54, 20, '#f4f7fa', '#96a2ae', '#5a6570')) }, { tag: 'emzik', z: -1, side: 5, thick: 5, cut: '#c3ccd6' }),
  pt('emzik2', smooth([[-52, -4], [-80, -6], [-94, 14], [-88, 32], [-78, 30], [-78, 14], [-70, 12], [-58, 26]], 3), g => { flood(g, lin(g, -98, -10, -54, 20, '#f4f7fa', '#96a2ae', '#5a6570')) }, { tag: 'emzik2', z: -1, side: 5, thick: 5, hidden: true, cut: '#c3ccd6' }),
  pt('kulp', kemer(0, -34, 46, 56, 9, PI * 1.08, PI * 1.92), g => { flood(g, lin(g, -46, 0, 46, 0, '#4c535d', '#1c1f24')); line(g, 'rgba(255,255,255,.35)', 2, -30, -76, 20, -82) }, { tag: 'kulp', z: -2, side: 4, mat: 'plastik', thick: 6, cut: '#1c1f24' }),
  pt('kapak', smooth([[-30, 6], [-26, -6], [-8, -11], [-7, -19], [7, -19], [8, -11], [26, -6], [30, 6]], 3), g => { gy(g, 26, '#1c1f24', [.3, '#2c3138'], [.4, '#f4f7fa'], '#77838f') }, { at: [0, -40], z: 1, side: 4, thick: 5, mat: 'metal', cut: '#c3ccd6', para: true }),
], { cell: 11, son: 'wreck', hit: [{ do: 'dent', dep: 18, sig: 18, push: 1 }, { do: 'burst', p: 'kivilcim', n: 5 }], stages: [{ at: 1.7, acts: [{ do: 'detach', tag: 'kapak', pop: 2.4 }, { do: 'burst', p: 'damla', n: 12, col: ['#c46a1c', '#e08a34'], at: [0, -40], up: 1.4 }] }, { at: 2.7, acts: [{ do: 'swap', from: 'emzik', to: 'emzik2' }, { do: 'akit', p: 'damla', n: 40, t: 1.4, at: [-80, 30], yon: [-.4, .6], hiz: 90, col: ['#c46a1c'], size: .7 }] }], end: [{ do: 'detach', tag: 'kulp', pop: 1 }, { do: 'dent', dep: 28, sig: 36, push: 1.6 }, { do: 'stain', col: '#b4601a', size: 80 }] })

const tuzluk = it('tuzluk', 'Tuzluk', 'Mutfak', 'cam', .25, 2, 'Kapağı atar, tuz akıp küçük bir tepe yapar.', [
  pt('ana', torna([[20, -24], [27, -6], [30, 40], [24, 46]]), g => { gx(g, 60, 'rgba(214,250,255,.6)', 'rgba(170,220,230,.3)', 'rgba(200,246,255,.6)'); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-26, 4); g.quadraticCurveTo(0, -6, 26, 6); g.lineTo(28, 40); g.lineTo(-28, 40); g.fill(); g.fillStyle = 'rgba(150,170,190,.35)'; g.fillRect(6, 2, 24, 42); yaz(g, 'T', 0, 24, 20, '#7a8794'); isik(g, -21, -14, 5, 50, .8) }, { ...S, thick: 4, cut: '#c9fff2', frac: { style: 'star', k: [5, 6], sub: 5, rough: .2, min: 60 } }),
  pt('kapak', smooth([[-21, 10], [-20, -4], [-10, -15], [10, -15], [20, -4], [21, 10]], 3), g => { gx(g, 42, '#ffffff', '#b8c3ce', '#5c6772'); for (const [x, y] of [[-6, -9], [0, -11], [6, -9], [-3, -5], [4, -5]]) disk(g, '#2c333b', x, y, 1.6) }, { ...S, at: [0, -33], z: 1, mat: 'metal', side: 5, thick: 5, cut: '#c3ccd6' }),
  pt('tepe', smooth([[-46, 8], [-22, -5], [0, -17], [20, -7], [46, 8], [0, 10]], 4), g => { gy(g, 26, '#ffffff', '#dfe6ec'); specks(g, 60, -44, -16, 88, 26, .4, 1, 'rgba(120,140,160,.5)', 4) }, { at: [0, 38], z: -1, hidden: true, mat: 'kumas', kg: .1 }),
], { stages: [{ at: .8, acts: [{ do: 'detach', tag: 'kapak', pop: 1.3 }, { do: 'akit', p: 'kirinti', n: 60, t: .9, at: [0, -28], yon: [0, -1], hiz: 190, col: ['#ffffff'], size: .5 }] }], end: [{ do: 'detach', tag: 'tepe', pop: .1 }, { do: 'burst', p: 'kirinti', n: 60, col: ['#ffffff', '#e6edf3'], size: .55 }, { do: 'burst', p: 'cam', n: 12 }] })

/* ---------- B. Elektronik ---------- */
const fare = it('fare', 'Bilgisayar faresi', 'Elektronik', 'plastik', .2, 3, 'Tekerleği seker, üst kapağı açılır, kablosu savrulur.', [
  pt('ana', smooth([[-56, 24], [-60, 8], [-40, -4], [40, -2], [58, 12], [56, 24]], 4), g => { gy(g, 40, '#6a7480', '#2e343c', '#15181c'); line(g, '#ff5a3c', 3, -30, 19, 30, 19) }, { ...S, thick: 5, cut: '#59626d', side: 10, frac: { style: 'split', k: [2, 2], rough: .4, min: 300 } }),
  pt('kapak', smooth([[-58, 6], [-46, -22], [-10, -36], [30, -30], [56, -6], [56, 6], [0, 2]], 4), g => { flood(g, rad(g, -20, -28, 3, 90, '#ffffff', '#dfe4ea', '#8f9aa6')); line(g, 'rgba(60,70,84,.6)', 1.6, -26, -30, -22, 4); disk(g, 'rgba(255,255,255,.9)', 14, -22, 13, 4) }, { ...S, z: 1, thick: 5, side: 10, cut: '#cfd6de', frac: { style: 'split', k: [1, 1], rough: .4, min: 400 } }),
  pt('teker', circ(9, 18), g => { gx(g, 18, '#ffb277', '#ff7a1a', '#a84300'); for (let i = -3; i < 4; i++) line(g, 'rgba(70,24,0,.5)', 1.4, i * 3, -9, i * 3, 9) }, { at: [-36, -27], z: 2, mat: 'lastik', side: 5, thick: 5, cut: '#a84300', kg: .03 }),
], { ropes: [{ from: [-58, 10], n: 15, seg: 8, w: 4, col: '#4a525d', dir: [-1, -.5], plug: '#8b96a2' }], cell: 12, stages: [{ at: .9, acts: [{ do: 'detach', tag: 'teker', pop: 1.9 }] }, { at: 1.8, acts: [{ do: 'detach', tag: 'kapak', pop: 1.4 }, { do: 'sound', id: 'bip', vol: .5 }] }], end: [{ do: 'burst', p: 'kirinti', n: 10, col: ['#59626d', '#1f8a4c'] }] })

const kumanda = it('kumanda', 'Televizyon kumandası', 'Elektronik', 'plastik', .18, 3, 'Pil kapağı atar, iki pil yuvarlanır, lastik tuşlar saçılır.', [
  pt('ana', rr(166, 50, 12), g => { gy(g, 50, '#4a525d', '#23272e', '#101216'); kutu(g, '#0b0d10', -74, -17, 148, 34, 6); for (const x of [-60, -44, -28, -12, 4, 20]) for (const y of [-7, 7]) disk(g, '#30363e', x, y, 4.4) }, { ...S, side: 14, thick: 8, cut: '#59626d', frac: { style: 'split', k: [1, 1], axis: PI / 2, sub: 1, rough: .4, min: 600 } }),
  ...[0, 1, 2, 3, 4, 5].flatMap(i => [-7, 7].map((y, j) => pt(`t${i}${j}`, circ(5.2, 12), g => top3(g, 6, '#ffffff', i === 0 && !j ? '#ff5a3c' : '#d3dae2', i === 0 && !j ? '#9c1d0c' : '#7c8894'), { tag: 'tus', at: [-60 + i * 16, y], z: 1, side: 3, thick: 4, mat: 'lastik', cut: '#8b96a2', carry: .5, kg: .01 }))),
  pt('oka', circ(13, 20), g => { top3(g, 14, '#8a94a0', '#464e58', '#23272e'); disk(g, '#ff7a1a', 0, 0, 5) }, { tag: 'tus', at: [50, 0], z: 1, side: 4, thick: 5, mat: 'lastik', cut: '#464e58', carry: .4, kg: .02 }),
  pt('pilk', rr(62, 40, 5), g => { gy(g, 40, '#3a4049', '#1b1e23'); for (let i = 0; i < 4; i++) line(g, 'rgba(255,255,255,.2)', 1.5, 12 + i * 5, -10, 12 + i * 5, 10) }, { at: [36, 0], z: -1, hidden: true, side: 5, thick: 5, cut: '#59626d' }),
  ...[0, 1].map(i => pt('pil' + i, rr(46, 15, 5), g => { flood(g, lin(g, 0, -7, 0, 7, '#ffd08a', '#ff7a1a', '#8f3a00')); kutu(g, lin(g, 0, -7, 0, 7, '#59626d', '#1a1d22', '#000000'), -24, -8, 30, 16); kutu(g, '#dfe6ec', 20, -3, 6, 6); yaz(g, '+', 14, 0, 10, '#ffffff') }, { tag: 'pil', at: [30 + i * 8, i * 14 - 7], z: -1, hidden: true, mat: 'metal', side: 4, thick: 5, cut: '#ff7a1a', kg: .06, dizilir: true })),
], { cell: 15, stages: [{ at: .9, acts: [{ do: 'detach', tag: 'pilk', pop: 1.1 }, { do: 'detach', tag: 'pil', pop: .8 }] }, { at: 1.8, acts: [{ do: 'detach', tag: 'tus', n: [4, 6], pop: 1.1 }] }], end: [{ do: 'detach', tag: 'tus', n: [5, 7], pop: 1.4 }, { do: 'sound', id: 'bip', vol: .5 }, { do: 'burst', p: 'kirinti', n: 10, col: ['#59626d', '#1f8a4c'] }] })

const kulaklik = it('kulaklik', 'Kablolu kulaklık', 'Elektronik', 'plastik', .3, 3, 'Bandı gerilip kopar, süngerleri seker, kablosu dolanır.', [
  pt('ana', kemer(0, 10, 62, 74, 12, PI, 2 * PI, 20), g => { flood(g, lin(g, -60, -60, 60, 10, '#a78bff', '#6d3bdc', '#3b1a8a')); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(0, 10, 58, 70, 0, PI * 1.15, PI * 1.5); g.stroke() }, { side: 7, thick: 7, cut: '#4a21a8', frac: { style: 'split', k: [2, 3], rough: .3, min: 90 } }),
  ...[-1, 1].flatMap(s => [pt('kap' + s, rr(26, 56, 12), g => { gx(g, 26, '#8a94a0', '#333a43', '#15181c'); disk(g, '#6d3bdc', 0, 0, 7); disk(g, 'rgba(255,255,255,.5)', -2, -2, 2.4) }, { ...S, tag: 'kap', at: [s * 60, 36], z: 1, side: 6, thick: 7, cut: '#333a43' }), pt('sun' + s, rr(18, 62, 9), g => { gx(g, 18, '#50565f', '#22262c'); specks(g, 40, -9, -30, 18, 60, .4, 1, 'rgba(0,0,0,.5)', 3 + s) }, { ...S, tag: 'sunger', at: [s * 42, 36], z: 2, side: 5, mat: 'sunger', thick: 9, cut: '#3a4048' })]),
], { ropes: [{ from: [-60, 62], n: 20, seg: 7, w: 3.4, col: '#6d3bdc', dir: [-.6, .4], plug: '#dfe6ec' }], cell: 14, soft: { give: 24, k: 700, c: 8 }, stages: [{ at: .9, acts: [{ do: 'detach', tag: 'sunger', n: [1, 1], near: 400, pop: 1.6 }, { do: 'sound', id: 'gerin' }] }, { at: 1.8, acts: [{ do: 'detach', tag: 'sunger', pop: 1.6 }] }], end: [{ do: 'sound', id: 'sapan', vol: .7 }] })

const kolP: V[] = smooth([[-40, -34], [40, -34], [70, -26], [88, 12], [84, 44], [66, 46], [44, 18], [-44, 18], [-66, 46], [-84, 44], [-88, 12], [-70, -26]], 4)
const oyunkolu = it('oyunkolu', 'Oyun kolu', 'Elektronik', 'plastik', .35, 4, 'Analog kolları ve tuşları tek tek çıkar, gövde dikiş yerinden açılır.', [
  pt('ana', kolP, g => { flood(g, rad(g, -30, -30, 6, 140, '#ffffff', '#dfe4ea', '#7f8a96')); rim(g, kolP, 'rgba(255,255,255,.9)', 'rgba(50,60,76,.5)', 3); line(g, 'rgba(60,70,84,.5)', 1.6, 0, -34, 0, 18); for (const [x, y] of [[-22, 4], [22, 4]]) disk(g, '#22262c', x, y, 13); for (const [x, y] of [[50, -22], [50, 0], [39, -11], [61, -11]]) disk(g, '#22262c', x, y, 6); kutu(g, '#22262c', -58, -15, 24, 8, 2); kutu(g, '#22262c', -50, -23, 8, 24, 2) }, { ...S, side: 14, thick: 10, cut: '#aab4bf', frac: { style: 'split', axis: PI / 2, k: [1, 1], sub: 1, rough: .15, min: 1400 } }),
  ...[-22, 22].map((x, i) => pt('an' + i, circ(12, 20), g => { top3(g, 13, '#7a8490', '#333a43', '#101216'); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.stroke() }, { tag: 'analog', at: [x, 3], z: 2, side: 9, thick: 9, mat: 'lastik', cut: '#23272e', kg: .02 })),
  ...([[50, -22, '#ffd23f'], [50, 0, '#1ec88a'], [39, -11, '#2f7bff'], [61, -11, '#ff4a4a']] as const).map(([x, y, c], i) => pt('b' + i, circ(6.6, 14), g => { flood(g, c); disk(g, 'rgba(255,255,255,.65)', -2, -2.4, 2.4) }, { tag: 'tus', at: [x, y], z: 2, side: 4, thick: 5, cut: c, kg: .01 })),
  pt('yon', [[-4, -12], [4, -12], [4, -4], [12, -4], [12, 4], [4, 4], [4, 12], [-4, 12], [-4, 4], [-12, 4], [-12, -4], [-4, -4]], g => gy(g, 24, '#59626d', '#1b1e23'), { tag: 'tus', at: [-46, -11], z: 2, side: 4, thick: 5, cut: '#30363e', kg: .02 }),
], { cell: 14, hit: [{ do: 'detach', tag: 'tus', n: [1, 2], near: 400, pop: 1.3 }], stages: [{ at: .9, acts: [{ do: 'detach', tag: 'analog', n: [1, 1], near: 400, pop: 1.6 }] }, { at: 1.8, acts: [{ do: 'detach', tag: 'analog', pop: 1.6 }] }], end: [{ do: 'detach', tag: 'tus', pop: 1.4 }, { do: 'burst', p: 'kirinti', n: 14, col: ['#1f8a4c', '#dfe4ea'] }, { do: 'burst', p: 'tel', n: 5, col: ['#c3cbd3'] }] })

const telefon = it('telefon', 'Eski cep telefonu', 'Elektronik', 'plastik', .22, 4, 'Ekranı ağ gibi çatlar, arka kapağı ve bataryası ayrılır.', [
  pt('ana', rr(74, 148, 16), g => { gx(g, 74, '#ffb24a', '#ff7a1a', '#a84300'); kutu(g, '#241000', -31, -64, 62, 62, 7); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) kutu(g, '#7a3000', -28 + c * 20, 16 + r * 13, 16, 9, 4) }, { ...S, side: 14, thick: 9, cut: '#8f3a00', frac: { style: 'split', k: [1, 1], axis: .3, sub: 1, rough: .35, min: 900 } }),
  pt('ekran', rr(54, 46, 3), g => { flood(g, lin(g, -27, -23, 27, 23, '#c8f0a0', '#9ccf6a', '#6fa040')); kutu(g, '#24380e', -22, -18, 4, 8); kutu(g, '#24380e', -16, -15, 4, 5); kutu(g, '#24380e', 12, -17, 11, 6); yaz(g, '12:45', 0, 4, 15, '#24380e'); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(-27, -23); g.lineTo(0, -23); g.lineTo(-20, 23); g.lineTo(-27, 23); g.fill() }, { at: [0, -34], z: 1, mat: 'cam', thick: 3, cut: '#d8ffd0', frac: { style: 'star', k: [7, 8], sub: 9, rough: .15, min: 12 } }),
  ...Array.from({ length: 12 }, (_, i) => pt('k' + i, rr(16, 9, 4), g => { gy(g, 9, '#ffffff', '#cfd6de'); yaz(g, '123456789*0#'[i], 0, .5, 7, '#333a43') }, { tag: 'tus', at: [-20 + (i % 3) * 20, 20 + Math.floor(i / 3) * 13], z: 1, side: 3, thick: 3, mat: 'lastik', cut: '#aab4bf', carry: .6, kg: .01 })),
  pt('arka', rr(66, 90, 12), g => { gx(g, 66, '#ff9a4a', '#d85a08'); for (let i = 0; i < 5; i++) line(g, 'rgba(90,30,0,.5)', 2, -16, 24 + i * 5, 16, 24 + i * 5) }, { at: [0, 20], z: -1, hidden: true, side: 4, thick: 4, cut: '#8f3a00' }),
  pt('batarya', rr(46, 58, 3), g => { gx(g, 46, '#dfe6ec', '#aab4bf'); kutu(g, '#2f7bff', -23, -20, 46, 18); yaz(g, 'Li', 0, -11, 11, '#ffffff'); kutu(g, '#e0a020', -14, 24, 5, 5); kutu(g, '#e0a020', -4, 24, 5, 5) }, { at: [0, 26], z: -1, hidden: true, mat: 'metal', side: 6, thick: 6, cut: '#8b96a2' }),
], { cell: 16, stages: [{ at: .9, acts: [{ do: 'shatter', tag: 'ekran' }, { do: 'sound', id: 'bip' }] }, { at: 1.9, acts: [{ do: 'detach', tag: 'arka', pop: 1.2 }] }, { at: 2.8, acts: [{ do: 'detach', tag: 'batarya', pop: 1.2 }, { do: 'detach', tag: 'tus', n: [3, 5], pop: 1.1 }] }], end: [{ do: 'detach', tag: 'tus', n: [3, 5], pop: 1.3 }, { do: 'burst', p: 'kirinti', n: 12, col: ['#1f8a4c', '#ff7a1a'] }] })

const hesap = it('hesap', 'Hesap makinesi', 'Elektronik', 'plastik', .25, 3, 'Ekrandaki sayı her darbede bozulur, sonda tuşlar mısır gibi zıplar.', [
  pt('ana', rr(112, 146, 9), g => { gy(g, 146, '#4a7bd0', '#2a55a8', '#12306a'); kutu(g, '#0b1c40', -46, -62, 92, 34, 4); for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) kutu(g, '#0b1c40', -44 + c * 23, -18 + r * 17, 19, 13, 3) }, { ...S, side: 16, thick: 9, cut: '#3a66b8', frac: { style: 'split', k: [2, 2], rough: .35, min: 900 } }),
  ...['12345.6', '8Ǝ-45', '3.L4ᔭ7'].map((t, i) => pt('ek' + i, rr(84, 26, 2), g => { flood(g, lin(g, -42, 0, 42, 0, '#dfeccb', '#b9cc9a')); if (i) for (let k = 0; k < i * 7; k++) kutu(g, '#1c2a10', -36 + ((k * 37) % 72), -11 + ((k * 13) % 19), 3 + (k % 4) * 3, 2.4); yaz(g, i ? ['', '8 E-45', '3 L4 7'][i] : t, 6 - i * 5, 1, 19 - i * 2, '#1c2a10') }, { tag: 'ek' + i, at: [0, -45], z: 1, hidden: i > 0, thick: 3, mat: 'plastik', cut: '#b9cc9a', carry: 1 })),
  ...Array.from({ length: 20 }, (_, i) => pt('t' + i, rr(19, 13, 3), g => { const s = i % 4 === 3; gy(g, 13, '#ffffff', s ? '#ff8a33' : '#e6ebf1', s ? '#c24e00' : '#aab4bf'); yaz(g, '789+456-123×0.%÷C=√±'[i] ?? '', 0, .6, 9, s ? '#3a1600' : '#23272e') }, { tag: 'tus', at: [-34.5 + (i % 4) * 23, -11.5 + Math.floor(i / 4) * 17], z: 1, side: 6, thick: 6, cut: '#aab4bf', carry: .3, kg: .01 })),
], { cell: 18, hit: [{ do: 'sound', id: 'bip', vol: .7 }, { do: 'detach', tag: 'tus', n: [2, 3], near: 40, pop: 1 }], stages: [{ at: .8, acts: [{ do: 'swap', from: 'ek0', to: 'ek1' }] }, { at: 1.7, acts: [{ do: 'swap', from: 'ek1', to: 'ek2' }] }], end: [{ do: 'detach', tag: 'tus', n: [12, 16], pop: 2 }] })

const radyo = it('radyo', 'Eski radyo', 'Elektronik', 'ahsap', 1.8, 5, 'Cızırtısı her darbede değişir, anteni bükülür, hoparlörü dışarı fırlar.', [
  pt('ana', rr(190, 116, 14), g => { wood(g, 190, 116, false, '#a35f2c', '#7a4018', 17); rim(g, rr(190, 116, 14), 'rgba(255,214,160,.7)', 'rgba(50,20,4,.6)', 4); disk(g, '#1a100a', -46, 0, 41); kutu(g, '#f4e6c4', 10, -40, 72, 34, 4); for (let i = 0; i < 12; i++) line(g, '#7a4018', 1.4, 15 + i * 5.6, -28, 15 + i * 5.6, i % 3 ? -22 : -17); line(g, '#ff3d1c', 2.4, 38, -37, 38, -10); yaz(g, 'FM', 70, -33, 8, '#7a4018') }, { ...S, side: 26, thick: 9, cut: '#c98a4b', frac: { style: 'grain', axis: 0, k: [2, 2], sub: 1, rough: .7, step: 8, min: 1500 } }),
  pt('hop', circ(38, 30), g => { flood(g, rad(g, 0, 0, 4, 40, '#c9b48a', [.3, '#8f7a52'], [.34, '#e4d2a8'], '#a08a5e')); for (let i = -7; i < 8; i++) { line(g, 'rgba(60,40,16,.4)', 1.2, i * 5, -38, i * 5, 38); line(g, 'rgba(60,40,16,.4)', 1.2, -38, i * 5, 38, i * 5) } g.strokeStyle = '#d8b050'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 36, 0, 7); g.stroke() }, { at: [-46, 0], z: 1, mat: 'karton', side: 5, thick: 12, cut: '#8f7a52', kg: .4 }),
  ...[26, 64].map((x, i) => pt('d' + i, circ(13, 22), g => { top3(g, 14, '#fff0c8', '#d8b050', '#7a5410'); line(g, '#4a3008', 2.4, 0, -3, 0, -11) }, { tag: 'dugme', at: [x, 22], z: 1, mat: 'plastik', side: 6, thick: 6, cut: '#a87c24', kg: .05 })),
  pt('anten', [[-2, 0], [3, 0], [44, -92], [40, -93]], g => flood(g, '#d3dae2'), { at: [40, -64], z: -1, mat: 'metal', thick: 3, side: 1.5, cut: '#7f8a96' }),
  pt('anten2', [[-2, 0], [3, 0], [18, -40], [50, -52], [66, -40], [68, -43], [51, -57], [14, -44]], g => flood(g, '#c3cbd3'), { at: [40, -64], z: -1, mat: 'metal', hidden: true, thick: 3, side: 1.5, cut: '#7f8a96' }),
], { vurSes: 'radyo', hit: [{ do: 'burst', p: 'kiymik', n: 4 }], stages: [{ at: 1.7, acts: [{ do: 'swap', from: 'anten', to: 'anten2' }] }, { at: 2.7, acts: [{ do: 'detach', tag: 'dugme', pop: 1.2 }] }, { at: 3.7, acts: [{ do: 'detach', tag: 'hop', pop: 1.7 }, { do: 'rope', i: 0 }] }], ropes: [{ from: [-46, 0], n: 9, seg: 7, w: 5, col: '#d8b050', dir: [-.4, .6], tur: 'yay', gizli: true }], end: [{ do: 'burst', p: 'kiymik', n: 22 }, { do: 'burst', p: 'tel', n: 6, col: ['#d8b050'] }] })

const kanat = (a: number): V[] => smooth([[0, -5], [12, -17], [34, -24], [42, -10], [34, 6], [10, 6]], 4).map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)] as V)
const vantilator = it('vantilator', 'Masa vantilatörü', 'Elektronik', 'metal', 1.5, 5, 'Kafesi yamulur, pervanesi kopup yerde dönerek gezer.', [
  pt('ana', [[-9, 28], [9, 28], [12, 78], [46, 84], [50, 96], [-50, 96], [-46, 84], [-12, 78]], g => { gx(g, 100, '#f4f7fa', '#9fdcd8', '#2a8f8c'); disk(g, '#ff7a1a', 0, 88, 5); for (const x of [-20, 20]) disk(g, '#1c6462', x, 88, 3.4) }, { ...S, side: 8, thick: 5, cut: '#59aeb0' }),
  pt('pervane', [...kanat(0), ...kanat(PI * 2 / 3), ...kanat(PI * 4 / 3)], g => { flood(g, rad(g, 0, 0, 4, 46, '#ffd3ad', '#ff8a33', '#c24e00')); disk(g, '#ffffff', 0, 0, 7); disk(g, '#8f3a00', 0, 0, 3) }, { at: [0, -26], z: 1, mat: 'plastik', don: 16, thick: 4, cut: '#ff8a33', gez: true, kg: .2, frac: { style: 'star', k: [3, 3], min: 100 } }),
  pt('kafes', kemer(0, 0, 58, 58, 5, 0, PI * 1.999, 40), g => flood(g, lin(g, -58, -58, 58, 58, '#ffffff', '#9aa6b2', '#5a6570')), { ...S, at: [0, -26], z: 3, thick: 4, side: 5, cut: '#8b96a2' }),
  pt('tel', circ(54, 30), g => { g.strokeStyle = 'rgba(232,238,244,.85)'; g.lineWidth = 1.7; for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * PI; g.beginPath(); g.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); g.quadraticCurveTo(Math.cos(a + .3) * 34, Math.sin(a + .3) * 34, Math.cos(a + .2) * 55, Math.sin(a + .2) * 55); g.stroke() } g.beginPath(); g.arc(0, 0, 34, 0, 7); g.stroke(); disk(g, '#ff7a1a', 0, 0, 12); disk(g, 'rgba(255,255,255,.6)', -3, -4, 4) }, { tag: 'kafes', at: [0, -26], z: 3.1, thick: 3, cut: '#8b96a2' }),
], { cell: 12, son: 'wreck', hit: [{ do: 'dent', dep: 12, sig: 20, push: 1.7 }, { do: 'burst', p: 'kivilcim', n: 6 }, { do: 'don', k: .82 }], stages: [{ at: 2.8, acts: [{ do: 'detach', tag: 'kafes', pop: 1 }] }], end: [{ do: 'detach', tag: 'pervane', pop: 1.5 }, { do: 'burst', p: 'kivilcim', n: 22 }, { do: 'sound', id: 'zurna' }] })

const yazici = it('yazici', 'Yazıcı', 'Elektronik', 'plastik', 3, 6, 'İçinden kâğıtlar püskürür, kartuşu patlayıp leke bırakır, kapağı kopar.', [
  pt('ana', rr(196, 92, [6, 6, 10, 10], -98, -30), g => { gy(g, 110, '#f6f8fa', '#cfd6de', '#8f9aa6'); kutu(g, '#1b1e23', -72, 14, 144, 15, 4); kutu(g, '#30363e', -98, 48, 196, 20); kutu(g, '#101216', 52, -20, 36, 20, 3); yaz(g, 'HAZIR', 70, -10, 7.5, '#7dff9a'); disk(g, '#1ec88a', 62, 38, 4); disk(g, '#ff7a1a', 76, 38, 4) }, { ...S, side: 50, thick: 8, cut: '#c3cbd3', frac: { style: 'star', k: [4, 4], sub: 1, rough: .35, min: 1500 } }),
  pt('kapak', rr(180, 18, 5), g => { gy(g, 18, '#8a94a0', '#4a525d', '#23272e'); line(g, 'rgba(255,255,255,.5)', 2, -80, -5, 80, -5) }, { ...S, at: [0, -39], z: 1, side: 50, thick: 7, cut: '#59626d' }),
  pt('cikan', rr(120, 30, 1), g => { gy(g, 30, '#d8dee4', '#ffffff'); for (let i = 0; i < 3; i++) line(g, 'rgba(70,90,130,.5)', 1.6, -48, -4 + i * 7, 40 - i * 16, -4 + i * 7) }, { at: [0, 38], z: 2, mat: 'kagit', thick: 1, hafif: true, carry: 0 }),
  ...kagitlar(9, 70, 92, 0, 6, 'kagit'),
  ...[['#1ec8e0', 0], ['#ff3d9a', 1]].map(([c, i]) => pt('kar' + i, rr(28, 34, 3), g => { gx(g, 28, '#4a525d', '#1b1e23'); kutu(g, c as string, -10, -8, 20, 16, 2) }, { tag: 'kartus', at: [-40 + (i as number) * 80, 6], z: -1, hidden: true, side: 7, thick: 6, cut: '#30363e' })),
], { cell: 18, hit: [{ do: 'burst', p: 'kirinti', n: 4, col: ['#cfd6de'] }], stages: [{ at: .9, acts: [{ do: 'detach', tag: 'kagit', n: [2, 2], pop: 1.7 }, { do: 'sound', id: 'bip' }] }, { at: 1.9, acts: [{ do: 'detach', tag: 'kagit', n: [2, 3], pop: 2 }, { do: 'sound', id: 'kagit' }] }, { at: 2.9, acts: [{ do: 'detach', tag: 'kapak', pop: 1.5 }] }, { at: 3.9, acts: [{ do: 'detach', tag: 'kartus', pop: 1.4 }, { do: 'burst', p: 'damla', n: 30, col: ['#1ec8e0', '#ff3d9a', '#23272e'] }, { do: 'stain', col: '#ff3d9a', size: 80 }, { do: 'stain', col: '#1ec8e0', size: 60 }, { do: 'sound', id: 'patla' }] }], end: [{ do: 'detach', tag: 'kagit', pop: 2.1 }, { do: 'burst', p: 'tel', n: 8, col: ['#c3cbd3'] }] })

/* ---------- C. Ofis ve kırtasiye ---------- */
const altigen = (g: G, h: number, a: string, b: string, c: string) => { flood(g, a); kutu(g, b, -200, -h * .18, 400, h * .36); kutu(g, c, -200, h * .18, 400, h) }
const kursun = it('kursun', 'Kurşun kalem', 'Ofis ve kırtasiye', 'ahsap', .06, 2, 'Eğilir, kıymıklı kırılır, ucu ayrı fırlar. Yerde sürüklersen çizer.', [
  pt('ana', [[-84, -8], [58, -8], [58, 8], [-84, 8]], g => { altigen(g, 16, '#ffd76a', '#f5b51e', '#b87a06'); yaz(g, 'HB 2', -20, 0, 7, '#5a3a00') }, { ...S, thick: 5, side: 3, cut: '#efc18a', yatma: true, frac: { style: 'split', axis: PI / 2, k: [1, 1], rough: 1.5, step: 3, min: 80 } }),
  pt('uc', [[58, -8], [82, -2.6], [82, 2.6], [58, 8]], g => { gy(g, 16, '#f2cf9e', '#d9a262', '#a87038') }, { ...S, thick: 4, side: 2, carry: 1, cut: '#efc18a' }), pt('kursun', [[81, -2.8], [93, 0], [81, 2.8]], g => gy(g, 6, '#6a727c', '#1a1d22'), { z: 1, mat: 'tas', thick: 3, cut: '#30363e', kg: .005 }),
  pt('yuzuk', [[-97, -8], [-84, -8], [-84, 8], [-97, 8]], g => { gy(g, 16, '#ffffff', '#aab4bf', '#5a6570'); line(g, '#59626d', 1.4, -93, -8, -93, 8); line(g, '#59626d', 1.4, -88, -8, -88, 8) }, { ...S, side: 3, carry: 1, mat: 'metal' }), pt('silgi', rr(15, 15, [6, 1, 1, 6], -111, -7.5), g => gy(g, 16, '#ffb3c4', '#f2708c', '#b83a58'), { ...S, side: 3, mat: 'lastik', thick: 6, cut: '#e85a78' }),
], { iz: '#4a5058', stages: [{ at: .7, acts: [{ do: 'detach', tag: 'kursun', pop: 1.5 }] }], end: [{ do: 'burst', p: 'kiymik', n: 12, size: .7 }, { do: 'detach', tag: 'silgi', pop: 1 }, { do: 'sound', id: 'kirt', vol: .7 }] })

const tukenmez = it('tukenmez', 'Tükenmez kalem', 'Ofis ve kırtasiye', 'plastik', .05, 2, 'Yayı seker, içi çıkar, mürekkebi ince bir iz çizer.', [
  pt('ana', rr(150, 17, 6), g => { flood(g, lin(g, 0, -8, 0, 8, 'rgba(220,240,255,.92)', 'rgba(130,180,235,.75)', 'rgba(60,110,190,.85)')); kutu(g, '#0b2f86', -70, -2, 130, 4, 2); isik(g, -66, -5.5, 120, 2.4, .85); kutu(g, '#2f7bff', 40, -10, 40, 20) }, { ...S, side: 3, thick: 4, cut: '#bcd8ff', frac: { style: 'split', axis: PI / 2, k: [1, 1], sub: 1, rough: .5, step: 4, min: 90 } }),
  pt('uc', [[75, -7], [92, -1.6], [92, 1.6], [75, 7]], g => gy(g, 14, '#fff3c0', '#e0a020', '#7a5000'), { ...S, side: 2, mat: 'metal', cut: '#e0a020' }), pt('basma', rr(16, 9, 3), g => gy(g, 9, '#7ab0ff', '#0b3a96'), { ...S, at: [-82, 0], z: -1, side: 2, cut: '#0b3a96' }),
  pt('klips', [[-70, -8], [-24, -14], [-22, -11], [-64, -6]], g => gy(g, 16, '#ffffff', '#8b96a2'), { z: 1, mat: 'metal', thick: 3, cut: '#8b96a2' }), pt('ic', rr(122, 5, 2), g => { flood(g, '#dfe6ec'); kutu(g, '#0b2f86', -58, -2, 90, 4) }, { hidden: true, z: -1, thick: 3, cut: '#8b96a2', yatma: true }),
], { iz: '#1c4fd0', ropes: [{ from: [60, 0], n: 8, seg: 5, w: 5, col: '#dfe6ec', dir: [1, -.6], tur: 'yay', gizli: true, serbest: true }], stages: [{ at: .7, acts: [{ do: 'detach', tag: 'basma', pop: 1.4 }, { do: 'detach', tag: 'klips', pop: 1 }] }], end: [{ do: 'rope', i: 0 }, { do: 'sound', id: 'yay' }, { do: 'detach', tag: 'ic', pop: .9 }, { do: 'detach', tag: 'uc', pop: 1.2 }, { do: 'burst', p: 'damla', n: 16, col: ['#1c4fd0', '#0b2f86'], size: .7 }, { do: 'stain', col: '#1c4fd0', size: 34 }] })

const keceli = it('keceli', 'Keçeli kalem', 'Ofis ve kırtasiye', 'plastik', .06, 2, 'Ezilince ucundan renk püskürür, kapağı uçar. Yerde iz bırakır.', [
  pt('ana', rr(108, 28, 6), g => { gy(g, 28, '#ffffff', '#f3eef8', '#b9b0c8'); kutu(g, '#ff3d9a', -54, -14, 16, 28); kutu(g, '#ff3d9a', -26, -4, 62, 8, 4); g.fillStyle = '#ff3d9a'; g.beginPath(); g.arc(-34, 0, 5, 0, 7); g.fill() }, { ...S, side: 7, thick: 6, cut: '#ff8ac4', frac: { style: 'split', axis: PI / 2, k: [1, 1], sub: 1, rough: .4, min: 260 } }),
  pt('kece', [[54, -7], [66, -7], [78, 0], [66, 7], [54, 7]], g => { flood(g, '#c2136a'); kutu(g, '#3a4049', 50, -8, 12, 16) }, { z: -1, side: 3, mat: 'sunger', thick: 6, cut: '#c2136a', carry: 1 }),
  pt('kapak', rr(52, 31, [5, 12, 12, 5]), g => { gy(g, 31, '#ff8ac4', '#ff3d9a', '#9a0e54'); kutu(g, '#ff8ac4', -20, -19, 34, 7, 3); isik(g, -18, -9, 34, 4, .6) }, { ...S, at: [79, 0], z: 1, side: 7, thick: 6, cut: '#c2136a' }),
], { cell: 12, iz: '#ff3d9a', stages: [{ at: .7, acts: [{ do: 'detach', tag: 'kapak', pop: 1.7 }, { do: 'akit', p: 'damla', n: 40, t: .5, at: [80, 0], yon: [1, -.35], hiz: 420, col: ['#ff3d9a', '#ff8ac4'], size: .8 }, { do: 'sound', id: 'sprey' }] }], end: [{ do: 'burst', p: 'damla', n: 34, col: ['#ff3d9a', '#c2136a'] }, { do: 'stain', col: '#ff3d9a', size: 84 }, { do: 'sound', id: 'patla', vol: .7 }] })

const defter = it('defter', 'Defter', 'Ofis ve kırtasiye', 'kagit', .35, 4, 'Sayfalar tek tek kopar, spirali yay gibi uzayıp sallanır.', [
  pt('ana', rr(126, 156, 5), g => { flood(g, lin(g, -63, -78, 63, 78, '#3fc9a4', '#168a72', '#0a5a4c')); kutu(g, '#fbf6ea', -30, -40, 78, 40, 4); line(g, '#168a72', 2, -20, -26, 38, -26); line(g, '#168a72', 2, -20, -14, 24, -14); for (let i = 0; i < 13; i++) disk(g, '#072f28', -54, -70 + i * 11.7, 3) }, { ...S, side: 9, thick: 5, cut: '#ffffff', frac: { style: 'split', axis: PI / 2 + .2, k: [2, 2], rough: .8, step: 6, min: 1200 } }),
  pt('spiral', rr(14, 150, 2), g => { for (let i = 0; i < 13; i++) { g.strokeStyle = '#dfe6ec'; g.lineWidth = 2.6; g.beginPath(); g.ellipse(0, -70 + i * 11.7, 6, 3.4, -.3, 0, 7); g.stroke() } }, { at: [-60, 0], z: 1, carry: 0, mat: 'metal' }), ...kagitlar(8, 112, 146, 4, 0),
], { cell: 15, yirt: 'vur', ropes: [{ from: [-60, -70], n: 20, seg: 7.5, w: 6, col: '#dfe6ec', dir: [-.1, 1], tur: 'yay', gizli: true }], hit: [{ do: 'detach', tag: 'sayfa', n: [1, 2], pop: 1.1 }, { do: 'sound', id: 'yirt', vol: .7 }], stages: [{ at: 1.8, acts: [{ do: 'hide', tag: 'spiral' }, { do: 'rope', i: 0 }, { do: 'sound', id: 'yay', vol: .7 }] }], end: [{ do: 'detach', tag: 'sayfa', pop: 1.5 }, { do: 'burst', p: 'kagit', n: 16 }] })

const kitap = it('kitap', 'Kitap', 'Ofis ve kırtasiye', 'karton', .7, 4, 'Kapağı ayrılır, sayfalar yelpaze gibi açılıp havada süzülür.', [
  pt('ana', rr(118, 160, [2, 5, 5, 2]), g => { flood(g, lin(g, -59, -80, 59, 80, '#d84a5a', '#a31f38', '#5e0c20')); g.strokeStyle = '#f2c45a'; g.lineWidth = 3; g.strokeRect(-40, -66, 88, 132); disk(g, '#f2c45a', 4, -8, 26); disk(g, '#a31f38', 12, -14, 22); for (let i = 0; i < 5; i++) disk(g, '#f2c45a', 30 - i * 13, 34 + (i % 2) * 9, 2.4); kutu(g, '#7a1428', -59, -80, 12, 160) }, { ...S, side: 30, thick: 6, cut: '#f6efdc', frac: { style: 'split', k: [2, 2], rough: .7, step: 6, min: 1400 } }),
  pt('kapak', rr(118, 160, [2, 5, 5, 2]), g => { flood(g, lin(g, -59, -80, 59, 80, '#c23a50', '#7a1428')); kutu(g, '#f6efdc', -50, -72, 100, 144, 3) }, { hidden: true, z: -1, thick: 5, cut: '#7a1428', mat: 'karton' }), ...kagitlar(12, 100, 142, 3, 0),
], { cell: 16, yirt: 'vur', hit: [{ do: 'burst', p: 'toz', n: 5, col: ['#e8dcc8'] }], stages: [{ at: .9, acts: [{ do: 'detach', tag: 'sayfa', n: [1, 2], pop: 1 }] }, { at: 1.8, acts: [{ do: 'detach', tag: 'kapak', pop: 1.4 }, { do: 'sound', id: 'yirt' }] }, { at: 2.8, acts: [{ do: 'detach', tag: 'sayfa', n: [3, 4], pop: 1.6 }] }], end: [{ do: 'detach', tag: 'sayfa', pop: 2.1 }, { do: 'sound', id: 'kagit' }] })

const zimba = it('zimba', 'Zımba makinesi', 'Ofis ve kırtasiye', 'metal', .5, 4, 'Kolu sekerek kapanır, teller yağmur gibi dökülür, yayı fırlar.', [
  pt('ana', smooth([[-80, 10], [70, 10], [84, 14], [84, 26], [-80, 26], [-86, 18]], 3), g => { gy(g, 30, '#59626d', '#23272e', '#0c0e11'); kutu(g, '#dfe6ec', 54, 9, 22, 5, 2) }, { ...S, side: 14, thick: 5, cut: '#59626d' }),
  pt('kol', smooth([[-84, 8], [-86, -10], [-50, -20], [62, -46], [82, -38], [80, -26], [20, -4]], 3), g => { flood(g, lin(g, 0, -46, 0, 8, '#ff7a6a', '#e0342c', '#8a100c')); isik(g, -40, -22, 0, 0); line(g, 'rgba(255,255,255,.7)', 3, -40, -18, 58, -41) }, { ...S, z: 1, side: 12, thick: 6, cut: '#b81e18', mat: 'plastik' }),
  pt('kol2', smooth([[-84, 8], [-86, -8], [-50, -14], [70, -12], [84, -6], [82, 6], [20, 8]], 3), g => { flood(g, lin(g, 0, -14, 0, 8, '#ff7a6a', '#e0342c', '#8a100c')); line(g, 'rgba(255,255,255,.7)', 3, -40, -9, 62, -8) }, { ...S, z: 1, side: 12, thick: 6, cut: '#b81e18', mat: 'plastik', hidden: true }),
  pt('ray', rr(120, 9, 2), g => gy(g, 9, '#ffffff', '#8b96a2'), { at: [6, 0], z: 0, side: 5, thick: 4, cut: '#8b96a2' }),
], { cell: 13, son: 'wreck', ropes: [{ from: [-20, 0], n: 11, seg: 6, w: 5, col: '#dfe6ec', dir: [.6, -1], tur: 'yay', gizli: true, serbest: true }], hit: [{ do: 'burst', p: 'tel', n: 9, col: ['#dfe6ec', '#c3cbd3'] }, { do: 'sound', id: 'halka' }, { do: 'dent', dep: 8, sig: 14, push: .6 }], stages: [{ at: .9, acts: [{ do: 'swap', from: 'kol', to: 'kol2' }] }, { at: 1.9, acts: [{ do: 'burst', p: 'tel', n: 30, col: ['#dfe6ec'], up: 1.6 }] }, { at: 2.8, acts: [{ do: 'rope', i: 0 }, { do: 'sound', id: 'yay' }, { do: 'detach', tag: 'ray', pop: 1.1 }] }], end: [{ do: 'detach', tag: 'kol2', pop: 1.7 }, { do: 'burst', p: 'tel', n: 46, col: ['#dfe6ec', '#ffffff'], up: 1.7 }] })

const klasor = it('klasor', 'Klasör', 'Ofis ve kırtasiye', 'karton', .8, 3, 'Metal halkaları tak diye açılır, kâğıtları kayıp yayılır.', [
  pt('ana', rr(74, 168, 3), g => { gx(g, 74, '#4f8dff', '#1f5bd8', '#0e2f7c'); kutu(g, '#ffffff', -24, -66, 48, 74, 3); for (let i = 0; i < 4; i++) line(g, '#8b96a2', 2, -16, -52 + i * 13, i % 2 ? 6 : 16, -52 + i * 13); disk(g, '#dfe6ec', 0, 52, 15); disk(g, '#0a1c48', 0, 52, 10) }, { ...S, side: 92, thick: 5, cut: '#2a62d8', frac: { style: 'split', k: [2, 2], axis: 0, rough: .6, step: 7, min: 1400 } }),
  ...[-30, 26].map((y, i) => pt('hl' + i, kemer(0, 0, 21, 16, 4, PI * .95, PI * 2.05), g => gy(g, 32, '#ffffff', '#7f8a96'), { tag: 'halka', at: [0, y], z: 2, hidden: true, mat: 'metal', side: 3, thick: 4, cut: '#8b96a2' })), ...kagitlar(8, 104, 140, 16, 4),
], { cell: 14, hit: [{ do: 'dent', dep: 7, sig: 20, push: .7 }], stages: [{ at: .9, acts: [{ do: 'sound', id: 'halka' }, { do: 'detach', tag: 'sayfa', n: [2, 3], pop: 1.1 }] }, { at: 1.8, acts: [{ do: 'sound', id: 'halka' }, { do: 'detach', tag: 'halka', pop: 1.5 }, { do: 'detach', tag: 'sayfa', n: [2, 3], pop: 1.4 }] }], end: [{ do: 'detach', tag: 'sayfa', pop: 1.8 }, { do: 'sound', id: 'yirt' }] })

const tahta = it('tahta', 'Yazı tahtası', 'Ofis ve kırtasiye', 'seramik', 1.6, 4, 'Çatlak boydan boya ilerler, çerçevesi köşeden açılır, mıknatıslar düşer.', [
  pt('ana', rr(204, 132, 2), g => { flood(g, lin(g, -102, -66, 102, 66, '#ffffff', '#f0f3f6', '#d3dae2')); g.lineCap = 'round'; g.strokeStyle = '#1f5bd8'; g.lineWidth = 3; g.beginPath(); g.moveTo(-78, 34); g.lineTo(-48, 8); g.lineTo(-22, 20); g.lineTo(10, -18); g.lineTo(34, -8); g.stroke(); g.strokeStyle = '#e0342c'; g.beginPath(); g.moveTo(24, -28); g.lineTo(38, -10); g.lineTo(18, -4); g.stroke(); yaz(g, 'ACİL!', -52, -38, 20, '#e0342c'); line(g, '#23272e', 2.4, 52, 20, 86, 20); line(g, '#23272e', 2.4, 52, 32, 76, 32) }, { ...S, thick: 5, cut: '#c98a4b', frac: { style: 'grain', axis: .5, k: [2, 2], sub: 3, rough: .5, step: 12, min: 1300 } }),
  ...([[0, -70, 218, 12], [0, 70, 218, 12], [-106, 0, 12, 132], [106, 0, 12, 132]] as const).map(([x, y, w, h], i) => pt('c' + i, rr(w, h, 2), g => w > h ? gy(g, 12, '#ffffff', '#aab4bf', '#5a6570') : gx(g, 12, '#ffffff', '#aab4bf', '#5a6570'), { ...S, tag: 'cerceve', at: [x, y], z: 1, side: 6, mat: 'metal', thick: 5, cut: '#8b96a2', kg: .2 })),
  ...([[-86, -8, '#ff7a1a'], [66, -44, '#8b5cf6'], [84, -44, '#1ec8c0']] as const).map(([x, y, c], i) => pt('m' + i, circ(8, 16), g => { flood(g, c); disk(g, 'rgba(255,255,255,.6)', -2.6, -3, 3) }, { tag: 'miknatis', at: [x, y], z: 2, side: 5, mat: 'plastik', thick: 5, cut: c, kg: .03, para: i === 1 })),
], { dusme: .04, hit: [{ do: 'detach', tag: 'miknatis', n: [1, 1], near: 600, pop: .7 }], stages: [{ at: 1.8, acts: [{ do: 'detach', tag: 'cerceve', n: [1, 1], near: 600, pop: .8 }] }, { at: 2.8, acts: [{ do: 'detach', tag: 'cerceve', n: [2, 2], near: 600, pop: .9 }] }], end: [{ do: 'burst', p: 'toz', n: 18, col: ['#ffffff'] }] })

const cetvel = it('cetvel', 'Cetvel', 'Ofis ve kırtasiye', 'plastik', .08, 2, 'Ucuna basınca titreşip tınlar, fazla bükülünce kırılır.', [
  pt('ana', rr(216, 30, 3), g => { flood(g, lin(g, 0, -15, 0, 15, 'rgba(255,236,120,.95)', 'rgba(250,200,40,.88)', 'rgba(214,150,10,.92)')); for (let i = 0; i <= 40; i++) line(g, 'rgba(60,40,0,.85)', 1.1, -102 + i * 5.1, -15, -102 + i * 5.1, i % 10 ? (i % 5 ? -9 : -5) : -1); for (let i = 0; i <= 4; i++) yaz(g, String(i * 5), -100 + i * 50, 6, 9, '#4a3000'); isik(g, -100, 11, 200, 2, .7); disk(g, 'rgba(60,40,0,.35)', 96, 5, 4.4) }, { ...S, side: 4, thick: 4, cut: '#ffe98a', frac: { style: 'split', axis: PI / 2, k: [1, 1], sub: 1, rough: .35, min: 400 } }),
], { cell: 13, vurSes: 'cetvel', elSes: 'cetvel', dokun: [], soft: { k: 900, c: 1.4, cp: 2600, give: 36, plastic: 0 }, end: [{ do: 'burst', p: 'kirinti', n: 8, col: ['#ffe98a', '#fac828'], size: .7 }] })

const kalemlik = it('kalemlik', 'Masaüstü kalemlik', 'Ofis ve kırtasiye', 'metal', .3, 2, 'Devrilir, içindekiler saçılır, tel gövdesi ezilir.', [
  pt('ana', [[-36, -36], [36, -36], [31, 50], [-31, 50]], g => { flood(g, 'rgba(16,18,22,.62)'); g.strokeStyle = '#c3cbd3'; g.lineWidth = 1.6; for (let i = -12; i < 14; i++) { g.beginPath(); g.moveTo(i * 9 - 40, -40); g.lineTo(i * 9 + 40, 56); g.moveTo(i * 9 + 40, -40); g.lineTo(i * 9 - 40, 56); g.stroke() } line(g, '#ffffff', 5, -37, -35, 37, -35); line(g, '#8b96a2', 6, -32, 49, 32, 49) }, { ...S, side: 14, thick: 4, cut: '#59626d' }),
  ...([['#ffd23f', -22, -.14, 92], ['#ff4a4a', -8, -.04, 104], ['#1ec88a', 7, .05, 96], ['#2f7bff', 21, .15, 88]] as const).map(([c, x, a, h], i) => { const q: V[] = ([[-5, -h / 2 + 12], [0, -h / 2], [5, -h / 2 + 12], [5, h / 2], [-5, h / 2]] as V[]).map(([X, Y]) => [X * Math.cos(a) - Y * Math.sin(a), X * Math.sin(a) + Y * Math.cos(a)] as V); return pt('k' + i, q, g => { g.rotate(a); gx(g, 10, '#ffffff', [.25, c], c, 'rgba(0,0,0,1)'); kutu(g, '#f2cf9e', -6, -h / 2 - 2, 12, 14); g.fillStyle = c; g.beginPath(); g.moveTo(-2, -h / 2 + 5); g.lineTo(0, -h / 2 - 1); g.lineTo(2, -h / 2 + 5); g.fill() }, { tag: 'kalem', at: [x, -22], z: -1, mat: 'ahsap', side: 3, thick: 4, cut: '#efc18a', kg: .03, yatma: true, frac: { style: 'split', axis: 0, k: [1, 1], rough: 1.2, step: 3, min: 60 } }) }),
], { cell: 12, son: 'wreck', hit: [{ do: 'detach', tag: 'kalem', n: [2, 2], pop: 1.2 }, { do: 'dent', dep: 10, sig: 18, push: 1.6 }], end: [{ do: 'detach', tag: 'kalem', pop: 1.5 }, { do: 'burst', p: 'tel', n: 10, col: ['#ff7a1a', '#dfe6ec'] }, { do: 'dent', dep: 16, sig: 36, push: 2.6 }] })

/* ---------- D. Ev ve salon ---------- */
const cicek = (id: string, x: number, y: number, c: string, h: number): PartDef => pt(id, smooth([[-11, -4], [-5, -14], [6, -14], [12, -4], [7, 6], [2.4, 8], [2.4, h], [-2.4, h], [-2.4, 8], [-7, 6]], 3), g => { kutu(g, '#3f9a4a', -3, 4, 6, h); for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI; disk(g, c, Math.cos(a) * 7, -4 + Math.sin(a) * 7, 5.6) } disk(g, '#ffe27a', 0, -4, 4.6) }, { tag: 'cicek', at: [x, y], z: -1, mat: 'karton', thick: 0, hafif: true, kg: .02 })
const vazo = it('vazo', 'Vazo', 'Ev ve salon', 'seramik', .9, 3, 'Boynu kopar, su ve çiçekler dökülür, gövde büyük parçalara ayrılır.', [
  pt('ana', smooth(torna([[20, -26], [44, -4], [50, 26], [36, 58], [26, 68]]), 4), g => { gx(g, 100, '#b79bff', [.35, '#7a4be0'], '#2f1470'); for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(255,214,120,.9)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-52 + i * 13, 24); g.lineTo(-45.5 + i * 13, 12); g.lineTo(-39 + i * 13, 24); g.stroke() } line(g, '#ffd678', 3, -56, 32, 56, 32); disk(g, 'rgba(255,255,255,.55)', -26, -2, 6, 14) }, { ...S, thick: 9, cut: '#f0e2cf', frac: { style: 'star', k: [4, 5], sub: 1, rough: .45, min: 700 } }),
  pt('boyun', torna([[24, -62], [22, -56], [15, -46], [19, -26]]), g => { gx(g, 44, '#b79bff', '#7a4be0', '#2f1470'); line(g, '#ffd678', 4, -24, -60, 24, -60) }, { ...S, z: 1, thick: 9, cut: '#f0e2cf', yatma: true }),
  cicek('ci0', -16, -96, '#ff6a8a', 40), cicek('ci1', 2, -108, '#ffffff', 52), cicek('ci2', 19, -94, '#ff9a3c', 38),
], { hit: [{ do: 'burst', p: 'damla', n: 6, col: ['#bfe8f6'], at: [0, -60] }], stages: [{ at: 1.7, acts: [{ do: 'detach', tag: 'boyun', pop: 1.1 }, { do: 'detach', tag: 'cicek', n: [1, 1], pop: 1.2 }] }], end: [{ do: 'detach', tag: 'cicek', pop: 1.3 }, { do: 'burst', p: 'damla', n: 50, col: ['#bfe8f6', '#8fd4ee'] }, { do: 'stain', col: '#6fb4cc', size: 110 }, { do: 'sound', id: 'su' }] })

const cerceve = it('cerceve', 'Fotoğraf çerçevesi', 'Ev ve salon', 'ahsap', .5, 3, 'Camı yıldız gibi çatlar, köşeleri ayrılır, içindeki manzara kartı süzülür.', [
  pt('ana', rr(110, 82, 0), g => { flood(g, lin(g, -55, -41, 55, 41, 'rgba(240,252,255,.5)', 'rgba(200,232,240,.14)', 'rgba(220,246,255,.3)')); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(-40, -41); g.lineTo(-16, -41); g.lineTo(-44, 41); g.lineTo(-68, 41); g.fill() }, { z: 1, mat: 'cam', thick: 3, cut: '#d8fff6', frac: { style: 'star', k: [9, 11], sub: 8, rough: .1, min: 60 } }),
  pt('kart', rr(110, 82, 0), g => { flood(g, lin(g, 0, -41, 0, 41, '#ffb86a', '#ff8a7a', '#6a5ac8')); disk(g, '#fff2c4', 20, -10, 11); g.fillStyle = '#4a3f9a'; g.beginPath(); g.moveTo(-60, 20); g.lineTo(-28, -12); g.lineTo(0, 14); g.lineTo(24, -2); g.lineTo(60, 24); g.lineTo(60, 45); g.lineTo(-60, 45); g.fill(); g.fillStyle = '#2b2a6a'; g.fillRect(-60, 24, 120, 30); for (let i = 0; i < 5; i++) line(g, 'rgba(255,200,140,.7)', 1.6, 8 + i * 3, 27 + i * 3, 32 - i * 3, 27 + i * 3) }, { z: 0, mat: 'kagit', thick: 1, hafif: true, kg: .02 }),
  ...([[0, -51, 142, 20, 0], [0, 51, 142, 20, 1], [-61, 0, 20, 82, 2], [61, 0, 20, 82, 3]] as const).map(([x, y, w, h, i]) => pt('c' + i, rr(w, h, 1), g => { wood(g, w, h, h > w, '#c98a4b', '#8a5222', 40 + i); h > w ? kutu(g, 'rgba(255,220,160,.5)', -7, -h / 2, 3, h) : kutu(g, 'rgba(255,220,160,.5)', -w / 2, -7, w, 3) }, { ...S, tag: 'cerceve', at: [x, y], z: 2, side: 9, thick: 8, cut: '#e8b983', kg: .1, frac: { style: 'grain', axis: h > w ? PI / 2 : 0, k: [1, 1], rough: .9, step: 6, min: 200 } })),
], { stages: [{ at: 1.7, acts: [{ do: 'detach', tag: 'cerceve', n: [1, 1], near: 400, pop: .8 }] }], end: [{ do: 'detach', tag: 'kart', pop: 1.7 }, { do: 'burst', p: 'cam', n: 16 }, { do: 'burst', p: 'kiymik', n: 8 }] })

const ayna = it('ayna', 'Dekoratif ayna', 'Ev ve salon', 'cam', 1.2, 3, 'Her çatlak yansımayı böler, uzun parçalar düşerken ışık çakar.', [
  pt('ana', circ(1, 44).map(([x, y]) => [x * 54, y * 76] as V), g => { flood(g, lin(g, -54, -76, 54, 76, '#eaf6ff', [.3, '#a8c4da'], [.5, '#dff0fc'], [.7, '#8aa8c2'], '#c8dcec')); for (const [x, w, a] of [[-30, 14, .75], [-8, 6, .5], [26, 10, .35]]) { g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.moveTo(x + 40, -90); g.lineTo(x + 40 + w, -90); g.lineTo(x - 40 + w, 90); g.lineTo(x - 40, 90); g.fill() } }, { ...S, thick: 4, cut: '#dffcff', frac: { style: 'star', k: [8, 10], sub: 5, rough: .1, min: 110 } }),
  ...[0, 1].map(i => pt('cr' + i, kemer(0, 0, 68, 90, 15, i ? 0 : PI, i ? PI : 2 * PI, 22), g => { flood(g, lin(g, -60, -80, 60, 80, '#fff0b8', '#e0a832', '#8a5a08')); for (let k = 0; k < 28; k++) { const a = (k / 28) * 2 * PI; disk(g, '#b07c14', Math.cos(a) * 61, Math.sin(a) * 83, 5); disk(g, '#fff0b8', Math.cos(a) * 60 - 1, Math.sin(a) * 82 - 1.4, 2.6) } }, { ...S, tag: 'cerceve', z: 1, side: 7, mat: 'metal', thick: 6, cut: '#b07c14', kg: .3 })),
], { hit: [{ do: 'isik', v: .22 }, { do: 'burst', p: 'cam', n: 5 }], stages: [{ at: 1.8, acts: [{ do: 'detach', tag: 'cr1', pop: .6 }] }], end: [{ do: 'isik', v: .7 }, { do: 'burst', p: 'cam', n: 30 }] })

const lamba = it('lamba', 'Masa lambası', 'Ev ve salon', 'metal', 1.1, 4, 'Ampulü patlayınca sahne bir an kararır, başlığı yamulur, kolu yaylanır.', [
  pt('ana', smooth([[-44, 96], [-40, 84], [-10, 80], [10, 80], [40, 84], [44, 96]], 3), g => { gy(g, 190, '#4a525d', '#ff9a4a', '#c24e00') }, { ...S, side: 8, thick: 5, cut: '#a84300' }),
  pt('kol1', [[-5, 82], [5, 82], [30, 14], [21, 10]], g => gx(g, 60, '#ffffff', '#aab4bf', '#5a6570'), { ...S, tag: 'kol', z: -1, side: 4, thick: 5, cut: '#8b96a2' }), pt('kol2', [[21, 10], [30, 18], [-14, -52], [-22, -46]], g => gx(g, 60, '#ffffff', '#aab4bf', '#5a6570'), { ...S, tag: 'kol', z: -1, side: 4, thick: 5, cut: '#8b96a2' }), pt('mafsal', circ(8, 16), g => top3(g, 9, '#ffffff', '#ff7a1a', '#8f3a00'), { tag: 'kol', at: [26, 13], side: 3, thick: 5, cut: '#a84300' }),
  pt('ampul', smooth([[-13, -4], [-15, 9], [0, 21], [15, 9], [13, -4]], 4), g => flood(g, rad(g, -3, 6, 1, 24, '#ffffff', '#fff2b0', '#ffc84a')), { at: [-38, -32], z: 0, mat: 'cam', thick: 3, cut: '#fff6d0', frac: { style: 'star', k: [6, 7], sub: 4, rough: .2, min: 10 } }),
  pt('baslik', [[-22, -78], [-4, -72], [-6, -22], [-72, -40], [-58, -72]], g => { flood(g, lin(g, -70, -70, 0, -20, '#ffc08a', '#ff7a1a', '#9c3d00')); line(g, 'rgba(255,240,220,.8)', 3, -56, -66, -26, -74); line(g, '#fff2b0', 4, -72, -38, -6, -20) }, { ...S, z: 1, side: 8, thick: 5, cut: '#c24e00' }),
], { cell: 12, soft: { k: 900, c: 7 }, son: 'wreck', ropes: [{ from: [40, 92], n: 12, seg: 8, w: 4, col: '#30363e', dir: [1, .2], plug: '#59626d' }, { from: [26, 13], n: 9, seg: 6, w: 5, col: '#dfe6ec', dir: [1, .4], tur: 'yay', gizli: true }], hit: [{ do: 'dent', dep: 12, sig: 18, push: 1.7 }], stages: [{ at: .9, acts: [{ do: 'shatter', tag: 'ampul' }, { do: 'isik', v: -.95 }, { do: 'burst', p: 'kivilcim', n: 20, at: [-38, -26] }, { do: 'sound', id: 'patla', vol: .6 }] }, { at: 2.7, acts: [{ do: 'rope', i: 1 }, { do: 'sound', id: 'yay' }] }], end: [{ do: 'detach', tag: 'baslik', pop: 1.3 }, { do: 'burst', p: 'kivilcim', n: 18 }] })

const saksi = it('saksi', 'Saksı', 'Ev ve salon', 'tas', 1.3, 3, 'Toprağı saçılır, bitki köküyle bütün kalır, kil iri parçalara ayrılır.', [
  pt('ana', [[-50, -14], [50, -14], [50, 4], [44, 5], [36, 66], [-36, 66], [-44, 5], [-50, 4]], g => { gx(g, 100, '#f09a6a', [.4, '#d06a3a'], '#7a3010'); kutu(g, 'rgba(255,220,190,.35)', -50, -14, 100, 5); kutu(g, 'rgba(60,16,0,.28)', -46, 4, 92, 5); isik(g, -36, 14, 7, 42, .35) }, { ...S, thick: 12, cut: '#b8562a', yatma: true, frac: { style: 'star', k: [4, 5], sub: 1, rough: .55, min: 700 } }),
  pt('bitki', smooth([[-6, 6], [-34, -6], [-62, -34], [-54, -50], [-30, -40], [-40, -78], [-24, -92], [-6, -60], [2, -106], [18, -108], [20, -62], [40, -88], [56, -76], [38, -42], [62, -44], [64, -26], [34, -6], [8, 6], [26, 24], [22, 42], [8, 30], [2, 50], [-6, 32], [-22, 44], [-24, 24]], 3), g => { flood(g, lin(g, -40, -100, 40, 0, '#a8e86a', '#4faa3a', '#1f6a2a')); for (const [x, y] of [[-52, -42], [-30, -84], [10, -100], [48, -80], [56, -34]]) line(g, 'rgba(230,255,190,.75)', 2.4, 0, 0, x * .5, y * .55, x, y); kutu(g, '#5a3418', -40, 4, 80, 60); for (let i = -4; i < 5; i++) line(g, '#a87848', 1.6, i * 4, 6, i * 6, 40) }, { at: [0, -12], z: -1, mat: 'karton', thick: 0, kg: .3 }),
], { hit: [{ do: 'burst', p: 'kirinti', n: 7, col: ['#4a2a14', '#6b3d1e'], at: [0, -16] }], end: [{ do: 'burst', p: 'kirinti', n: 80, col: ['#4a2a14', '#6b3d1e', '#38200e'], size: 1.2 }, { do: 'stain', col: '#4a2a14', size: 110 }, { do: 'burst', p: 'toz', n: 14, col: ['#b8562a'] }] })

const tabure = it('tabure', 'Plastik tabure', 'Ev ve salon', 'plastik', 1, 4, 'Bacakları yana açılır, oturma yeri beyazlayıp çatlar.', [
  pt('ana', smooth([[-62, -28], [-50, -44], [50, -44], [62, -28], [58, -20], [-58, -20]], 3), g => { gy(g, 88, '#ff8a9a', '#ff4a6a', '#a8143a'); disk(g, 'rgba(255,220,226,.7)', -8, -40, 38, 4); disk(g, '#8a0e2c', 0, -36, 9, 2.4) }, { ...S, side: 12, thick: 8, cut: '#ffb8c4', frac: { style: 'star', k: [3, 4], sub: 1, rough: .35, min: 500 } }),
  ...([[-46, -8, 1], [46, 8, 1], [-24, -3, 0], [24, 3, 0]] as const).map(([x, d, on], i) => pt('b' + i, [[x - 9, -22], [x + 9, -22], [x + d * 2 + 7, on ? 66 : 52], [x + d * 2 - 7, on ? 66 : 52]], g => { flood(g, lin(g, x - 14, 0, x + 14, 0, on ? '#ff8a9a' : '#d8305a', on ? '#ff4a6a' : '#b81a42', '#8a0e2c')); isik(g, x - 4 + d * .6, -14, 3, 60, .4) }, { ...S, tag: 'bacak', z: on ? 1 : -1, side: 6, thick: 6, cut: '#ffb8c4', kg: .15, yatma: true })),
], { cell: 13, hit: [{ do: 'white', r: 26 }], stages: [{ at: 1.7, acts: [{ do: 'detach', tag: 'bacak', n: [1, 1], near: 400, pop: .9 }] }, { at: 2.7, acts: [{ do: 'detach', tag: 'bacak', n: [2, 2], pop: .9 }] }], end: [{ do: 'burst', p: 'kirinti', n: 12, col: ['#ff8a9a', '#ffb8c4'] }] })

const sakkutu = it('sakkutu', 'Saklama kutusu', 'Ev ve salon', 'plastik', .9, 4, 'Kapağı zıplar, köşeleri göçer, içinden rastgele küçük bir eşya çıkar.', [
  pt('ana', [[-90, -34], [90, -34], [82, 52], [-82, 52]], g => { gy(g, 90, '#a8b4f0', '#6a78d8', '#36409a'); for (let i = -3; i < 4; i++) { kutu(g, 'rgba(20,24,90,.28)', i * 24 - 8, -14, 16, 54, 5); kutu(g, 'rgba(255,255,255,.22)', i * 24 - 8, -14, 3, 54, 2) } }, { ...S, side: 44, thick: 5, cut: '#8a96e4', frac: { style: 'star', k: [4, 4], rough: .35, min: 900 } }),
  pt('kapak', rr(194, 20, 6), g => { gy(g, 20, '#ffffff', '#e4e8fa', '#8a94c8'); kutu(g, '#ff7a1a', -20, -2, 40, 12, 3) }, { ...S, at: [0, -42], z: 1, side: 46, thick: 7, cut: '#c8d0f0' }),
], { cell: 14, hit: [{ do: 'white', r: 18 }], stages: [{ at: 1.8, acts: [{ do: 'detach', tag: 'kapak', pop: 1.9 }] }, { at: 2.7, acts: [{ do: 'esya', list: ['ordek', 'domates', 'araba', 'topac', 'silgi', 'kupa', 'donut', 'ziplayan'] }] }], end: [{ do: 'burst', p: 'kirinti', n: 14, col: ['#a8b4f0', '#6a78d8'] }] })

const cark = (r: number, n: number, x = 0, y = 0): V[] => Array.from({ length: n * 4 }, (_, i) => { const a = (i / (n * 4)) * 2 * PI, q = i % 4 < 2 ? r : r * .8; return [x + Math.cos(a) * q, y + Math.sin(a) * q] as V })
const disli = (id: string, r: number, x: number, y: number, c: string, o: Partial<PartDef> = {}): PartDef => pt(id, cark(r, Math.round(r * .7)), g => { flood(g, rad(g, -r * .3, -r * .3, 1, r * 1.4, '#fff6d0', c, '#6a4400')); disk(g, 'rgba(50,30,0,.75)', 0, 0, r * .3); for (let i = 0; i < 4; i++) disk(g, 'rgba(50,30,0,.4)', Math.cos(i * PI / 2) * r * .54, Math.sin(i * PI / 2) * r * .54, r * .13) }, { tag: 'disli', at: [x, y], z: -1, hidden: true, mat: 'metal', side: 3, thick: 4, cut: c, kg: .04, ...o })
const saat = it('saat', 'Masa saati', 'Ev ve salon', 'metal', .8, 4, 'Akrep ve yelkovan hızla döner, camı atar, dişlileri saçılır, tik tak susar.', [
  pt('ana', circ(56, 40), g => { flood(g, lin(g, -50, -50, 50, 50, '#ffffff', '#1ec8c0', '#0b6a68')); disk(g, '#fffaf0', 0, 0, 45); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; line(g, '#23272e', i % 3 ? 2 : 4, Math.sin(a) * 38, -Math.cos(a) * 38, Math.sin(a) * 42, -Math.cos(a) * 42) } yaz(g, '12', 0, -28, 11, '#23272e'); yaz(g, '6', 0, 29, 11, '#23272e') }, { ...S, side: 14, thick: 6, cut: '#0b8a86' }),
  pt('akrep', [[-3, 6], [-2.4, -22], [0, -26], [2.4, -22], [3, 6]], g => flood(g, '#23272e'), { tag: 'ibre', z: 1, don: .12, mat: 'metal', thick: 3 }), pt('yelk', [[-2, 8], [-1.6, -34], [0, -38], [1.6, -34], [2, 8]], g => flood(g, '#ff5a3c'), { tag: 'ibre', z: 1.1, don: 1.4, mat: 'metal', thick: 3 }),
  pt('cam', circ(45, 32), g => { flood(g, 'rgba(210,240,250,.16)'); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-16, -20, 20, 10, -.7, 0, 7); g.fill() }, { z: 2, mat: 'cam', thick: 3, cut: '#dffcff', frac: { style: 'star', k: [7, 8], sub: 5, rough: .15, min: 40 } }),
  ...[-1, 1].flatMap(s => [pt('zil' + s, smooth([[-22, 6], [-18, -10], [0, -17], [18, -10], [22, 6]], 3), g => top3(g, 22, '#fff6d0', '#e0a832', '#7a5008'), { tag: 'zil', at: [s * 32, -56], z: -1, side: 5, mat: 'metal', thick: 6, cut: '#b07c14', kg: .08 }), pt('ay' + s, [[s * 28 - 6, 44], [s * 28 + 6, 44], [s * 44 + 4, 68], [s * 44 - 5, 68]], g => flood(g, lin(g, 0, 44, 0, 68, '#0b8a86', '#063f3e')), { ...S, tag: 'ayak', z: -1, side: 4, mat: 'metal', thick: 5, cut: '#0b6a68' })]),
  disli('ds0', 17, -14, 6, '#e0a832'), disli('ds1', 12, 14, -10, '#c3cbd3'), disli('ds2', 10, 12, 18, '#e0a832'), disli('ds3', 7, -8, -20, '#d88a3c'),
], { cell: 12, son: 'wreck', davranis: 'saat', ropes: [{ from: [0, 0], n: 9, seg: 6, w: 4, col: '#e0a832', dir: [.4, -1], tur: 'yay', gizli: true, serbest: true }], hit: [{ do: 'don', k: 3.4 }, { do: 'sound', id: 'zurna' }, { do: 'dent', dep: 9, sig: 16, push: .8 }], stages: [{ at: .9, acts: [{ do: 'shatter', tag: 'cam' }] }, { at: 1.8, acts: [{ do: 'detach', tag: 'zil', pop: 1.3 }] }, { at: 2.8, acts: [{ do: 'detach', tag: 'disli', n: [2, 2], pop: 1.4 }] }], end: [{ do: 'don', k: 0 }, { do: 'detach', tag: 'disli', pop: 1.8 }, { do: 'detach', tag: 'ibre', pop: 1.5 }, { do: 'rope', i: 0 }, { do: 'sound', id: 'yay' }] })

/* ---------- E. Oyuncaklar ---------- */
const robot = it('robot', 'Oyuncak robot', 'Oyuncaklar', 'metal', .9, 5, 'Parçaları sırayla çıkar, ışıkları yanıp söner, birkaç adım atıp devrilir.', [
  pt('ana', rr(72, 66, 6, -36, -24), g => { gx(g, 72, '#ff9a8a', '#e0402c', '#7a120a'); kutu(g, '#f4e6c4', -24, -14, 48, 30, 4); for (let i = 0; i < 3; i++) disk(g, '#3a1a10', -14 + i * 14, -4, 5); line(g, '#3a1a10', 2, -18, 9, 18, 9) }, { ...S, side: 18, thick: 5, cut: '#b82a1a' }),
  ...[0, 1, 2].map(i => pt('isik' + i, circ(4.6, 12), g => { flood(g, ['#7dff9a', '#ffd23f', '#6ad8ff'][i]); disk(g, '#ffffff', -1, -1, 1.8) }, { tag: 'isik', at: [-14 + i * 14, -4], z: 2, kare: [i, 3, 3], thick: 3, carry: 1 })),
  pt('kafa', rr(56, 40, 7), g => { gx(g, 56, '#ffffff', '#aab4bf', '#5a6570'); for (const x of [-13, 13]) { disk(g, '#23272e', x, -4, 9); disk(g, '#ffd23f', x, -4, 6); disk(g, '#ffffff', x - 2, -6, 2) } kutu(g, '#23272e', -14, 9, 28, 6, 2); for (let i = 0; i < 5; i++) line(g, '#aab4bf', 1.4, -9 + i * 5, 9, -9 + i * 5, 15) }, { ...S, at: [0, -46], z: 1, side: 16, thick: 6, cut: '#8b96a2', kg: .15 }),
  pt('anten', [[-1.6, 0], [-1.6, -18], [-5, -22], [0, -28], [5, -22], [1.6, -18], [1.6, 0]], g => { flood(g, '#8b96a2'); disk(g, '#ff7a1a', 0, -23, 5) }, { at: [0, -65], thick: 3, cut: '#8b96a2', kg: .02 }),
  ...[-1, 1].flatMap(s => [pt('kol' + s, rr(15, 50, 5), g => { gx(g, 15, '#ffffff', '#8b96a2'); disk(g, '#e0402c', 0, 20, 7) }, { ...S, tag: 'kol', at: [s * 46, 6], z: -1, side: 8, thick: 6, cut: '#8b96a2', kg: .06 }), pt('bac' + s, rr(22, 38, [3, 3, 7, 7]), g => { gx(g, 22, '#c3cbd3', '#59626d'); kutu(g, '#e0402c', -12, 8, 24, 12, 3) }, { ...S, tag: 'bacak', at: [s * 18, 60], z: -1, side: 12, thick: 6, cut: '#59626d', kg: .1 })]),
  disli('rd0', 11, -8, 4, '#e0a832'), disli('rd1', 8, 12, 0, '#c3cbd3'),
], { cell: 13, son: 'wreck', davranis: 'yuru', hit: [{ do: 'sound', id: 'bip' }, { do: 'dent', dep: 10, sig: 15, push: .7 }, { do: 'burst', p: 'kivilcim', n: 5 }], stages: [{ at: .9, acts: [{ do: 'detach', tag: 'anten', pop: 1.4 }] }, { at: 1.8, acts: [{ do: 'detach', tag: 'kol', n: [1, 1], near: 400, pop: 1.2 }] }, { at: 2.8, acts: [{ do: 'detach', tag: 'kol', pop: 1.2 }] }, { at: 3.7, acts: [{ do: 'detach', tag: 'kafa', pop: 1.7 }] }], end: [{ do: 'detach', tag: 'bacak', pop: 1.2 }, { do: 'detach', tag: 'disli', pop: 1.5 }, { do: 'burst', p: 'kivilcim', n: 24 }] })

const tulum = (g: G, w: number) => gx(g, w, '#ffffff', '#eef1f5', '#9aa6b4')
const astronot = it('astronot', 'Oyuncak astronot', 'Oyuncaklar', 'plastik', .3, 4, 'Takma eklemlerinden ayrılır, kaskı yuvarlanır.', [
  pt('ana', rr(52, 56, 10), g => { tulum(g, 52); kutu(g, '#30363e', -15, -12, 30, 20, 4); disk(g, '#ff5a3c', -8, -5, 3); disk(g, '#1ec88a', 0, -5, 3); disk(g, '#2f7bff', 8, -5, 3); kutu(g, '#ff7a1a', -26, 14, 52, 5) }, { ...S, side: 12, thick: 8, cut: '#c3cbd3', frac: { style: 'split', k: [1, 1], axis: PI / 2, rough: .3, min: 500 } }),
  pt('kask', circ(29, 32), g => { top3(g, 30, '#ffffff', '#eef1f5', '#8b96a6'); g.fillStyle = lin(g, -18, -16, 18, 14, '#ffd88a', '#e08a20', '#5a2a08'); g.beginPath(); g.ellipse(2, 1, 20, 16, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-7, -6, 6, 3, -.6, 0, 7); g.fill() }, { ...S, at: [0, -52], z: 1, side: 6, thick: 8, cut: '#c3cbd3', kg: .08, dizilir: true }),
  pt('sirt', rr(62, 48, 6), g => gx(g, 62, '#8b96a2', '#59626d'), { at: [0, -4], z: -2, side: 10, thick: 6, cut: '#59626d' }),
  ...[-1, 1].flatMap(s => [pt('kol' + s, smooth([[-8, -20], [8, -20], [10, 18], [0, 25], [-10, 18]], 3), g => { tulum(g, 20); kutu(g, '#ff7a1a', -10, 8, 20, 5) }, { ...S, tag: 'kol', at: [s * 36, 2], z: -1, side: 7, thick: 7, cut: '#c3cbd3', kg: .03 }), pt('bac' + s, rr(23, 42, [5, 5, 7, 7]), g => { tulum(g, 23); kutu(g, '#59626d', -12, 12, 24, 12, 3) }, { ...S, tag: 'bacak', at: [s * 14, 47], z: -1, side: 9, thick: 7, cut: '#c3cbd3', kg: .04 })]),
], { cell: 13, stages: [{ at: .9, acts: [{ do: 'detach', tag: 'kol', n: [1, 1], near: 400, pop: 1.2 }] }, { at: 1.8, acts: [{ do: 'detach', tag: 'kask', pop: 1.5 }] }, { at: 2.7, acts: [{ do: 'detach', tag: 'kol', pop: 1.2 }, { do: 'detach', tag: 'bacak', n: [1, 1], pop: 1 }] }], end: [{ do: 'detach', tag: 'bacak', pop: 1.1 }, { do: 'detach', tag: 'sirt', pop: 1.2 }] })

const oP = smooth([[-52, 34], [-62, 8], [-74, -10], [-54, -10], [-30, 0], [-12, -8], [-16, -34], [2, -54], [30, -52], [42, -32], [38, -12], [54, 6], [56, 30], [40, 44], [-34, 44]], 4)
const ordek = it('ordek', 'Lastik ördek', 'Oyuncaklar', 'lastik', .2, 1, 'Kırılmaz. Sıkınca viyaklar, yassılaşır, bırakınca zıplar.', [
  pt('ana', oP, g => { flood(g, rad(g, -6, -30, 6, 120, '#fff3a0', '#ffd21f', '#d88a00')); g.fillStyle = 'rgba(200,120,0,.35)'; g.beginPath(); g.moveTo(-34, 8); g.quadraticCurveTo(0, 0, 22, 12); g.quadraticCurveTo(6, 36, -26, 30); g.fill(); disk(g, '#23272e', 22, -34, 5); disk(g, '#ffffff', 20.4, -36, 2); isik(g, -4, -46, 14, 5, .8) }, { ...S }),
  pt('gaga', smooth([[-10, -7], [10, -5], [20, 1], [8, 7], [-10, 7]], 3), g => { gy(g, 14, '#ffa04a', '#f26405', '#a83c00'); line(g, 'rgba(90,30,0,.6)', 1.4, -8, 1, 16, 1) }, { at: [48, -28], z: 1 }),
], { cell: 11, kirilmaz: true, sek: .66, vurSes: 'vik', elSes: 'vik', dokun: [], soft: { squash: .3, give: 26, k: 420, c: 7 }, hit: [] })

const bloklar = it('bloklar', 'Yapı blokları', 'Oyuncaklar', 'plastik', .6, 2, 'Yığın bloklara ayrılır, bloklar tekrar üst üste dizilebilir.', ([[0, 45, 88, '#2f7bff'], [-22, 15, 58, '#ff4a4a'], [30, 15, 44, '#ffd23f'], [6, -15, 72, '#1ec88a'], [-6, -45, 44, '#ff7a1a']] as const).flatMap(([x, y, w, c], i) => [pt(i ? 'bl' + i : 'ana', [[-w / 2, -12], ...Array.from({ length: Math.round(w / 15) }, (_, k) => { const s = w / Math.round(w / 15), X = -w / 2 + s * k + s * .22; return [[X, -12], [X, -18], [X + s * .56, -18], [X + s * .56, -12]] as V[] }).flat(), [w / 2, -12], [w / 2, 12], [-w / 2, 12]], g => { flood(g, c); g.fillStyle = lin(g, 0, -18, 0, 12, 'rgba(255,255,255,.55)', [.3, 'rgba(255,255,255,.1)'], 'rgba(0,0,0,.3)'); g.fillRect(-60, -20, 120, 40); isik(g, -w / 2 + 4, -9, w - 14, 3, .5) }, { ...S, tag: 'blok', at: [x, y], side: 18, thick: 18, cut: c, dizilir: true, kg: .12, z: i * .1, frac: { style: 'split', k: [1, 1], min: 1e9 } })]), { son: 'wreck', hit: [{ do: 'detach', tag: 'blok', n: [1, 2], near: 90, pop: 1 }, { do: 'sound', id: 'tik' }], end: [{ do: 'detach', tag: 'blok', pop: 1.1 }] })

const yoyo = it('yoyo', 'Yo-yo', 'Oyuncaklar', 'plastik', .15, 3, 'İpi açılıp geri sarar, sonunda iki yarımı ayrı yönlere yuvarlanır.', [
  pt('ana', circ(38, 34), g => { top3(g, 40, '#ff9ae0', '#e0309a', '#7a0a50'); g.strokeStyle = '#ffd23f'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 26, 0, 7); g.stroke(); for (let i = 0; i < 5; i++) { const a = (i / 5) * 2 * PI; g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - .24) * 18, Math.sin(a - .24) * 18); g.lineTo(Math.cos(a + .24) * 18, Math.sin(a + .24) * 18); g.fill() } disk(g, '#ffffff', 0, 0, 5) }, { ...S, side: 14, thick: 14, cut: '#a81470', don: 3, dizilir: true }),
  pt('yari', circ(38, 34), g => { top3(g, 40, '#ffe58a', '#f5b51e', '#a86a00'); disk(g, 'rgba(110,60,0,.5)', 0, 0, 10); disk(g, '#dfe6ec', 0, 0, 5) }, { ...S, hidden: true, z: -1, side: 14, thick: 14, cut: '#c8900e', dizilir: true }),
], { cell: 12, son: 'wreck', davranis: 'yoyo', ropes: [{ from: [0, -38], n: 22, seg: 7, w: 2.4, col: '#f3f0ea', dir: [0, 1], gizli: true, serbest: true }], hit: [{ do: 'don', k: 1.6 }], end: [{ do: 'detach', tag: 'yari', pop: 1.3 }, { do: 'rope', i: 0 }, { do: 'sound', id: 'tik' }] })

const ucak = it('ucak', 'Oyuncak uçak', 'Oyuncaklar', 'plastik', .3, 3, 'Fırlatınca süzülür, çarpınca kanatları ve pervanesi ayrılır.', [
  pt('ana', smooth([[-92, -4], [-60, -16], [10, -26], [44, -40], [58, -26], [84, -16], [90, 2], [74, 16], [0, 20], [-70, 8]], 4), g => { gy(g, 60, '#ffffff', '#e4e9ef', '#8b96a6'); kutu(g, '#e0342c', -100, -2, 200, 7); g.fillStyle = lin(g, 30, -40, 56, -20, '#bff0ff', '#3a8ab8'); g.beginPath(); g.moveTo(22, -24); g.lineTo(42, -38); g.lineTo(58, -24); g.fill(); for (let i = 0; i < 4; i++) disk(g, '#3a5a78', -40 + i * 15, -8, 3.6) }, { ...S, side: 10, thick: 7, cut: '#c3cbd3', frac: { style: 'split', k: [1, 1], axis: PI / 2, sub: 1, rough: .4, min: 500 } }),
  pt('kanat', [[-30, 4], [26, 4], [6, 26], [-46, 34]], g => { gy(g, 60, '#ff8a7a', '#e0342c', '#8a100c'); isik(g, -30, 9, 40, 4, .5) }, { z: 1, side: 6, thick: 6, cut: '#b81e18', kg: .06 }), pt('kanat2', [[-20, -14], [16, -18], [0, -34], [-34, -30]], g => gy(g, 60, '#b81e18', '#8a100c'), { tag: 'kanat', z: -1, side: 5, thick: 6, cut: '#b81e18', kg: .05 }),
  pt('kuyruk', [[-92, -2], [-98, -40], [-80, -38], [-62, -12]], g => flood(g, lin(g, -98, -40, -62, 0, '#ff8a7a', '#c8241c')), { tag: 'kanat', z: -1, side: 5, thick: 6, cut: '#b81e18', kg: .04 }),
  pt('pervane', smooth([[-3, 0], [-6, -26], [0, -34], [6, -26], [3, 0], [6, 26], [0, 34], [-6, 26]], 3), g => { gy(g, 68, '#ffd23f', '#e0a020', '#ffd23f'); disk(g, '#59626d', 0, 0, 5) }, { at: [93, -4], z: 2, thick: 4, cut: '#e0a020', don: 22, gez: true, kg: .02 }),
  pt('teker', circ(8, 16), g => { flood(g, '#23272e'); disk(g, '#dfe6ec', 0, 0, 3.4) }, { ...S, at: [30, 27], z: 1, mat: 'lastik', side: 4, thick: 5, kg: .02 }), pt('teker2', circ(6, 14), g => { flood(g, '#23272e'); disk(g, '#dfe6ec', 0, 0, 2.4) }, { ...S, tag: 'teker', at: [-62, 14], mat: 'lastik', side: 3, thick: 4, kg: .01 }),
], { cell: 13, davranis: 'ucak', onerilen: 'sapan', stages: [{ at: .8, acts: [{ do: 'detach', tag: 'pervane', pop: 1.2 }] }, { at: 1.7, acts: [{ do: 'detach', tag: 'kanat', n: [2, 2], near: 500, pop: 1.1 }] }], end: [{ do: 'detach', tag: 'kanat', pop: 1.3 }, { do: 'detach', tag: 'teker', pop: 1.2 }, { do: 'burst', p: 'kirinti', n: 12, col: ['#ffffff', '#e0342c'] }] })

const ziplayan = it('ziplayan', 'Zıplayan top', 'Oyuncaklar', 'lastik', .5, 1, 'Kırılmaz. Her sekişte yassılaşır, hızlandıkça diğer eşyalara hasar verir.', [
  pt('ana', circ(34, 34), g => { top3(g, 36, '#c8ff8a', '#3ecf5a', '#0a6a3a'); for (const [c, o] of [['#ffffff', -10], ['#ff3d9a', 4], ['#ffd23f', 18]] as const) { g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.moveTo(-40, o + 10); g.bezierCurveTo(-14, o - 20, 14, o + 20, 40, o - 8); g.stroke() } disk(g, 'rgba(255,255,255,.8)', -12, -15, 8, 5) }, { ...S }),
], { cell: 10, kirilmaz: true, sek: .93, elSes: 'top', soft: { squash: .4, give: 20 }, hit: [], onerilen: 'sapan' })

const kup = it('kup', 'Zekâ küpü', 'Oyuncaklar', 'plastik', .35, 4, 'Dilimleri döner, sonra küçük küplere saçılır.', Array.from({ length: 9 }, (_, i) => { const x = (i % 3) - 1, y = Math.floor(i / 3) - 1, c = ['#ff4a4a', '#ffd23f', '#2f7bff', '#1ec88a', '#ffffff', '#ff7a1a', '#ffd23f', '#ff4a4a', '#1ec88a'][i]; return pt(i ? 'k' + i : 'ana', rr(35, 35, 4), g => { flood(g, '#15171b'); kutu(g, c, -14.5, -14.5, 29, 29, 5); g.fillStyle = lin(g, -14, -14, 14, 14, 'rgba(255,255,255,.4)', 'rgba(0,0,0,.16)'); box(g, -14.5, -14.5, 29, 29, 5); g.fill() }, { ...S, tag: y === -1 ? 'ust' : y === 0 ? 'orta' : 'alt', at: [x * 35.5, y * 35.5], side: 30, thick: 26, cut: '#2f7bff', dizilir: true, kg: .04, z: -y + x * .1, frac: { style: 'split', k: [1, 1], min: 1e9 } }) }), { son: 'wreck', hit: [{ do: 'sound', id: 'tarak', vol: .6 }], stages: [{ at: .9, acts: [{ do: 'detach', tag: 'ust', n: [1, 1], pop: 1.1 }] }, { at: 1.8, acts: [{ do: 'detach', tag: 'ust', pop: 1.3 }] }, { at: 2.8, acts: [{ do: 'detach', tag: 'orta', n: [2, 2], pop: 1.2 }] }], end: [{ do: 'detach', tag: 'orta', pop: 1.5 }, { do: 'detach', tag: 'alt', pop: 1.5 }, { do: 'detach', tag: 'ust', pop: 1.5 }] })

const tpP = smooth(torna([[7, -46], [8, -34], [40, -26], [56, -10], [44, 10], [10, 34]]), 4)
const topac = it('topac', 'Oyuncak topaç', 'Oyuncaklar', 'ahsap', .25, 3, 'Döner, darbe alınca yalpalar, kırılınca ucu dönmeye devam eder.', [
  pt('ana', tpP, g => { gx(g, 112, '#ffd0a0', '#e0803a', '#8a3a10'); kutu(g, '#7a3010', -60, -24, 120, 5) }, { ...S, side: 4, thick: 8, cut: '#efc18a', frac: { style: 'grain', k: [2, 2], sub: 1, rough: .7, step: 5, min: 300 } }),
  ...[0, 1, 2].map(i => pt('sr' + i, tpP, g => { gx(g, 112, '#ffd0a0', '#e0803a', '#8a3a10'); for (let k = 0; k < 5; k++) { const x = -60 + ((k * 28 + i * 9.4) % 140); g.fillStyle = k % 2 ? '#2f7bff' : '#ffd23f'; g.beginPath(); g.moveTo(x * .3, -30); g.lineTo(x * .3 + 8, -30); g.lineTo(x + 12, -8); g.lineTo(x * .2 + 3, 34); g.lineTo(x * .2, 34); g.lineTo(x, -8); g.fill() } g.fillStyle = lin(g, -56, 0, 56, 0, 'rgba(255,255,255,.4)', 'rgba(255,255,255,0)', 'rgba(60,16,0,.45)'); g.fillRect(-60, -50, 120, 100) }, { tag: 'serit', z: 1, kare: [i, 3, 14], carry: 0 })),
  pt('uc', [[-10, 33], [10, 33], [4, 48], [0, 53], [-4, 48]], g => gx(g, 20, '#ffffff', '#8b96a2', '#3a424c'), { ...S, z: 2, mat: 'metal', side: 2, thick: 5, cut: '#8b96a2', gez: true, kg: .05, don: 3 }),
], { davranis: 'topac', hit: [{ do: 'burst', p: 'kiymik', n: 5, size: .6 }], end: [{ do: 'hide', tag: 'serit' }, { do: 'detach', tag: 'uc', pop: 1.1 }, { do: 'burst', p: 'kiymik', n: 16 }] })

/* ---------- F. Kâğıt ve ambalaj ---------- */
const balonlar = Array.from({ length: 48 }, (_, i) => { const r = Math.floor(i / 8), c = i % 8; return [-79 + c * 22 + (r % 2) * 9, -52 + r * 20.6] as V })
const patpat = it('patpat', 'Patpat naylon', 'Kâğıt ve ambalaj', 'plastik', .1, 8, 'Her baloncuk ayrı patlar. Parmak kaydırınca sırayla, burunca topluca.', [
  pt('ana', rr(196, 134, 4), g => { flood(g, 'rgba(180,220,245,.34)'); for (const [x, y] of balonlar) { g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 8.6, 0, 7); g.stroke(); line(g, 'rgba(255,255,255,.55)', 1.1, x - 4, y - 2, x + 3, y + 1, x + 1, y + 5) } rim(g, rr(196, 134, 4), 'rgba(255,255,255,.7)', 'rgba(70,120,160,.4)', 2) }, { ...S, thick: 3, cut: '#d8f0ff', frac: { style: 'split', k: [1, 1], rough: .4, min: 2500 } }),
  ...balonlar.map(([x, y], i) => pt('b' + i, circ(9.6, 14), g => { flood(g, rad(g, -3, -4, .5, 13, 'rgba(255,255,255,.98)', [.25, 'rgba(225,244,255,.75)'], [.8, 'rgba(140,196,232,.62)'], 'rgba(255,255,255,.85)')) }, { tag: 'bal', at: [x, y], z: 1, side: 3, cut: '#cfeaff', carry: 1 })),
], { cell: 16, catlak: 0, soft: { k: 400, c: 12, give: 18, plastic: .1, squash: .3 }, gez: true, elSes: undefined, dokun: [{ do: 'hide', tag: 'bal@13' }], hit: [{ do: 'hide', tag: 'bal@34' }], end: [{ do: 'hide', tag: 'bal' }], hava: true, onerilen: 'el', son: 'wreck' })

const poset = it('poset', 'Kâğıt poşet', 'Kâğıt ve ambalaj', 'kagit', .08, 3, 'Elinle basılı tutunca şişer, vurunca patlar. Ya da buruşup top olur.', [
  pt('ana', [[-54, -72], ...Array.from({ length: 11 }, (_, i) => [-54 + (i + .5) * 9.8, -72 + (i % 2 ? 0 : 5)] as V), [54, -72], [58, 72], [-58, 72]], g => { gx(g, 116, '#e4b888', '#cf9a62', '#9a6a38'); g.fillStyle = 'rgba(255,236,206,.28)'; g.beginPath(); g.moveTo(-58, 72); g.lineTo(-30, 40); g.lineTo(-28, -72); g.lineTo(-54, -72); g.fill(); line(g, 'rgba(90,52,18,.35)', 1.6, -30, 40, 30, 40); line(g, 'rgba(90,52,18,.35)', 1.6, 30, 40, 28, -72); disk(g, '#c8442c', 0, -8, 21); g.fillStyle = '#fff4e2'; g.beginPath(); g.moveTo(0, 4); g.bezierCurveTo(-20, -10, -9, -24, 0, -13); g.bezierCurveTo(9, -24, 20, -10, 0, 4); g.fill() }, { ...S, side: 34, thick: 2, cut: '#d8a66e', frac: { style: 'star', k: [4, 5], rough: .8, step: 6, min: 700 } }),
], { cell: 13, davranis: 'sisir', hava: true, son: 'wreck', hit: [{ do: 'burus', amt: .5 }, { do: 'sound', id: 'kagit' }], end: [{ do: 'burus', amt: .9 }, { do: 'sound', id: 'patla', vol: .8 }, { do: 'burst', p: 'kagit', n: 14, col: ['#cf9a62', '#e4b888'] }] })

const zarf = it('zarf', 'Zarf', 'Kâğıt ve ambalaj', 'kagit', .04, 3, 'Üstten yırtılınca içinden mektup çıkar, mührü ikiye ayrılır.', [
  pt('ana', rr(176, 112, 2), g => { flood(g, lin(g, -88, -56, 88, 56, '#fffaf0', '#f0e4cc', '#d8c6a4')); line(g, 'rgba(120,96,56,.4)', 1.6, -88, 56, -14, 0); line(g, 'rgba(120,96,56,.4)', 1.6, 88, 56, 14, 0) }, { ...S, side: 4, thick: 1.5, cut: '#ffffff', frac: { style: 'split', axis: 0, k: [2, 2], rough: .8, step: 6, min: 1200 } }),
  pt('kapak', [[-88, -56], [88, -56], [0, 14]], g => { flood(g, lin(g, 0, -56, 0, 14, '#f6ecd8', '#e4d2ae')); line(g, 'rgba(120,96,56,.5)', 2, -88, -55, 0, 14, 88, -55) }, { z: 1, thick: 1.5, hafif: true, cut: '#ffffff', kg: .01 }),
  pt('muhur', circ(17, 26, 16), g => { top3(g, 18, '#ff8a7a', '#c8241c', '#6a0a08'); g.strokeStyle = 'rgba(80,6,4,.6)'; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.stroke(); yaz(g, 'S', 0, .6, 13, '#7a0e0a') }, { at: [0, 8], z: 2, side: 3, mat: 'sabun', thick: 5, cut: '#a8180f', kg: .02, frac: { style: 'split', axis: PI / 2, k: [1, 1], rough: .5, step: 4, min: 60 } }),
  pt('mektup', rr(150, 96, 1), g => { gy(g, 96, '#ffffff', '#f6f3ec'); for (let i = 0; i < 6; i++) line(g, '#5a6a9a', 1.8, -60, -32 + i * 12, i === 5 ? -10 : 56 - (i % 3) * 14, -32 + i * 12); g.strokeStyle = '#c8241c'; g.lineWidth = 2; g.beginPath(); g.moveTo(26, 30); g.bezierCurveTo(36, 18, 44, 40, 58, 26); g.stroke() }, { hidden: true, z: -1, thick: 1, hafif: true, kg: .01 }),
], { cell: 15, yirt: 'vur', hit: [{ do: 'sound', id: 'yirt', vol: .6 }], stages: [{ at: .8, acts: [{ do: 'shatter', tag: 'muhur' }] }, { at: 1.7, acts: [{ do: 'detach', tag: 'kapak', pop: 1.2 }, { do: 'detach', tag: 'mektup', pop: 1.9 }] }], end: [{ do: 'burst', p: 'kagit', n: 12, col: ['#fffaf0'] }] })

const gazete = it('gazete', 'Gazete', 'Kâğıt ve ambalaj', 'kagit', .2, 3, 'Uzun şeritler halinde yırtılır, kenarı lifli kalır, sayfaları süzülür.', [
  pt('ana', rr(150, 186, 1), g => { flood(g, lin(g, -75, -93, 75, 93, '#f4f1e8', '#e2ddd0', '#c4beae')); yaz(g, 'GÜNÜN SESİ', 0, -78, 17, '#23272e'); line(g, '#23272e', 1.6, -68, -66, 68, -66); kutu(g, '#23272e', -66, -58, 76, 9); kutu(g, '#23272e', -66, -46, 60, 9); kutu(g, '#8b909a', 18, -58, 48, 44); g.fillStyle = '#5a606a'; g.beginPath(); g.moveTo(18, -14); g.lineTo(36, -36); g.lineTo(48, -24); g.lineTo(58, -34); g.lineTo(66, -14); g.fill(); for (let c = 0; c < 3; c++) for (let i = 0; i < 14 + (c < 2 ? 4 : 0); i++) line(g, 'rgba(50,54,62,.6)', 1.5, -66 + c * 46, (c < 2 ? -28 : -4) + i * 6.4, -28 + c * 46 - ((i * 7) % 4 ? 0 : 12), (c < 2 ? -28 : -4) + i * 6.4); line(g, 'rgba(90,84,70,.4)', 1.4, -75, 0, 75, 0) }, { ...S, side: 5, thick: 1.5, hafif: true, cut: '#ffffff', frac: { style: 'grain', axis: PI / 2, k: [3, 4], rough: .9, step: 5, min: 900 } }),
  ...kagitlar(4, 146, 180, 0, 0, 'sayfa', (g, i) => { for (let c = 0; c < 4; c++) for (let k = 0; k < 24; k++) line(g, 'rgba(50,54,62,.55)', 1.4, -68 + c * 34, -80 + k * 6.8, -42 + c * 34 - ((k + i) % 5 ? 0 : 10), -80 + k * 6.8) }),
], { cell: 17, onerilen: 'yirtma', hit: [{ do: 'burst', p: 'kagit', n: 3, col: ['#e2ddd0'] }, { do: 'sound', id: 'kagit' }], stages: [{ at: 1.2, acts: [{ do: 'detach', tag: 'sayfa', n: [1, 2], pop: 1.4 }] }], end: [{ do: 'detach', tag: 'sayfa', pop: 1.7 }, { do: 'sound', id: 'yirt' }, { do: 'burst', p: 'kagit', n: 14, col: ['#e2ddd0', '#ffffff'] }] })

const hediye = it('hediye', 'Hediye paketi', 'Kâğıt ve ambalaj', 'karton', .5, 3, 'Kurdelesi çözülür, kâğıdı yırtılır, kutudan konfeti ve bir eşya çıkar.', [
  pt('ana', rr(124, 108, 2), g => { flood(g, lin(g, -62, -54, 62, 54, '#a67bff', '#7a4be0', '#46209a')); for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) disk(g, 'rgba(255,255,255,.55)', -54 + i * 22 + (j % 2) * 11, -44 + j * 22, 3.4) }, { ...S, side: 64, thick: 4, cut: '#8a5cf0', frac: { style: 'star', k: [4, 5], rough: .8, step: 6, min: 900 } }),
  pt('kurdele', rr(22, 108, 0), g => gx(g, 22, '#ffe58a', '#f5b51e', '#c88600'), { z: 1, side: 64, topOnly: true, thick: 2, mat: 'kumas', cut: '#ffd23f', hafif: true, kg: .02 }), pt('kurdele2', rr(124, 20, 0), g => gy(g, 20, '#ffe58a', '#f5b51e', '#c88600'), { tag: 'kurdele', z: 1.1, thick: 2, mat: 'kumas', cut: '#ffd23f', hafif: true, kg: .02 }),
  pt('fiyonk', smooth([[-4, 6], [-34, 12], [-44, -10], [-28, -24], [-4, -6], [4, -6], [28, -24], [44, -10], [34, 12], [4, 6]], 4), g => { flood(g, rad(g, 0, -6, 2, 48, '#c88600', '#ffd23f', '#fff0b0')); disk(g, '#f5b51e', 0, 0, 8); line(g, 'rgba(150,90,0,.5)', 2, -8, -2, -30, -10); line(g, 'rgba(150,90,0,.5)', 2, 8, -2, 30, -10) }, { tag: 'kurdele', at: [13, -76], z: 2, side: 4, mat: 'kumas', thick: 4, cut: '#ffd23f', kg: .03 }),
], { cell: 13, hit: [{ do: 'dent', dep: 6, sig: 20, push: .7 }, { do: 'burst', p: 'kagit', n: 5, col: ['#a67bff', '#ffd23f'] }], stages: [{ at: .9, acts: [{ do: 'detach', tag: 'kurdele', pop: 1.3 }] }, { at: 1.8, acts: [{ do: 'sound', id: 'yirt' }, { do: 'burst', p: 'kagit', n: 16, col: ['#a67bff', '#7a4be0'] }] }], end: [{ do: 'burst', p: 'kagit', n: 80, up: 1.9, speed: 1.4, col: ['#ff4a4a', '#ffd23f', '#1ec8c0', '#2f7bff', '#ff7a1a', '#ffffff'] }, { do: 'esya', list: ['ordek', 'ziplayan', 'topac', 'araba', 'kup', 'robot', 'ucak', 'cupcake'] }, { do: 'sound', id: 'zurna' }] })

const yumurtak = it('yumurtak', 'Yumurta kartonu', 'Kâğıt ve ambalaj', 'karton', .15, 5, 'Her gözü ayrı çöker, ezildikçe mat bir çıtırtı verir.', [
  pt('ana', [[-104, 6], [104, 6], [96, 34], [-96, 34]], g => { gy(g, 60, '#b8b4aa', '#8f8b82', '#64615a'); specks(g, 90, -104, 6, 208, 30, .4, 1.2, 'rgba(50,46,40,.35)', 6) }, { ...S, side: 26, thick: 5, cut: '#a8a49a', frac: { style: 'split', axis: PI / 2, k: [2, 2], sub: 1, rough: .6, min: 500 } }),
  ...Array.from({ length: 6 }, (_, i) => pt('g' + i, smooth([[-17, 12], [-13, -14], [-6, -21], [6, -21], [13, -14], [17, 12]], 3), g => { gx(g, 34, '#d8d4ca', '#aaa69c', '#6f6c64'); specks(g, 26, -17, -20, 34, 34, .4, 1.1, 'rgba(50,46,40,.35)', 11 + i) }, { tag: 'goz', at: [-85 + i * 34, -2], z: 1, side: 10, cut: '#a8a49a', carry: 1 })),
  ...Array.from({ length: 6 }, (_, i) => pt('e' + i, smooth([[-19, 12], [-17, 4], [-6, 1], [3, 6], [12, 0], [19, 12]], 3), g => { gx(g, 38, '#c8c4ba', '#8f8b82', '#5a5750'); line(g, 'rgba(40,36,30,.6)', 1.6, -12, 6, -2, 9, 8, 4) }, { tag: 'ezik', at: [-85 + i * 34, -2], z: 1, side: 8, cut: '#a8a49a', carry: 1, hidden: true })),
], { cell: 13, vurSes: 'kagit', hit: [{ do: 'swap', from: 'goz@30', to: 'ezik@30' }, { do: 'burst', p: 'lif', n: 4, col: ['#aaa69c'] }], end: [{ do: 'swap', from: 'goz', to: 'ezik' }, { do: 'burst', p: 'lif', n: 14, col: ['#aaa69c', '#d8d4ca'] }] })

const kopukamb = it('kopukamb', 'Köpük ambalaj', 'Kâğıt ve ambalaj', 'kopuk', .12, 4, 'Gıcırdar, köşeden ufalanır, taneleri diğer eşyalara yapışır.', [
  pt('ana', [[-86, -50], [86, -50], [86, 50], [44, 50], [44, 8], [-44, 8], [-44, 50], [-86, 50]], g => { flood(g, lin(g, -86, -50, 86, 50, '#ffffff', '#f0f3f6', '#d3d9e0')); const f = rnd(5); for (let i = 0; i < 260; i++) { g.strokeStyle = 'rgba(150,164,182,.4)'; g.lineWidth = .9; g.beginPath(); g.arc(-86 + f() * 172, -50 + f() * 100, 2.4 + f() * 1.8, 0, 7); g.stroke() } }, { ...S, side: 40, thick: 22, cut: '#e6ebf0' }),
], { cell: 13, vurSes: 'gicir', hit: [{ do: 'chip', n: 2, r: 26 }, { do: 'burst', p: 'boncuk', n: 22 }, { do: 'yapis', col: '#ffffff' }, { do: 'dent', dep: 5, sig: 14 }], end: [{ do: 'burst', p: 'boncuk', n: 90, speed: 1.3 }, { do: 'yapis', col: '#ffffff' }] })

const bardakk = it('bardakk', 'Karton bardak', 'Kâğıt ve ambalaj', 'karton', .06, 3, 'Yandan ezilir, ağzı yamulur, kapağı atar.', [
  pt('ana', [[-38, -54], [38, -54], [28, 60], [-28, 60]], g => { gx(g, 76, '#ffffff', '#f3eee4', '#b9b0a0'); g.fillStyle = '#b8794a'; g.beginPath(); g.moveTo(-36, -24); g.lineTo(36, -24); g.lineTo(31, 26); g.lineTo(-31, 26); g.fill(); for (let i = -8; i < 9; i++) line(g, 'rgba(80,42,14,.35)', 1.4, i * 4.4, -24, i * 3.8, 26); disk(g, '#fff6ea', 0, 1, 13); disk(g, '#7a4420', 0, 1, 6, 9); line(g, '#fff6ea', 1.6, 0, -7, -2, 1, 1, 9) }, { ...S, side: 6, thick: 2, cut: '#fffaf0', frac: { style: 'split', k: [2, 2], rough: .6, min: 500 } }),
  pt('kapak', smooth([[-42, 8], [-40, -2], [-32, -10], [32, -10], [40, -2], [42, 8]], 3), g => { gy(g, 20, '#5a4a40', '#33261e', '#17100b'); isik(g, -28, -7, 40, 3, .5); disk(g, '#0b0705', 20, -5, 5, 1.8) }, { ...S, at: [0, -61], z: 1, mat: 'plastik', side: 6, thick: 5, cut: '#4a382c', para: true }),
], { cell: 11, son: 'wreck', onerilen: 'sikistirici', hit: [{ do: 'dent', dep: 9, sig: 15, push: 1.1 }], stages: [{ at: .8, acts: [{ do: 'detach', tag: 'kapak', pop: 1.8 }, { do: 'burst', p: 'damla', n: 12, col: ['#6b3d1e'], at: [0, -56], up: 1.5 }] }], end: [{ do: 'accordion', amt: .45 }, { do: 'burst', p: 'damla', n: 20, col: ['#6b3d1e', '#4a2814'] }, { do: 'stain', col: '#5a3218', size: 70 }] })

const boru = it('boru', 'Karton boru', 'Kâğıt ve ambalaj', 'karton', .1, 3, 'Ortasından bükülür, sarmalı boyunca açılıp uzun bir şeride dönüşür.', [
  pt('ana', rr(196, 42, [3, 10, 10, 3]), g => { gy(g, 42, '#f0d2a4', '#d4a56c', '#8f622e'); for (let i = -6; i < 7; i++) line(g, 'rgba(96,58,20,.5)', 1.8, i * 24 - 14, -21, i * 24 + 14, 21); disk(g, '#6b4418', 92, 0, 6, 18); disk(g, '#3a2208', 92, 0, 4, 15) }, { ...S, side: 4, thick: 3, cut: '#e4c08c', frac: { style: 'split', axis: PI / 2, k: [1, 1], rough: .7, step: 5, min: 700 } }),
], { cell: 13, son: 'wreck', hit: [{ do: 'dent', dep: 8, sig: 16, push: 1.6 }], ropes: [{ from: [0, 0], n: 26, seg: 10, w: 24, col: '#d4a56c', col2: '#c0915a', dir: [.8, -.6], tur: 'serit', gizli: true, serbest: true }], end: [{ do: 'rope', i: 0 }, { do: 'dent', dep: 10, sig: 30, push: 2.4 }, { do: 'sound', id: 'yirt' }, { do: 'burst', p: 'lif', n: 12 }] })

/* ---------- G. Banyo ve temizlik ---------- */
const sabun = it('sabun', 'Kalıp sabun', 'Banyo ve temizlik', 'sabun', .25, 3, 'Elden kayar gibi fırlar, ezilince mumsu çatlar, köpük bırakır.', [
  pt('ana', rr(124, 72, 26), g => { flood(g, rad(g, -34, -24, 4, 120, '#ffffff', '#c8f0dc', '#7ac8a4')); g.strokeStyle = 'rgba(60,140,104,.55)'; g.lineWidth = 3; box(g, -42, -20, 84, 40, 16); g.stroke(); yaz(g, 'SABUN', 0, 1, 17, 'rgba(50,128,94,.8)'); isik(g, -40, -30, 60, 5, .85) }, { ...S, side: 18, thick: 16, cut: '#d8f6e6', kaygan: false }),
], { cell: 13, davranis: 'kaygan', elSes: 'kay', hit: [{ do: 'burst', p: 'kopuk', n: 12 }, { do: 'dent', dep: 4, sig: 14 }], end: [{ do: 'burst', p: 'kopuk', n: 46, up: 1.2 }, { do: 'sound', id: 'kopur' }, { do: 'stain', col: '#d8f0ea', size: 90 }] })

const bulasik = it('bulasik', 'Bulaşık süngeri', 'Banyo ve temizlik', 'sunger', .1, 6, 'Sıkınca su ve köpük çıkar, yavaşça kabarır.', [
  pt('ana', rr(150, 44, 7, -75, -14), g => { flood(g, lin(g, 0, -14, 0, 30, '#8ae0ff', '#3ab4f0', '#1470b0')); const f = rnd(6); for (let i = 0; i < 110; i++) disk(g, 'rgba(8,60,110,.35)', -75 + f() * 150, -14 + f() * 44, .8 + f() * 2.6) }, { ...S, side: 30, thick: 26, cut: '#6ad0f8' }),
  pt('yesil', rr(150, 17, [5, 5, 1, 1], -75, -30), g => { gy(g, 60, '#2f9a52', '#1a6a36'); const f = rnd(9); for (let i = 0; i < 130; i++) { const x = -75 + f() * 150, y = -30 + f() * 17; line(g, f() > .5 ? 'rgba(150,240,170,.4)' : 'rgba(0,40,14,.4)', .9, x, y, x + f() * 6 - 3, y + f() * 5) } }, { ...S, z: 1, side: 30, thick: 10, cut: '#2f8a4c', carry: 1 }),
], { cell: 11, onerilen: 'sikistirici', vurSes: 'su', hit: [{ do: 'burst', p: 'damla', n: 14, col: ['#bfe8f6', '#8fd4ee'], up: .8 }, { do: 'burst', p: 'kopuk', n: 9 }, { do: 'stain', col: '#7ab8cc', size: 34 }], end: [{ do: 'sound', id: 'yirt' }, { do: 'burst', p: 'kopuk', n: 24 }, { do: 'burst', p: 'kirinti', n: 14, col: ['#3ab4f0'] }] })

const sampuan = it('sampuan', 'Şampuan şişesi', 'Banyo ve temizlik', 'plastik', .4, 4, 'Ezince ağzından uzun bir şerit fışkırır, şişe göçük kalır.', [
  pt('ana', smooth(torna([[24, -52], [36, -36], [34, 6], [38, 60], [30, 70]]), 4), g => { gx(g, 76, '#ffd0ea', '#f27abc', '#a02a6e'); kutu(g, '#ffffff', -26, -14, 52, 54, 10); g.fillStyle = '#f27abc'; g.beginPath(); g.moveTo(0, -4); g.bezierCurveTo(16, 12, 12, 28, 0, 28); g.bezierCurveTo(-12, 28, -16, 12, 0, -4); g.fill(); disk(g, '#ffffff', -4, 16, 3, 5); isik(g, -31, -26, 5, 82, .6) }, { ...S, side: 9, thick: 5, cut: '#ffc0e0' }),
  pt('kapak', torna([[9, -78], [18, -74], [20, -52]]), g => { flood(g, lin(g, -20, 0, 20, 0, '#ffffff', '#e0d4dc', '#8f7a88')); line(g, 'rgba(90,60,80,.4)', 1.4, -20, -63, 20, -63) }, { ...S, z: 1, side: 6, thick: 6, cut: '#d8c8d2' }),
], { cell: 12, son: 'wreck', onerilen: 'pres', soft: { plastic: .5, give: 17 }, ropes: [{ from: [0, -76], n: 24, seg: 9, w: 13, col: '#ffe0f2', col2: '#ffb8de', dir: [.5, -1.6], tur: 'serit', gizli: true, serbest: true }], hit: [{ do: 'akit', p: 'damla', n: 16, t: .4, at: [0, -78], yon: [.2, -1], hiz: 380, col: ['#ffd0ea', '#ff9ad4'] }, { do: 'dent', dep: 9, sig: 18, push: .9 }, { do: 'sound', id: 'kay', vol: .7 }], stages: [{ at: 1.7, acts: [{ do: 'detach', tag: 'kapak', pop: 2 }, { do: 'rope', i: 0 }, { do: 'sound', id: 'patla', vol: .7 }] }], end: [{ do: 'stain', col: '#ffb0dc', size: 110 }, { do: 'burst', p: 'damla', n: 36, col: ['#ffd0ea', '#ff9ad4'] }, { do: 'dent', dep: 18, sig: 34, push: 1.6 }] })

const deterjan = it('deterjan', 'Deterjan şişesi', 'Banyo ve temizlik', 'plastik', .9, 4, 'Kapağı roket gibi fırlar, sıvısı köpürüp baloncuk çıkarır.', [
  pt('ana', smooth([[-46, 74], [-52, 0], [-40, -34], [-14, -48], [14, -48], [44, -36], [60, -10], [56, 26], [50, 74]], 4), g => { flood(g, lin(g, -50, -40, 56, 70, '#8ad8ff', '#2f8dff', '#0b3a96')); g.fillStyle = '#1b2a44'; box(g, 26, -22, 18, 44, 9); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * PI, r = i % 2 ? 26 : 33; g.lineTo(-10 + Math.cos(a) * r, 32 + Math.sin(a) * r) } g.fill(); yaz(g, 'PAK', -10, 33, 20, '#c8241c'); isik(g, -42, -12, 6, 60, .55) }, { ...S, side: 14, thick: 5, cut: '#8ac0ff' }),
  pt('kapak', rr(42, 28, 4), g => { gx(g, 42, '#ff9a8a', '#e0342c', '#8a100c'); for (let i = -5; i < 6; i++) line(g, 'rgba(90,6,4,.45)', 1.6, i * 4, -10, i * 4, 14) }, { ...S, at: [0, -61], z: 1, side: 8, thick: 7, cut: '#b81e18' }),
], { cell: 13, son: 'wreck', soft: { plastic: .4 }, hit: [{ do: 'dent', dep: 9, sig: 20, push: .8 }, { do: 'burst', p: 'kopuk', n: 5 }], stages: [{ at: .9, acts: [{ do: 'detach', tag: 'kapak', pop: 3.6 }, { do: 'sound', id: 'patla' }, { do: 'akit', p: 'kopuk', n: 60, t: 2.6, at: [0, -52], yon: [0, -1], hiz: 210, col: ['#ffffff', '#d8f0ff'], size: 1.1 }, { do: 'sound', id: 'kopur' }] }, { at: 2.7, acts: [{ do: 'akit', p: 'kopuk', n: 70, t: 2, at: [0, -52], yon: [0, -1], hiz: 260, col: ['#ffffff'], size: 1.3 }, { do: 'sound', id: 'kopur' }] }], end: [{ do: 'burst', p: 'kopuk', n: 60, up: 1.3, size: 1.2 }, { do: 'burst', p: 'damla', n: 26, col: ['#5aa8ff', '#a8d4ff'] }, { do: 'stain', col: '#6ab0f0', size: 110 }, { do: 'sound', id: 'su' }] })

const fircaKil = (id: string, x: number, c: string): PartDef => pt(id, rr(11, 21, [2, 2, 0, 0]), g => { flood(g, c); for (let i = -2; i < 3; i++) line(g, 'rgba(0,30,60,.25)', 1.2, i * 2.4, -10, i * 2.4, 12) }, { tag: 'kil', at: [x, -14], z: -1, mat: 'lastik', side: 4, thick: 4, cut: c, kg: .005 })
const disfircasi = it('disfircasi', 'Diş fırçası', 'Banyo ve temizlik', 'plastik', .04, 2, 'Sapı beyazlayıp kırılır, kılları demet demet dökülür.', [
  pt('ana', smooth([[-102, 0], [-94, -8], [-40, -9], [10, -5], [44, -6], [98, -6], [103, 0], [98, 5], [44, 5], [10, 5], [-40, 9], [-94, 8]], 3), g => { gy(g, 18, '#a0f0e4', '#1ec8b4', '#0a7a70'); kutu(g, '#ffffff', -88, -4, 46, 8, 4); isik(g, -96, -6.5, 80, 2.4, .7) }, { ...S, side: 4, thick: 5, cut: '#c8fff4', yatma: true, frac: { style: 'split', axis: PI / 2, k: [1, 1], rough: .4, step: 4, min: 200 } }),
  ...Array.from({ length: 5 }, (_, i) => fircaKil('kl' + i, 50 + i * 11, i % 2 ? '#ffffff' : '#7ab8ff')),
], { cell: 13, hit: [{ do: 'white', r: 13 }, { do: 'detach', tag: 'kil', n: [1, 2], pop: 1.2 }], end: [{ do: 'detach', tag: 'kil', pop: 1.4 }, { do: 'burst', p: 'tel', n: 14, col: ['#ffffff', '#7ab8ff'], size: .6 }] })

const tarak = it('tarak', 'Tarak', 'Banyo ve temizlik', 'plastik', .06, 3, 'Üstünde gezince dişleri tınlar, vurunca tek tek kopar.', [
  pt('ana', smooth([[-96, 4], [-92, -16], [-40, -24], [40, -24], [92, -16], [96, 4]], 4), g => { flood(g, lin(g, 0, -24, 0, 4, '#c88a4a', '#8a4a18', '#4a2208')); const f = rnd(8); for (let i = 0; i < 30; i++) disk(g, f() > .5 ? 'rgba(255,190,100,.5)' : 'rgba(40,14,0,.4)', -92 + f() * 184, -20 + f() * 22, 2 + f() * 6, 1.6 + f() * 3); isik(g, -70, -19, 120, 3, .6) }, { ...S, side: 5, thick: 5, cut: '#a8621e', frac: { style: 'split', axis: PI / 2, k: [1, 1], sub: 1, rough: .4, min: 300 } }),
  ...Array.from({ length: 21 }, (_, i) => pt('d' + i, [[-3, -20], [3, -20], [2.4, 14], [0, 20], [-2.4, 14]], g => gy(g, 40, '#a8621e', '#5a2a0a'), { tag: 'dis', at: [-86 + i * 8.6, 21], z: -1, side: 3, thick: 3, cut: '#a8621e', carry: .7, kg: .002 })),
  pt('taban', rr(180, 38, 0), () => {}, { ...S, at: [0, 20], z: -3, carry: 0, thick: 0 }),
], { cell: 16, elSes: 'tarak', gez: true, dokun: [{ do: 'sound', id: 'cark', vol: .5 }], hit: [{ do: 'detach', tag: 'dis', n: [3, 5], near: 34, pop: 1.1 }, { do: 'sound', id: 'tarak' }], end: [{ do: 'hide', tag: 'taban' }, { do: 'detach', tag: 'dis', n: [8, 10], pop: 1.5 }] })

const sprey = it('sprey', 'Sprey şişesi', 'Banyo ve temizlik', 'plastik', .35, 3, 'Tetiği her basışta su sisi verir, kırılınca borusu ve yayı çıkar.', [
  pt('ana', smooth(torna([[15, -30], [40, -8], [42, 60], [34, 70]]), 4), g => { flood(g, lin(g, -42, 0, 42, 0, 'rgba(210,255,170,.9)', 'rgba(120,214,80,.82)', 'rgba(50,130,30,.9)')); kutu(g, 'rgba(230,255,255,.35)', -42, 14, 84, 60); line(g, 'rgba(255,255,255,.7)', 3, 2, -30, 2, 62); kutu(g, '#ffffff', -24, 20, 48, 30, 5); yaz(g, 'TEMİZ', 0, 35, 12, '#2f8a1c'); isik(g, -35, 0, 5, 56, .7) }, { ...S, side: 9, thick: 5, cut: '#c8f0a8', frac: { style: 'star', k: [3, 4], sub: 1, rough: .35, min: 500 } }),
  pt('baslik', [[-15, -28], [-14, -50], [-46, -56], [-46, -74], [22, -74], [34, -58], [16, -50], [15, -28]], g => { flood(g, lin(g, 0, -74, 0, -28, '#ffffff', '#ff7a1a', '#a84300')); kutu(g, '#23272e', -50, -70, 8, 10) }, { ...S, z: 1, side: 9, thick: 7, cut: '#c24e00' }), pt('tetik', [[-12, -50], [-30, -50], [-36, -28], [-28, -26], [-20, -40], [-10, -40]], g => flood(g, '#30363e'), { z: 1.1, side: 6, thick: 5, cut: '#23272e', kg: .01 }),
  pt('boru', rr(6, 94, 3), g => gx(g, 6, '#ffffff', '#b9c4ce'), { hidden: true, z: -1, thick: 4, cut: '#dfe6ec', yatma: true, kg: .01 }),
], { cell: 13, dokun: [{ do: 'akit', p: 'damla', n: 40, t: .22, at: [-52, -65], yon: [-1, -.12], hiz: 560, col: ['#d8f4ff', '#ffffff'], size: .45 }, { do: 'sound', id: 'sprey' }], ropes: [{ from: [0, -36], n: 9, seg: 6, w: 5, col: '#dfe6ec', dir: [.5, -1], tur: 'yay', gizli: true, serbest: true }], hit: [{ do: 'akit', p: 'damla', n: 40, t: .22, at: [-52, -65], yon: [-1, -.12], hiz: 560, col: ['#d8f4ff', '#ffffff'], size: .45 }, { do: 'sound', id: 'sprey' }], stages: [{ at: 1.7, acts: [{ do: 'detach', tag: 'baslik', pop: 1.6 }, { do: 'detach', tag: 'tetik', pop: 1.4 }] }], end: [{ do: 'detach', tag: 'boru', pop: 1.2 }, { do: 'rope', i: 0 }, { do: 'sound', id: 'yay' }, { do: 'burst', p: 'damla', n: 36, col: ['#bfe8f6', '#d8f4ff'] }, { do: 'stain', col: '#8ac8dc', size: 100 }] })

const kova = it('kova', 'Plastik kova', 'Banyo ve temizlik', 'plastik', 1.4, 4, 'Göçer, tok ses çıkarır, sapı kopar, suyu dalga halinde dökülür.', [
  pt('ana', [[-66, -46], [66, -46], [50, 62], [-50, 62]], g => { gx(g, 132, '#ffe58a', '#f5b51e', '#a86a00'); kutu(g, '#ffd86a', -70, -46, 140, 13); kutu(g, 'rgba(120,70,0,.3)', -70, -33, 140, 4); isik(g, -46, -24, 8, 74, .5); for (let i = 0; i < 3; i++) line(g, 'rgba(120,70,0,.35)', 1.8, -56 + i * 3, i * 20, 56 - i * 3, i * 20) }, { ...S, side: 10, thick: 6, cut: '#ffd86a', frac: { style: 'star', k: [4, 4], rough: .35, min: 900 } }),
  pt('su', yay(0, -46, 64, 9, PI, 2 * PI, 14), g => gy(g, 110, '#d8f6ff', '#5ab8e0'), { z: -1, side: 0, carry: 0 }), pt('sap', kemer(0, -44, 64, 62, 5, PI * 1.02, PI * 1.98, 18), g => flood(g, lin(g, -60, 0, 60, 0, '#ffffff', '#8b96a2')), { z: 1, mat: 'metal', side: 3, thick: 4, cut: '#8b96a2', kg: .1 }),
], { cell: 13, vurSes: 'karpuz', hit: [{ do: 'burst', p: 'damla', n: 12, col: ['#bfe8f6', '#8fd4ee'], at: [0, -48], up: 1.3 }], stages: [{ at: 1.8, acts: [{ do: 'detach', tag: 'sap', pop: 1.5 }] }], end: [{ do: 'hide', tag: 'su' }, { do: 'asiliSu', n: 70, col: ['#8fd4ee', '#bfe8f6', '#6ac0e4'] }, { do: 'stain', col: '#5aa8c8', size: 170 }, { do: 'sound', id: 'su' }] })

const rulo = it('rulo', 'Tuvalet kâğıdı rulosu', 'Banyo ve temizlik', 'kagit', .12, 4, 'Fırlatınca sahne boyunca açılır, kolayca yırtılır.', [
  pt('ana', circ(46, 40), g => { flood(g, rad(g, -14, -18, 4, 76, '#ffffff', '#f6f4f0', '#cfcac0')); g.strokeStyle = 'rgba(160,150,132,.4)'; g.lineWidth = 1.2; for (let r = 18; r < 46; r += 5) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke() } disk(g, '#c8a070', 0, 0, 15); disk(g, '#5a4022', 0, 0, 12) }, { ...S, side: 40, thick: 8, cut: '#f6f4f0', frac: { style: 'star', k: [4, 5], rough: .7, min: 500 } }),
], { cell: 13, onerilen: 'el', ropes: [{ from: [40, 20], n: 44, seg: 11, w: 30, col: '#ffffff', col2: '#f0ede6', dir: [.8, .5], tur: 'serit', rulo: 44 }], hit: [{ do: 'burst', p: 'kagit', n: 6 }, { do: 'dent', dep: 6, sig: 16, push: .8 }], end: [{ do: 'burst', p: 'kagit', n: 34 }, { do: 'sound', id: 'yirt' }] })

const paspas = it('paspas', 'Paspas başlığı', 'Banyo ve temizlik', 'kumas', .5, 4, 'İpleri savrulur, sıkınca su akar, sapından ayrılır.', [
  pt('ana', smooth([[-52, -34], [52, -34], [60, -18], [54, 0], [-54, 0], [-60, -18]], 3), g => { gy(g, 70, '#5a8ae0', '#2a55b0', '#12306a'); for (let i = -5; i < 6; i++) disk(g, '#0b1c40', i * 10, -8, 2.6) }, { ...S, mat: 'plastik', side: 9, thick: 7, cut: '#3a6ac8' }),
  pt('sap', [[-7, -34], [7, -34], [7, -118], [-7, -118]], g => { gx(g, 14, '#ffd0a0', '#d08a4a', '#7a4018') }, { ...S, z: -1, mat: 'ahsap', side: 4, thick: 6, cut: '#efc18a', kg: .2, yatma: true, frac: { style: 'split', axis: 0, k: [1, 1], rough: 1, step: 4, min: 200 } }),
  pt('taban', rr(110, 56, 4), g => { flood(g, 'rgba(200,214,232,.9)'); for (let i = -9; i < 10; i++) line(g, i % 2 ? '#ffffff' : '#9ab0cc', 6, i * 6, -28, i * 6.6, 28) }, { ...S, at: [0, 26], z: -.5, mat: 'kumas', thick: 6, cut: '#dfe8f4', carry: 1 }),
], { cell: 14, ropes: Array.from({ length: 11 }, (_, i) => ({ from: [-50 + i * 10, -2] as V, n: 7, seg: 9, w: 7, col: i % 2 ? '#ffffff' : '#c4d2e6', dir: [(i - 5) * .12, 1] as V })), hit: [{ do: 'akit', p: 'damla', n: 24, t: .5, at: [0, 40], yon: [0, 1], hiz: 140, col: ['#9fd0e4', '#bfe8f6'] }, { do: 'stain', col: '#7ab0c4', size: 44 }, { do: 'sound', id: 'su', vol: .5 }], stages: [{ at: 1.8, acts: [{ do: 'detach', tag: 'sap', pop: 1.2 }] }], end: [{ do: 'ropeoff' }, { do: 'burst', p: 'damla', n: 26, col: ['#9fd0e4'] }] })

/* ---------- H. Yiyecekler ---------- */
const mP = smooth([[-84, -22], [-74, -30], [-44, -4], [0, 8], [44, -4], [76, -34], [88, -30], [80, 0], [46, 32], [0, 42], [-46, 30], [-80, 0]], 4)
const muz = it('muz', 'Muz', 'Yiyecekler', 'yiyecek', .2, 3, 'Kabuğu şerit şerit soyulur, içi ezilip yayılır, üstüne gelen eşya kayar.', [
  pt('ana', mP, g => { flood(g, lin(g, 0, -30, 0, 42, '#fff08a', '#ffd21f', '#c88a00')); g.strokeStyle = 'rgba(150,96,0,.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-76, -14); g.quadraticCurveTo(0, 40, 78, -18); g.stroke(); kutu(g, '#5a3a10', 74, -40, 18, 14); kutu(g, '#5a3a10', -90, -30, 9, 10); specks(g, 16, -50, 0, 100, 30, .8, 2.4, 'rgba(110,62,0,.55)', 4) }, { ...S, thick: 0 }),
  pt('ic', mP.map(([x, y]) => [x * .86, y * .8 + 2] as V), g => { flood(g, lin(g, 0, -26, 0, 36, '#fffdf0', '#fbeec2', '#d8c07a')); for (let i = -4; i < 5; i++) line(g, 'rgba(180,150,80,.35)', 1.4, i * 14, -10, i * 15, 34) }, { ...S, hidden: true, z: 1, mat: 'yiyecek', cut: '#fff6d8', kg: .15, frac: { style: 'split', axis: PI / 2, k: [2, 2], rough: .5, min: 300 } }),
  pt('kabuk', smooth([[-88, 16], [-56, 4], [-26, 12], [0, -2], [30, 11], [58, 2], [90, 16], [50, 24], [0, 26], [-50, 24]], 4), g => { gy(g, 60, '#fff08a', '#f5c414', '#a87400'); line(g, 'rgba(255,250,214,.9)', 3, -60, 10, -26, 16, 0, 3, 30, 15, 58, 7); specks(g, 9, -50, 6, 100, 16, 1, 2.4, 'rgba(110,62,0,.55)', 5) }, { ...S, hidden: true, at: [0, 18], mat: 'yiyecek', kaygan: true }),
], { cell: 12, son: 'wreck', stages: [{ at: .8, acts: [{ do: 'show', tag: 'kabuk' }, { do: 'show', tag: 'ic' }, { do: 'hide', tag: 'ana' }, { do: 'sound', id: 'yirt', vol: .5 }] }], end: [{ do: 'detach', tag: 'kabuk', pop: .7 }, { do: 'burst', p: 'damla', n: 26, col: ['#fff0b8', '#fbe08a'], speed: .8 }, { do: 'stain', col: '#f0dc9a', size: 90 }, { do: 'dent', dep: 10, sig: 30, push: 1.6 }] })

const portakal = it('portakal', 'Portakal', 'Yiyecekler', 'yiyecek', .3, 3, 'Sıkınca kabuğundan sis çıkar, dilimlerine ayrılır, suyu sızar.', [
  pt('ana', circ(52, 40), g => { top3(g, 54, '#ffd08a', '#ff9420', '#c24e00'); const f = rnd(3); for (let i = 0; i < 170; i++) { const a = f() * 6.28, r = Math.sqrt(f()) * 50; disk(g, f() > .5 ? 'rgba(150,56,0,.3)' : 'rgba(255,226,170,.5)', Math.cos(a) * r, Math.sin(a) * r, 1.3) } disk(g, '#4e9a2c', 3, -44, 5, 3) }, { ...S }),
  ...Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * 2 * PI - PI / 2, q: V[] = ([[0, -4], [16, -30], [14, -44], [0, -49], [-14, -44], [-16, -30]] as V[]).map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)] as V); return pt('dl' + i, smooth(q, 3), g => { g.rotate(a); flood(g, '#fff0d0'); g.fillStyle = lin(g, 0, -46, 0, -6, '#ff8a14', '#ffb84a'); path(g, smooth([[0, -9], [12, -31], [10, -41], [0, -45], [-10, -41], [-12, -31]], 3)); g.fill(); for (const s of [-5, 0, 5]) line(g, 'rgba(255,230,170,.8)', 1.6, s * .5, -16, s, -38) }, { ...S, tag: 'dilim', hidden: true, side: 9, thick: 9, cut: '#ff9420', mat: 'yiyecek', kg: .03, frac: { style: 'split', k: [1, 1], min: 200 } }) }),
], { cell: 11, son: 'wreck', onerilen: 'sikistirici', hit: [{ do: 'burst', p: 'damla', n: 22, col: ['#ffe0a0', '#ffc05a'], size: .45, speed: 1.3 }, { do: 'stain', col: '#ffa030', size: 26 }], end: [{ do: 'show', tag: 'dilim' }, { do: 'hide', tag: 'ana' }, { do: 'detach', tag: 'dilim', n: [6, 6], pop: .9 }, { do: 'burst', p: 'damla', n: 34, col: ['#ffb84a', '#ff9420'] }, { do: 'stain', col: '#ff9420', size: 100 }] })

const kP = circ(1, 48).map(([x, y]) => [x * 94, y * 68] as V)
const karpuz = it('karpuz', 'Karpuz', 'Yiyecekler', 'yiyecek', 3.2, 4, 'Tok ses verir, çatlak yavaş ilerler, sonra ikiye yarılıp çekirdek saçar.', [
  pt('ana', kP, g => { flood(g, rad(g, -34, -32, 6, 150, '#8fe07a', '#3a9a44', '#0c4a24')); for (let i = -4; i < 5; i++) { g.strokeStyle = '#0f5a2c'; g.lineWidth = 9 - Math.abs(i); g.beginPath(); const x = i * 23; g.moveTo(x * .25, -70); for (let k = 0; k <= 8; k++) { const t = k / 8; g.lineTo(x * (.25 + Math.sin(t * PI) * .85) + (k % 2 ? 5 : -5), -68 + t * 136) } g.stroke() } disk(g, 'rgba(255,255,255,.5)', -40, -36, 20, 8) }, { ...S, thick: 6, cut: '#ff4a5a', frac: { style: 'split', axis: PI / 2 + .15, k: [1, 1], sub: 1, rough: .6, step: 8, min: 1500 } }),
  pt('icl', kP.filter(v => v[0] <= 2), g => karIc(g), { hidden: true, z: 1, ...S, mat: 'yiyecek', thick: 12, cut: '#ff4a5a', kg: 1.4, frac: { style: 'star', k: [3, 4], rough: .5, min: 700 } }), pt('icr', kP.filter(v => v[0] >= -2), g => karIc(g), { hidden: true, z: 1, ...S, mat: 'yiyecek', thick: 12, cut: '#ff4a5a', kg: 1.4, frac: { style: 'star', k: [3, 4], rough: .5, min: 700 } }),
], { cell: 16, catlak: 1, vurSes: 'karpuz', soft: { give: 9, k: 1400, plastic: 0 }, son: 'wreck', hit: [{ do: 'burst', p: 'damla', n: 5, col: ['#ff7a8a'] }], end: [{ do: 'show', tag: 'icl' }, { do: 'show', tag: 'icr' }, { do: 'hide', tag: 'ana' }, { do: 'detach', tag: 'icr', pop: .9 }, { do: 'burst', p: 'damla', n: 50, col: ['#ff4a5a', '#ff8a94', '#e0243a'], speed: 1.2 }, { do: 'burst', p: 'cekirdek', n: 34, col: ['#1a1210', '#3a2418'], speed: 1.2 }, { do: 'stain', col: '#e8344a', size: 150 }, { do: 'sound', id: 'kirt' }] })
function karIc(g: G) { flood(g, '#1f6a34'); g.fillStyle = '#f0f8dc'; path(g, kP.map(([x, y]) => [x * .93, y * .91] as V)); g.fill(); g.fillStyle = rad(g, 0, 0, 6, 86, '#ff8a8a', '#ff4a5a', '#e8344a'); path(g, kP.map(([x, y]) => [x * .86, y * .83] as V)); g.fill(); const f = rnd(12); for (let i = 0; i < 26; i++) { const a = f() * 6.28, r = .35 + f() * .38; g.save(); g.translate(Math.cos(a) * 80 * r, Math.sin(a) * 58 * r); g.rotate(a); disk(g, '#1a1210', 0, 0, 4, 2.4); g.restore() } }

const vP = smooth([[0, -62], [20, -50], [30, -20], [44, 14], [36, 46], [0, 60], [-36, 46], [-44, 14], [-30, -20], [-20, -50]], 4)
const avokado = it('avokado', 'Avokado', 'Yiyecekler', 'yiyecek', .3, 2, 'İkiye ayrılır, çekirdeği top gibi seker, içi krema gibi yayılır.', [
  pt('ana', vP, g => { flood(g, rad(g, -14, -20, 4, 96, '#7aa84a', '#3a6a24', '#142e0c')); const f = rnd(6); for (let i = 0; i < 120; i++) disk(g, f() > .5 ? 'rgba(10,30,4,.4)' : 'rgba(170,210,110,.35)', -44 + f() * 88, -60 + f() * 120, .8 + f() * 1.6); disk(g, 'rgba(255,255,255,.4)', -16, -14, 6, 14) }, { ...S }),
  ...[0, 1].map(i => pt('yari' + i, vP, g => { flood(g, '#2a4e18'); g.fillStyle = '#b8d86a'; path(g, vP.map(([x, y]) => [x * .92, y * .93] as V)); g.fill(); g.fillStyle = rad(g, 0, 8, 4, 60, '#fff6b8', '#eaf09a', '#c8dc78'); path(g, vP.map(([x, y]) => [x * .82, y * .84] as V)); g.fill(); if (i) { disk(g, '#c8b86a', 0, 16, 20); disk(g, '#a8944a', 2, 19, 15) } }, { ...S, tag: 'yari', hidden: true, z: 1 - i, mat: 'yiyecek', side: 8, thick: 10, cut: '#3a6a24', kg: .1, frac: { style: 'split', k: [1, 1], rough: .4, min: 700 } })),
  pt('cekirdek', circ(19, 22), g => { top3(g, 20, '#e8b07a', '#a8622e', '#4a220a'); disk(g, 'rgba(255,240,220,.7)', -6, -7, 5, 3) }, { ...S, at: [0, 16], z: 2, hidden: true, mat: 'lastik', side: 3, thick: 12, cut: '#7a4018', kg: .06, dizilir: true }),
], { cell: 11, son: 'wreck', hit: [{ do: 'dent', dep: 6, sig: 16 }], end: [{ do: 'show', tag: 'yari' }, { do: 'show', tag: 'cekirdek' }, { do: 'hide', tag: 'ana' }, { do: 'detach', tag: 'cekirdek', pop: 2.6 }, { do: 'detach', tag: 'yari0', pop: .9 }, { do: 'burst', p: 'damla', n: 20, col: ['#d8e88a', '#b8d86a'], speed: .7 }, { do: 'stain', col: '#c4d878', size: 90 }] })

const cupcake = it('cupcake', 'Cupcake', 'Yiyecekler', 'yiyecek', .15, 3, 'Kreması yassılaşır, keki ufalanır, kâğıdı açılır.', [
  pt('ana', [[-40, -6], [40, -6], [36, 18], [-36, 18]], g => { gy(g, 50, '#f0b870', '#c8803a', '#8a4a18'); specks(g, 40, -40, -6, 80, 26, .8, 2, 'rgba(90,40,8,.5)', 5) }, { ...S, thick: 10, cut: '#e0a050', mat: 'yiyecek', frac: { style: 'star', k: [4, 5], sub: 2, rough: .8, step: 5, min: 120 } }),
  pt('kagit', [[-42, 6], ...Array.from({ length: 12 }, (_, i) => [-42 + (i + .5) * 7, i % 2 ? 4 : 9] as V), [42, 6], [30, 56], [-30, 56]], g => { gx(g, 84, '#ff9ac0', '#f2407e', '#9a1049'); for (let i = -6; i < 7; i++) line(g, i % 2 ? 'rgba(255,220,234,.7)' : 'rgba(110,6,46,.4)', 2.4, i * 6.8, 4, i * 4.9, 56) }, { ...S, z: 1, mat: 'kagit', side: 6, thick: 2, cut: '#ffc4d8', kg: .01 }),
  pt('krema', smooth([[-46, 2], [-44, -14], [-30, -20], [-32, -34], [-14, -40], [-12, -54], [4, -66], [12, -52], [16, -40], [32, -34], [31, -20], [45, -13], [46, 2], [0, 6]], 4), g => { flood(g, lin(g, -44, -60, 40, 4, '#ffffff', '#d8f6f0', '#8ad0c4')); for (const [y, w] of [[-8, 42], [-27, 28], [-46, 14]]) { g.strokeStyle = 'rgba(70,150,140,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + 15, w, y - 4); g.stroke() } const f = rnd(7); for (let i = 0; i < 22; i++) { g.save(); g.translate(-36 + f() * 72, -44 + f() * 44); g.rotate(f() * 6); kutu(g, ['#ff4a4a', '#ffd23f', '#2f7bff', '#ff7a1a'][i % 4], -3.4, -1.3, 6.8, 2.6, 1.3); g.restore() } }, { ...S, z: 2, mat: 'yiyecek', kg: .04, cut: '#e8fbf8' }),
  pt('kiraz', circ(9, 18), g => top3(g, 10, '#ff9a9a', '#e0142c', '#7a0414'), { at: [4, -68], z: 1.5, mat: 'yiyecek', kg: .01 }),
], { cell: 9, soft: { plastic: .5 }, hit: [{ do: 'dent', dep: 6, sig: 14, push: .8 }, { do: 'burst', p: 'damla', n: 9, col: ['#ffffff', '#d8f6f0'], speed: .7 }, { do: 'burst', p: 'kirinti', n: 6, col: ['#c8803a', '#f0b870'] }], stages: [{ at: .8, acts: [{ do: 'detach', tag: 'kiraz', pop: 1.6 }] }, { at: 1.8, acts: [{ do: 'detach', tag: 'kagit', pop: .8 }, { do: 'sound', id: 'kagit' }] }], end: [{ do: 'detach', tag: 'krema', pop: .8 }, { do: 'burst', p: 'kirinti', n: 60, col: ['#c8803a', '#f0b870', '#8a4a18'] }, { do: 'stain', col: '#e0f6f2', size: 70 }] })

const simit = (r: number, q: number, n = 34): V[] => [...yay(0, 0, r, r, .02, 2 * PI - .02, n), ...yay(0, 0, q, q, 2 * PI - .02, .02, 20)]
const donut = it('donut', 'Donut', 'Yiyecekler', 'yiyecek', .15, 4, 'Sırı pul pul dökülür, şekerleri zıplar, halkası ezilip hafifçe kabarır.', [
  pt('ana', simit(56, 17), g => { flood(g, rad(g, -16, -20, 10, 96, '#ffe0a8', '#e0a050', '#8f521a')) }, { ...S, side: 10, thick: 14, cut: '#f2c880', frac: { style: 'split', axis: .4, k: [2, 2], rough: .5, min: 500 } }),
  ...Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 2 * PI, b = a + PI / 4 + .01, R = (t: number) => 49 + Math.sin(t * 5) * 3.4; return pt('sr' + i, [...Array.from({ length: 7 }, (_, k) => { const t = a + ((b - a) * k) / 6; return [Math.cos(t) * R(t), Math.sin(t) * R(t)] as V }), ...yay(0, 0, 21, 21, b, a, 5)], g => { flood(g, rad(g, -16, -20, 6, 74, '#ffb8dc', '#ff5aa8', '#c01a6e')); const f = rnd(30 + i); for (let k = 0; k < 5; k++) { const t = a + f() * (PI / 4), r = 26 + f() * 18; g.save(); g.translate(Math.cos(t) * r, Math.sin(t) * r); g.rotate(f() * 6); kutu(g, ['#ffffff', '#ffd23f', '#1ec8c0', '#2f7bff'][k % 4], -4.4, -1.6, 8.8, 3.2, 1.6); g.restore() } }, { tag: 'sir', z: 1, mat: 'sabun', side: 3, thick: 4, cut: '#ff9acc', kg: .008, carry: .3 }) }),
], { cell: 11, soft: { k: 90, c: 8, squash: .35 }, hit: [{ do: 'detach', tag: 'sir', n: [1, 2], near: 80, pop: 1 }, { do: 'burst', p: 'tel', n: 0 }, { do: 'burst', p: 'kirinti', n: 12, col: ['#ffffff', '#ffd23f', '#1ec8c0', '#2f7bff', '#ff5aa8'], up: 1.2, size: .8 }], end: [{ do: 'detach', tag: 'sir', pop: 1.2 }, { do: 'burst', p: 'kirinti', n: 34, col: ['#e0a050', '#ffe0a8', '#c8803a'] }] })

const jolekabi = it('jolekabi', 'Jöle kabı', 'Yiyecekler', 'plastik', .4, 3, 'Ters çevirince jöle kaptan kayıp çıkar, uzun uzun sallanır.', [
  pt('ana', [[-62, -30], [62, -30], [44, 44], [-44, 44]], g => { flood(g, lin(g, -60, 0, 60, 0, 'rgba(255,255,255,.6)', 'rgba(230,240,248,.34)', 'rgba(190,206,222,.55)')); kutu(g, 'rgba(255,255,255,.8)', -64, -30, 128, 6); isik(g, -44, -14, 5, 50, .8) }, { ...S, z: 2, side: 7, thick: 4, cut: '#eef4fa', frac: { style: 'star', k: [4, 4], rough: .3, min: 500 } }),
  pt('icerik', smooth([[-54, -30], [-40, -42], [-20, -36], [0, -46], [20, -36], [40, -42], [54, -30], [40, 38], [-40, 38]], 4), g => { flood(g, lin(g, -50, -40, 46, 40, 'rgba(190,255,140,.95)', 'rgba(96,220,70,.9)', 'rgba(20,130,40,.95)')); disk(g, 'rgba(240,255,220,.6)', 16, 8, 22); isik(g, -34, -30, 26, 6, .8); disk(g, 'rgba(255,255,255,.7)', -10, 16, 3); disk(g, 'rgba(255,255,255,.7)', 24, -8, 2.4) }, { mat: 'jole', side: 24, thick: 30, cut: '#5ad84a', kg: .3 }),
], { cell: 11, davranis: 'ters', son: 'shatter', onerilen: 'el', end: [{ do: 'detach', tag: 'icerik', pop: .5 }, { do: 'sound', id: 'kay' }] })

const katman = (id: string, y: number, poly: V[], draw: (g: G) => void, mat: PartDef['mat'], cut: string, o: Partial<PartDef> = {}): PartDef => pt(id, poly, draw, { ...S, tag: 'kat', at: [0, y], mat, side: 26, thick: 16, cut, kg: .05, ...o })
const ekP = (u: boolean): V[] => smooth(u ? [[-72, 13], [-74, -4], [-56, -16], [56, -16], [74, -4], [72, 13]] : [[-72, -11], [72, -11], [72, 6], [62, 13], [-62, 13], [-72, 6]], 3), ekD = (g: G) => { gy(g, 32, '#e8ae62', '#c88438', '#8a5018'); kutu(g, '#f6dcac', -66, -7, 132, 13, 5); specks(g, 34, -64, -8, 128, 14, .7, 1.8, 'rgba(160,104,40,.5)', 8) }
const sandvic = it('sandvic', 'Sandviç', 'Yiyecekler', 'yiyecek', .3, 4, 'Katmanları kayarak ayrılır. Ekmek, marul, domates ve peynir ayrı ayrı uçar.', [
  pt('ana', ekP(false), ekD, { ...S, at: [0, 40], side: 26, thick: 16, cut: '#f0cc90', frac: { style: 'split', k: [2, 2], rough: .7, min: 300 } }),
  katman('peynir', 23, [[-76, -5], [76, -5], [78, 4], [52, 6], [44, 17], [34, 6], [-78, 5]], g => { gy(g, 22, '#ffe88a', '#ffc72a', '#d89400') }, 'sabun', '#ffd24a', { z: .1 }), katman('domat', 13, rr(136, 12, 6), g => { gy(g, 12, '#ff8a6a', '#e8341f', '#9c1410'); for (let i = -5; i < 6; i++) disk(g, '#ffe39a', i * 12, 1, 2.6, 1.4) }, 'yiyecek', '#ff6a4a', { z: .2 }),
  katman('marul', 0, smooth([[-82, 4], [-76, -8], [-58, -3], [-42, -9], [-24, -3], [-4, -9], [16, -3], [36, -9], [56, -3], [76, -8], [83, 4], [64, 9], [44, 3], [24, 10], [4, 4], [-18, 10], [-40, 4], [-62, 9]], 3), g => { gy(g, 20, '#c8f07a', '#6ac83a', '#2f8a1c') }, 'kagit', '#8ad84a', { z: .3, hafif: true }), katman('ust', -20, ekP(true), ekD, 'yiyecek', '#f0cc90', { z: .4 }),
], { cell: 12, hit: [{ do: 'detach', tag: 'kat', n: [1, 1], near: 400, pop: 1 }, { do: 'burst', p: 'kirinti', n: 7, col: ['#e8ae62', '#f6dcac'] }], end: [{ do: 'detach', tag: 'kat', pop: 1.3 }, { do: 'burst', p: 'kirinti', n: 34, col: ['#e8ae62', '#f6dcac', '#8a5018'] }] })

const havuc = it('havuc', 'Havuç', 'Yiyecekler', 'yiyecek', .15, 2, 'Net bir kırt sesiyle kopar, ucu fırlar, ince parçalara ayrılır.', [
  pt('ana', smooth([[-74, -18], [-60, -24], [0, -18], [60, -8], [100, 0], [60, 8], [0, 17], [-60, 23], [-74, 17]], 4), g => { gy(g, 48, '#ffb45a', '#ff7a1a', '#b84400'); for (let i = 0; i < 11; i++) { const x = -62 + i * 14, h = 20 - i * 1.4; g.strokeStyle = 'rgba(140,50,0,.45)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, i % 2 ? -h : -h * .1); g.quadraticCurveTo(x + 4, 0, x, i % 2 ? -h * .2 : h); g.stroke() } isik(g, -56, -14, 84, 4, .55) }, { ...S, thick: 13, cut: '#ffa04a', frac: { style: 'split', axis: PI / 2, k: [1, 1], sub: 3, rough: .25, step: 6, min: 160 } }),
  pt('yaprak', smooth([[2, -8], [-30, -34], [-52, -38], [-34, -18], [-62, -14], [-66, 0], [-34, -2], [-58, 18], [-50, 28], [-26, 12], [2, 9]], 3), g => { flood(g, lin(g, -60, -30, 0, 10, '#a8e86a', '#3f9a2c')); line(g, 'rgba(220,255,180,.7)', 2, 0, 0, -44, -26); line(g, 'rgba(220,255,180,.7)', 2, 0, 0, -48, 18); line(g, 'rgba(220,255,180,.7)', 2, 0, 0, -56, -6) }, { at: [-72, 0], z: -1, mat: 'karton', thick: 0, kg: .02, hafif: true }),
], { cell: 13, catlak: 1, vurSes: 'kirt', soft: { give: 5, k: 1800, plastic: 0 }, stages: [{ at: .8, acts: [{ do: 'chip', n: 1, r: 60 }] }], end: [{ do: 'detach', tag: 'yaprak', pop: 1.2 }, { do: 'burst', p: 'kirinti', n: 22, col: ['#ff7a1a', '#ffb45a'] }] })

/* ---------- I. Atölye ve malzemeler ---------- */
const tebesir = it('tebesir', 'Tebeşir', 'Atölye ve malzemeler', 'tas', .04, 1, 'Kırılır, toz bulutu bırakır, parçasıyla yere çizilebilir.', [
  pt('ana', rr(120, 22, 5), g => { gy(g, 22, '#ffffff', '#eef4ff', '#aabbd8'); specks(g, 40, -60, -11, 120, 22, .5, 1.4, 'rgba(120,140,180,.3)', 4) }, { ...S, side: 4, thick: 8, cut: '#ffffff', yatma: true, frac: { style: 'split', axis: PI / 2, k: [1, 1], sub: 1, rough: .5, step: 4, min: 120 } }),
], { iz: '#f4f8ff', end: [{ do: 'burst', p: 'toz', n: 34, col: ['#ffffff'], spread: 1.4 }, { do: 'burst', p: 'kirinti', n: 14, col: ['#ffffff'], size: .6 }] })

const kil = it('kil', 'Kil obje', 'Atölye ve malzemeler', 'sabun', .8, 4, 'Yavaş basınca parmak izi kalır, sert vurunca ufalanır.', [
  pt('ana', smooth(torna([[22, -54], [30, -40], [24, -22], [46, 4], [50, 34], [38, 56]]), 4), g => { gx(g, 100, '#e0b89a', '#b07a56', '#6a3e22'); for (let i = 0; i < 9; i++) line(g, 'rgba(80,40,16,.22)', 2, -52, -40 + i * 11, 52, -42 + i * 11); isik(g, -34, 6, 7, 32, .25) }, { ...S, side: 8, thick: 14, cut: '#c08a64', frac: { style: 'star', k: [4, 5], sub: 4, rough: .8, step: 5, min: 200 } }),
], { cell: 8, dokun: [{ do: 'dent', dep: 13, sig: 9, push: .25 }], onerilen: 'yogur', soft: { k: 2400, c: 40, cp: 200, plastic: .95, give: 8, squash: .4 }, hit: [{ do: 'dent', dep: 12, sig: 13, push: .7 }, { do: 'burst', p: 'kirinti', n: 7, col: ['#b07a56'] }], end: [{ do: 'burst', p: 'kirinti', n: 50, col: ['#b07a56', '#e0b89a', '#8a5a3a'] }, { do: 'burst', p: 'toz', n: 16, col: ['#d8b49c'] }] })

const ahsapblok = it('ahsapblok', 'Ahşap blok', 'Atölye ve malzemeler', 'ahsap', 1.6, 5, 'Damar yönünde yarılır, uzun kıymıklar çıkar.', [
  pt('ana', rr(110, 128, 3), g => { wood(g, 110, 128, true, '#d8a060', '#a8682c', 23); g.strokeStyle = 'rgba(110,56,14,.5)'; g.lineWidth = 2; for (const r of [6, 12, 19]) { g.beginPath(); g.ellipse(18, 10, r * .7, r * 1.3, 0, 0, 7); g.stroke() } disk(g, '#7a4214', 18, 10, 4, 7) }, { ...S, side: 52, thick: 24, cut: '#ecc48e', frac: { style: 'grain', k: [2, 3], sub: 3, rough: .7, step: 8, min: 400 } }),
], { hit: [{ do: 'burst', p: 'kiymik', n: 12, size: 1.2 }], end: [{ do: 'burst', p: 'kiymik', n: 46, size: 1.6, speed: 1.2 }] })

const karo = it('karo', 'Seramik karo', 'Atölye ve malzemeler', 'seramik', .6, 2, 'Düz çizgilerle keskin köşeli parçalara ayrılır, tiz ses verir.', [
  pt('ana', rr(130, 130, 2), g => { flood(g, lin(g, -65, -65, 65, 65, '#ffffff', '#e4f2f0', '#b0ccc8')); for (let k = 0; k < 4; k++) { g.save(); g.rotate(k * PI / 2); g.fillStyle = '#0b8a86'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(24, -22, 0, -52); g.quadraticCurveTo(-24, -22, 0, 0); g.fill(); g.fillStyle = '#ff7a1a'; g.beginPath(); g.moveTo(65, -65); g.lineTo(36, -65); g.quadraticCurveTo(40, -40, 65, -36); g.fill(); g.strokeStyle = '#0b5658'; g.lineWidth = 2.6; g.beginPath(); g.arc(65, -65, 38, PI / 2, PI); g.stroke(); g.restore() } disk(g, '#ffd23f', 0, 0, 7); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(-65, -65); g.lineTo(-20, -65); g.lineTo(-65, 0); g.fill() }, { ...S, side: 9, thick: 9, cut: '#d8a888', frac: { style: 'star', k: [5, 6], sub: 6, rough: .02, step: 40, min: 260 } }),
], { hit: [{ do: 'burst', p: 'toz', n: 5, col: ['#ffffff'] }], end: [{ do: 'burst', p: 'kirinti', n: 18, col: ['#ffffff', '#d8a888'], size: .7 }] })

const tugla = it('tugla', 'Tuğla', 'Atölye ve malzemeler', 'tas', 3.4, 6, 'Kenarından ufalanır, sonunda iki ağır parçaya bölünür, düşünce sarsar.', [
  pt('ana', rr(168, 76, 2), g => { flood(g, lin(g, 0, -38, 0, 38, '#d8704a', '#b04a2a', '#7a2c14')); const f = rnd(14); for (let i = 0; i < 240; i++) disk(g, f() > .55 ? 'rgba(70,16,4,.35)' : 'rgba(255,190,150,.35)', -84 + f() * 168, -38 + f() * 76, .6 + f() * 2) }, { ...S, side: 46, thick: 30, cut: '#a8482a', yatma: true, frac: { style: 'split', axis: PI / 2, k: [1, 1], rough: .9, step: 7, min: 1500 } }),
], { hit: [{ do: 'chip', n: 1, r: 22 }, { do: 'burst', p: 'kirinti', n: 14, col: ['#b04a2a', '#d8704a', '#7a2c14'] }, { do: 'burst', p: 'toz', n: 8, col: ['#d8906a'] }], end: [{ do: 'burst', p: 'kirinti', n: 34, col: ['#b04a2a', '#d8704a'] }, { do: 'burst', p: 'toz', n: 22, col: ['#d8906a'] }] })

const bP = smooth([[-34, 62], [-40, 30], [-30, 6], [-36, -12], [-50, -34], [-46, -56], [-30, -40], [-20, -52], [8, -52], [18, -40], [36, -56], [38, -34], [24, -12], [30, 8], [44, 34], [38, 62]], 4)
const alci = it('alci', 'Alçı biblo', 'Atölye ve malzemeler', 'seramik', .5, 3, 'İçi boştur, ince kabuk gibi kırılır, beyaz toz çıkarır.', [
  pt('ana', bP, g => { flood(g, rad(g, -18, -34, 4, 130, '#ffffff', '#f3f1ec', '#b4b0a6')); g.strokeStyle = 'rgba(120,112,98,.5)'; g.lineWidth = 2.4; g.lineCap = 'round'; for (const x of [-18, 6]) { g.beginPath(); g.arc(x, -28, 4.6, .2, PI - .2); g.stroke() } line(g, 'rgba(120,112,98,.5)', 2.4, -10, -17, -6, -14, -2, -17); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) line(g, 'rgba(120,112,98,.4)', 1.4, -6 + s * 12, -17 + i * 4, -6 + s * 28, -20 + i * 7); g.beginPath(); g.moveTo(-6, 18); g.quadraticCurveTo(-24, 40, -8, 58); g.stroke() }, { ...S, side: 5, thick: 3, cut: '#ffffff', frac: { style: 'star', k: [6, 7], sub: 9, rough: .5, min: 90 } }),
], { hit: [{ do: 'burst', p: 'toz', n: 14, col: ['#ffffff'] }], end: [{ do: 'burst', p: 'toz', n: 50, col: ['#ffffff'], spread: 1.5 }, { do: 'stain', col: '#e8e6e0', size: 90 }] })

const silgi = it('silgi', 'Silgi', 'Atölye ve malzemeler', 'lastik', .08, 5, 'Bükülür, esner, lokma lokma kopar, sürtünce kırıntı bırakır.', [
  pt('ana', rr(118, 48, 8), g => { gx(g, 118, '#ffffff', '#f3f0ea', '#cfc8bc'); kutu(g, '#2f7bff', -14, -26, 76, 52); kutu(g, '#ff4a4a', -14, -26, 12, 52); yaz(g, 'SİL', 28, 1, 19, '#ffffff'); isik(g, -52, -19, 100, 4, .55) }, { ...S, side: 18, thick: 16, cut: '#ffffff', frac: { style: 'split', k: [2, 2], rough: .7, step: 5, min: 300 } }),
], { cell: 9, sek: .4, iz: '#e8e4da', soft: { k: 520, c: 8, give: 24, squash: .4 }, hit: [{ do: 'chip', n: 1, r: 26 }, { do: 'burst', p: 'lif', n: 7, col: ['#ffffff', '#d8d2c6'] }], end: [{ do: 'burst', p: 'lif', n: 34, col: ['#ffffff', '#d8d2c6'] }] })

const kopukblok = it('kopukblok', 'Köpük blok', 'Atölye ve malzemeler', 'kopuk', .15, 3, 'Basınca iz kalır, kırılınca hafif taneler saçılır.', [
  pt('ana', rr(140, 104, 2), g => { flood(g, lin(g, -70, -52, 70, 52, '#c4f0ff', '#8ad8f4', '#4aa4c8')); const f = rnd(15); for (let i = 0; i < 300; i++) disk(g, f() > .5 ? 'rgba(255,255,255,.35)' : 'rgba(20,90,130,.16)', -70 + f() * 140, -52 + f() * 104, 1 + f() * 1.6) }, { ...S, side: 60, thick: 30, cut: '#a0e0f6' }),
], { cell: 8, dokun: [{ do: 'dent', dep: 14, sig: 9, push: .2 }, { do: 'sound', id: 'gicir', vol: .4 }], onerilen: 'yogur', hit: [{ do: 'dent', dep: 15, sig: 14, push: .8 }, { do: 'burst', p: 'boncuk', n: 14, col: ['#c4f0ff', '#8ad8f4'] }], end: [{ do: 'burst', p: 'boncuk', n: 90, speed: 1.3, col: ['#c4f0ff', '#ffffff', '#8ad8f4'] }] })

const buz = it('buz', 'Buz küpü', 'Atölye ve malzemeler', 'buz', .5, 3, 'İçinden beyaz çatlaklar geçer, parçaları kayar, sonra eriyip su olur.', [
  pt('ana', rr(104, 100, 12), g => { flood(g, lin(g, -52, -50, 52, 50, 'rgba(236,252,255,.9)', 'rgba(150,216,240,.62)', 'rgba(90,170,210,.78)')); disk(g, 'rgba(255,255,255,.5)', 6, 8, 26, 22); const f = rnd(4); for (let i = 0; i < 16; i++) disk(g, 'rgba(255,255,255,.7)', -20 + f() * 50, -16 + f() * 46, .8 + f() * 2); rim(g, rr(104, 100, 12), 'rgba(255,255,255,.95)', 'rgba(40,110,150,.4)', 4); isik(g, -38, -40, 34, 7, .9) }, { ...S, side: 44, thick: 26, cut: '#d8f6ff' }),
], { davranis: 'erir', hit: [{ do: 'burst', p: 'cam', n: 8, col: ['#eafcff', '#ffffff'] }], end: [{ do: 'burst', p: 'cam', n: 30, col: ['#eafcff', '#ffffff'] }, { do: 'stain', col: '#a8dcec', size: 60 }] })

/* ---------- J. Eğlenceli ve sıra dışı ---------- */
const sac = (g: G, x: number, y: number, w: number, h: number, c: string[]) => { const n = Math.ceil(h / 9); for (let r = n; r >= 0; r--) { g.fillStyle = c[r % c.length]; g.beginPath(); g.moveTo(x, y + r * 9 - 4); for (let i = 0; i <= w / 7; i++) g.lineTo(x + i * 7 + (i % 2 ? 0 : 3.5), y + r * 9 + (i % 2 ? 9 : 5)); g.lineTo(x + w, y + r * 9 - 4); g.fill() } }
const piP: V[] = smooth([[-64, -22], [22, -24], [34, -58], [40, -78], [50, -60], [74, -52], [84, -34], [76, -24], [58, -26], [54, 22], [-62, 22], [-74, 0]], 3)
const pinyata = it('pinyata', 'Pinyata', 'Eğlenceli ve sıra dışı', 'karton', 1, 6, 'İpte sallanır, yırtıldıkça şeker sızar, sonunda hepsi dökülür.', [
  pt('ana', piP, g => { sac(g, -100, -90, 200, 130, ['#ff3d7f', '#ffd23f', '#1ec8c0', '#ff7a1a', '#8b5cf6']); disk(g, '#ffffff', 62, -44, 6); disk(g, '#23272e', 63, -44, 3.4) }, { ...S, thick: 5, cut: '#ffe0b0', side: 12, frac: { style: 'star', k: [4, 5], sub: 1, rough: .9, step: 6, min: 700 } }),
  ...[-50, -22, 14, 40].map((x, i) => pt('ba' + i, rr(19, 46, 2), g => sac(g, -12, -26, 24, 54, ['#1ec8c0', '#ff3d7f', '#ffd23f']), { ...S, tag: 'bacak', at: [x, 42], z: i % 2 ? -1 : .5, side: 9, thick: 5, cut: '#ffe0b0', kg: .05 })), pt('kuyruk', smooth([[0, 0], [-20, 8], [-30, 38], [-18, 34], [-8, 14]], 3), g => sac(g, -34, -4, 40, 48, ['#ffd23f', '#8b5cf6']), { at: [-66, -14], z: -1, thick: 3, cut: '#ffe0b0', kg: .02 }),
], { cell: 13, davranis: 'asili', hit: [{ do: 'burst', p: 'seker', n: 4, col: ['#ff3d7f', '#1ec8c0', '#ffd23f', '#8b5cf6'] }, { do: 'burst', p: 'kagit', n: 7, col: ['#ff3d7f', '#ffd23f', '#1ec8c0'] }, { do: 'dent', dep: 7, sig: 16, push: .7 }], stages: [{ at: 1.8, acts: [{ do: 'detach', tag: 'bacak', n: [1, 1], near: 400, pop: .8 }, { do: 'akit', p: 'seker', n: 10, t: 1, at: [0, 24], yon: [0, 1], hiz: 60, col: ['#ff3d7f', '#1ec8c0', '#ffd23f'] }] }, { at: 3.8, acts: [{ do: 'detach', tag: 'bacak', n: [2, 2], pop: .9 }, { do: 'akit', p: 'seker', n: 18, t: 1.2, at: [-20, 24], yon: [0, 1], hiz: 60, col: ['#ff3d7f', '#1ec8c0', '#8b5cf6'] }] }], end: [{ do: 'burst', p: 'seker', n: 90, up: .9, speed: .9, col: ['#ff3d7f', '#1ec8c0', '#ffd23f', '#8b5cf6', '#ff7a1a'] }, { do: 'burst', p: 'kagit', n: 40, col: ['#ff3d7f', '#ffd23f', '#1ec8c0'] }, { do: 'sound', id: 'patla' }] })

const suP = smooth(torna([[6, -58], [12, -46], [42, -22], [54, 14], [40, 46], [14, 56]]), 5)
const subalonu = it('subalonu', 'Su balonu', 'Eğlenceli ve sıra dışı', 'lastik', .7, 1, 'Sarkar, sallanır. Patlayınca su bir an balon şeklinde kalır, sonra düşer.', [
  pt('ana', suP, g => { flood(g, rad(g, -18, -10, 4, 110, 'rgba(200,240,255,.98)', 'rgba(64,170,255,.94)', 'rgba(8,60,170,.98)')); disk(g, 'rgba(255,255,255,.85)', -20, -10, 7, 13); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 8, 42, .5, 1.5); g.stroke() }, { ...S }), pt('dugum', [[-9, 0], [0, 7], [9, 0], [6, -8], [-6, -8]], g => gy(g, 14, '#5ab0ff', '#0b3a96'), { at: [0, -62], z: -1 }),
  pt('lastikler', smooth([[-20, 0], [-8, -8], [2, -2], [16, -9], [22, 1], [8, 4], [0, 10], [-10, 5]], 3), g => gy(g, 18, '#5ab0ff', '#1450b0'), { hidden: true, ...S, mat: 'karton', kg: .01 }),
], { cell: 10, hava: true, sek: .12, son: 'wreck', onerilen: 'igne', soft: { k: 95, c: 1.9, cp: 900, lag: .9, give: 36, squash: .35 }, end: [{ do: 'asiliSu', n: 130, col: ['#8fd4ee', '#bfe8f6', '#5ab4e4'] }, { do: 'show', tag: 'lastikler' }, { do: 'hide', tag: 'ana' }, { do: 'hide', tag: 'dugum' }, { do: 'sound', id: 'patla' }, { do: 'delay', t: .16, acts: [{ do: 'sound', id: 'su' }, { do: 'stain', col: '#5aa8c8', size: 170 }] }] })

const karkure = it('karkure', 'Kar küresi', 'Eğlenceli ve sıra dışı', 'cam', .9, 3, 'Sallayınca kar yağar, camı kırılınca sıvı ve parıltı yayılır, minik ev kalır.', [
  pt('ana', circ(56, 42).map(([x, y]) => [x, Math.min(y - 12, 34)] as V), g => { flood(g, rad(g, -20, -36, 4, 96, 'rgba(236,250,255,.6)', 'rgba(130,190,230,.26)', 'rgba(60,120,180,.55)')); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; g.beginPath(); g.arc(0, -12, 53, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-24, -40, 15, 7, -.7, 0, 7); g.fill() }, { ...S, z: 1, thick: 4, cut: '#dffcff', frac: { style: 'star', k: [7, 8], sub: 12, rough: .16, min: 70 } }),
  pt('ev', [[-26, 32], [-26, 4], [-32, 4], [0, -24], [10, -16], [10, -24], [17, -24], [17, -10], [32, 4], [26, 4], [26, 32]], g => { flood(g, '#d84a3a'); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-36, 6); g.lineTo(0, -28); g.lineTo(36, 6); g.lineTo(26, 6); g.lineTo(0, -15); g.lineTo(-26, 6); g.fill(); kutu(g, '#7a2418', -7, 12, 14, 24, 2); for (const x of [-20, 11]) kutu(g, '#ffe27a', x, 11, 9, 9, 1) }, { mat: 'ahsap', side: 7, thick: 9, cut: '#a8301f', kg: .15, yatma: true, frac: { style: 'split', k: [1, 1], min: 1e9 } }),
  pt('taban', smooth([[-50, 30], [50, 30], [60, 56], [56, 62], [-56, 62], [-60, 56]], 2), g => { gy(g, 124, '#8a5222', '#c98a4b', '#5a2e0c'); kutu(g, '#ffd678', -28, 41, 56, 13, 3); yaz(g, 'KIŞ', 0, 48, 10, '#5a2e0c') }, { ...S, z: 2, mat: 'ahsap', side: 5, thick: 12, cut: '#c98a4b', kg: .4 }),
], { davranis: 'kar', onerilen: 'el', end: [{ do: 'burst', p: 'damla', n: 44, col: ['#cfeaf6', '#ffffff'] }, { do: 'burst', p: 'boncuk', n: 40, col: ['#ffffff', '#ffe27a', '#bfe8ff'], size: .6 }, { do: 'burst', p: 'cam', n: 16 }, { do: 'stain', col: '#a8d0e4', size: 130 }, { do: 'sound', id: 'su', vol: .6 }] })

const davul = it('davul', 'Oyuncak davul', 'Eğlenceli ve sıra dışı', 'ahsap', .9, 5, 'Vurulan yere göre farklı ses verir, derisi yırtılınca sesi boğulur.', [
  pt('ana', [[-68, -30], [68, -30], [68, 52], [-68, 52]], g => { gx(g, 136, '#ff8a7a', '#d8302a', '#7a0c0a'); g.strokeStyle = '#ffd23f'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(-68 + i * 17, i % 2 ? 42 : -18); g.stroke(); for (const y of [-27, 46]) kutu(g, lin(g, -68, 0, 68, 0, '#ffffff', '#ffd23f', '#a87400'), -70, y, 140, 9) }, { ...S, side: 4, thick: 7, cut: '#efc18a', frac: { style: 'grain', k: [3, 3], sub: 1, rough: .5, step: 9, min: 600 } }),
  pt('deri', circ(1, 34).map(([x, y]) => [x * 68, y * 15 - 32] as V), g => { flood(g, rad(g, -10, -36, 4, 76, '#fffaf0', '#f0e2c4', '#c8b088')); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -32, 66, 13.6, 0, 0, 7); g.stroke() }, { ...S, z: 1, thick: 1, mat: 'kagit', cut: '#fffaf0', kg: .05 }),
  pt('yirtik', circ(1, 34).map(([x, y]) => [x * 68, y * 15 - 32] as V), g => { flood(g, '#e4d2ae'); g.fillStyle = '#2a120a'; path(g, [[-40, -34], [-18, -42], [4, -36], [30, -41], [44, -31], [22, -28], [6, -22], [-14, -27]]); g.fill() }, { z: 1, hidden: true, thick: 1, mat: 'kagit', cut: '#fffaf0' }),
  ...[-1, 1].map(s => pt('cub' + s, rr(86, 8, 4), g => { gy(g, 8, '#ffe0b8', '#c98a4b'); disk(g, '#c98a4b', s * 40, 0, 6) }, { tag: 'cubuk', at: [s * 22, -52 - (s > 0 ? 6 : 0)], z: 2, side: 3, thick: 5, cut: '#efc18a', kg: .03, yatma: true })),
], { vurSes: 'davul', hit: [{ do: 'burst', p: 'kiymik', n: 3, size: .6 }], stages: [{ at: .8, acts: [{ do: 'detach', tag: 'cubuk', pop: 1.4 }] }, { at: 2.7, acts: [{ do: 'swap', from: 'deri', to: 'yirtik' }, { do: 'sound', id: 'davulbogu' }, { do: 'sound', id: 'yirt' }] }], end: [{ do: 'sound', id: 'davulbogu' }, { do: 'burst', p: 'kiymik', n: 22 }] })

const roket = it('roket', 'Karton roket', 'Eğlenceli ve sıra dışı', 'karton', .3, 3, 'Fırlatınca uçar, burnu ezilir, kanatları kopar.', [
  pt('ana', rr(54, 118, [0, 0, 4, 4], -27, -40), g => { gx(g, 54, '#ffffff', '#f0ece2', '#aaa294'); kutu(g, '#2f7bff', -27, 40, 54, 14); disk(g, '#2f7bff', 0, -8, 15); disk(g, '#bff0ff', 0, -8, 11); disk(g, '#ffffff', -4, -12, 3.4); yaz(g, 'R-7', 0, 24, 14, '#e0342c') }, { ...S, side: 6, thick: 3, cut: '#e9cfa6', frac: { style: 'split', k: [2, 2], rough: .7, min: 700 } }),
  pt('burun', smooth([[-28, 0], [-20, -28], [0, -56], [20, -28], [28, 0]], 4), g => gx(g, 56, '#ff9a8a', '#e0342c', '#8a100c'), { ...S, at: [0, -40], z: 1, side: 5, thick: 3, cut: '#e9cfa6', kg: .03 }), pt('burun2', smooth([[-30, 0], [-26, -12], [-8, -20], [6, -13], [22, -19], [31, 0]], 3), g => { gx(g, 56, '#ff9a8a', '#c8241c', '#7a0c08'); line(g, 'rgba(90,6,4,.6)', 2, -16, -4, -4, -12, 10, -5) }, { ...S, at: [0, -40], z: 1, side: 5, hidden: true, thick: 3, cut: '#e9cfa6', kg: .03 }),
  ...[-1, 1].map(s => pt('kan' + s, [[s * 25, 34], [s * 56, 66], [s * 56, 88], [s * 25, 74]], g => flood(g, lin(g, s * 25, 30, s * 56, 88, '#ff9a4a', '#ff7a1a', '#a84300')), { ...S, tag: 'kanat', z: -1, side: 5, thick: 4, cut: '#e9cfa6', kg: .02 })), pt('motor', [[-15, 78], [15, 78], [21, 92], [-21, 92]], g => gx(g, 42, '#8b96a2', '#3a424c'), { ...S, z: -1, side: 4, carry: 1 }),
], { cell: 13, davranis: 'roket', onerilen: 'sapan', hit: [{ do: 'dent', dep: 6, sig: 16, push: .9 }], stages: [{ at: .8, acts: [{ do: 'swap', from: 'burun', to: 'burun2' }] }, { at: 1.7, acts: [{ do: 'detach', tag: 'kanat', n: [1, 1], pop: 1 }] }], end: [{ do: 'detach', tag: 'kanat', pop: 1.3 }, { do: 'burst', p: 'lif', n: 14 }, { do: 'burst', p: 'alev', n: 16, col: ['#ffd23f', '#ff7a1a'] }] })

const hP = smooth([[-40, 64], [-46, 30], [-34, 4], [-42, -24], [-30, -54], [0, -66], [30, -54], [42, -24], [34, 4], [46, 30], [40, 64]], 4)
const hamur = (g: G, k: number) => { flood(g, rad(g, -16, -30, 6, 120, ['#ff9ac0', '#8ad8f4', '#ffe08a', '#f0ece2'][k], ['#e0407e', '#2f8dc8', '#e0a020', '#c4beb0'][k], ['#8a1046', '#124a78', '#8a5a00', '#86806f'][k])); const f = rnd(k + 5); for (let i = 0; i < 30; i++) { g.save(); g.translate(-40 + f() * 80, -60 + f() * 120); g.rotate(f() * 6); kutu(g, 'rgba(255,255,255,.12)', -14, -6, 28, 12); g.restore() } for (const x of [-15, 15]) { disk(g, k === 3 ? '#8f8a7c' : '#23272e', x, -26, 6, 8); disk(g, '#ffffff', x - 2, -29, 2) } g.strokeStyle = k === 3 ? '#8f8a7c' : '#23272e'; g.lineWidth = 3; g.beginPath(); g.arc(0, -12, 10, .3, PI - .3); g.stroke() }
const heykel = it('heykel', 'Kâğıt hamuru heykeli', 'Eğlenceli ve sıra dışı', 'karton', .7, 5, 'Katman katman soyulur, içinden gazete parçaları çıkar.', [
  pt('ana', hP, g => { hamur(g, 3); for (let j = 0; j < 14; j++) line(g, 'rgba(60,60,60,.45)', 1.3, -40, -52 + j * 9, 36 - (j * 13) % 26, -52 + j * 9) }, { ...S, thick: 8, cut: '#f0ece2', side: 8, frac: { style: 'star', k: [4, 5], sub: 2, rough: .8, step: 6, min: 400 } }),
  ...[2, 1, 0].map((k, i) => pt('kt' + k, hP, g => hamur(g, k), { tag: 'kt' + k, z: 1 + i, thick: 3, cut: '#f0ece2', side: 8, kg: .05, mat: 'karton', frac: { style: 'star', k: [4, 5], sub: 1, rough: .9, step: 6, min: 300 } })),
], { cell: 12, hit: [{ do: 'burst', p: 'kagit', n: 8, col: ['#f0ece2', '#c4beb0'] }, { do: 'sound', id: 'yirt', vol: .7 }], stages: [{ at: .8, acts: [{ do: 'shatter', tag: 'kt0' }] }, { at: 1.8, acts: [{ do: 'shatter', tag: 'kt1' }] }, { at: 2.8, acts: [{ do: 'shatter', tag: 'kt2' }] }], end: [{ do: 'burst', p: 'kagit', n: 50, col: ['#e2ddd0', '#c4beae', '#ffffff'] }] })

const plajtopu = it('plajtopu', 'Şişme plaj topu', 'Eğlenceli ve sıra dışı', 'lastik', .15, 4, 'Seker, yassılır, delinince havasını kaçırarak sahnede uçar.', [
  pt('ana', circ(68, 46), g => { ['#ff4a4a', '#ffffff', '#ffd23f', '#ffffff', '#2f7bff', '#ffffff'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.moveTo(-14, -20); const a = (i / 6) * 2 * PI, b = ((i + 1) / 6) * 2 * PI; g.quadraticCurveTo(Math.cos(a - .3) * 46, Math.sin(a - .3) * 46, Math.cos(a) * 80, Math.sin(a) * 80); g.lineTo(Math.cos((a + b) / 2) * 96, Math.sin((a + b) / 2) * 96); g.lineTo(Math.cos(b) * 80, Math.sin(b) * 80); g.quadraticCurveTo(Math.cos(b - .3) * 46, Math.sin(b - .3) * 46, -14, -20); g.fill() }); disk(g, '#ffffff', -14, -20, 10); g.fillStyle = rad(g, -26, -32, 6, 118, 'rgba(255,255,255,.35)', 'rgba(255,255,255,0)', 'rgba(0,16,60,.5)'); g.fillRect(-80, -80, 160, 160); disk(g, 'rgba(255,255,255,.8)', -32, -38, 12, 7) }, { ...S }),
], { cell: 12, hava: true, sek: .8, son: 'wreck', onerilen: 'igne', soft: { k: 340, c: 6, give: 34, squash: .4 }, end: [{ do: 'havakac', t: 1.9 }, { do: 'sound', id: 'patla', vol: .4 }] })

const kurmali = it('kurmali', 'Kurmalı oyuncak', 'Eğlenceli ve sıra dışı', 'metal', .5, 4, 'Kurunca yürür, darbede anahtarı fırlar, yayı açılır, dişlileri dökülür.', [
  pt('ana', smooth([[-52, 34], [-60, 4], [-40, -28], [-4, -40], [34, -34], [56, -10], [58, 34]], 4), g => { flood(g, rad(g, -14, -26, 4, 104, '#c8ffb0', '#4ac85a', '#0f6a2c')); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(4, 34, 40, 24, 0, PI, 0); g.fill(); disk(g, '#ffffff', 34, -14, 11); disk(g, '#23272e', 37, -14, 6); disk(g, '#ffffff', 35, -17, 2.4); for (const [x, y] of [[-34, -4], [-18, -20], [-40, 14]]) disk(g, 'rgba(255,240,120,.8)', x, y, 5); g.strokeStyle = '#0f4a20'; g.lineWidth = 3; g.beginPath(); g.arc(46, 4, 12, .6, 2); g.stroke() }, { ...S, side: 14, thick: 5, cut: '#2a8a3c' }),
  ...[-1, 1].map(s => pt('ay' + s, smooth([[-14, -6], [8, -6], [18, 2], [18, 9], [-14, 9]], 3), g => gy(g, 16, '#ffb45a', '#f26405', '#a83c00'), { ...S, tag: 'ayak', at: [s * 26, 40], z: 1, side: 9, thick: 5, cut: '#c24e00', kg: .03 })),
  pt('anahtar', smooth([[-3, 0], [-3, -14], [-22, -18], [-24, -34], [-8, -36], [0, -24], [8, -36], [24, -34], [22, -18], [3, -14], [3, 0]], 3), g => { gy(g, 60, '#fff0b8', '#e0a832', '#7a5008'); disk(g, 'rgba(60,36,0,.8)', -14, -27, 4.6); disk(g, 'rgba(60,36,0,.8)', 14, -27, 4.6) }, { at: [-14, -38], z: -1, side: 4, thick: 5, cut: '#b07c14', kg: .04, para: true }),
  disli('kd0', 14, -10, 4, '#e0a832'), disli('kd1', 10, 14, 10, '#c3cbd3'), disli('kd2', 8, 4, -12, '#d88a3c'),
], { cell: 12, son: 'wreck', davranis: 'yuru', ropes: [{ from: [0, 0], n: 14, seg: 6, w: 6, col: '#c3cbd3', dir: [.4, -1], tur: 'yay', gizli: true, serbest: true }], hit: [{ do: 'dent', dep: 12, sig: 16, push: .9 }, { do: 'sound', id: 'cark' }], stages: [{ at: .9, acts: [{ do: 'detach', tag: 'anahtar', pop: 2 }] }, { at: 1.9, acts: [{ do: 'rope', i: 0 }, { do: 'sound', id: 'yay' }] }, { at: 2.8, acts: [{ do: 'detach', tag: 'disli', n: [1, 1], pop: 1.3 }, { do: 'detach', tag: 'ayak', n: [1, 1], pop: 1 }] }], end: [{ do: 'detach', tag: 'disli', pop: 1.7 }, { do: 'detach', tag: 'ayak', pop: 1.2 }, { do: 'burst', p: 'kivilcim', n: 16 }] })

const cubuk = (id: string, y: number, c: string, n: number): PartDef[] => [pt('mil' + id, rr(214, 5, 2), g => gy(g, 5, '#ffffff', '#8b96a2'), { tag: 'cubuk', at: [0, y], z: 2, mat: 'metal', side: 2, thick: 4, cut: '#8b96a2', kg: .05, yatma: true }), pt('tut' + id, rr(18, 12, 5), g => gy(g, 12, '#59626d', '#15181c'), { tag: 'cubuk', at: [112, y], z: 2.1, mat: 'lastik', side: 3, thick: 5, kg: .02 }), ...Array.from({ length: n }, (_, i) => pt(`pm${id}${i}`, smooth([[-5, -12], [5, -12], [6, 0], [4, 14], [-4, 14], [-6, 0]], 2), g => { flood(g, lin(g, -6, 0, 6, 0, '#ffffff', c, c)); disk(g, '#ffe0c0', 0, -9, 4.4); kutu(g, '#23272e', -6, 8, 12, 7) }, { tag: 'pim', at: [(i - (n - 1) / 2) * (140 / n), y + 1], z: 3, side: 3, thick: 4, cut: c, kg: .01, carry: 0 }))]
const langirt = it('langirt', 'Mini oyuncak langırt', 'Eğlenceli ve sıra dışı', 'ahsap', 2.2, 6, 'Çubukları döner, topu çıkar, renkli pimleri saçılır.', [
  pt('ana', rr(188, 112, 6), g => { wood(g, 188, 112, false, '#b87637', '#8a5222', 19); kutu(g, lin(g, 0, -46, 0, 46, '#3fae5a', '#1f7a3a'), -82, -45, 164, 90, 3); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.strokeRect(-76, -39, 152, 78); line(g, 'rgba(255,255,255,.75)', 2, 0, -39, 0, 39); g.beginPath(); g.arc(0, 0, 15, 0, 7); g.stroke(); kutu(g, '#123018', -82, -13, 6, 26); kutu(g, '#123018', 76, -13, 6, 26) }, { ...S, side: 22, thick: 9, cut: '#c98a4b', frac: { style: 'grain', axis: 0, k: [2, 2], sub: 2, rough: .7, step: 8, min: 1000 } }),
  ...[-78, 78].map((x, i) => pt('ay' + i, rr(15, 44, 2), g => wood(g, 15, 44, true, '#a56a34', '#7d4a1f', 60 + i), { ...S, tag: 'ayak', at: [x, 76], z: -1, side: 8, thick: 7, cut: '#efc18a', kg: .12, yatma: true })),
  ...cubuk('a', -26, '#ff4a4a', 3), ...cubuk('b', 0, '#2f7bff', 4), ...cubuk('c', 26, '#ff4a4a', 3),
  pt('top', circ(6, 14), g => top3(g, 7, '#ffffff', '#f3f0ea', '#9a958a'), { at: [22, 13], z: 4, mat: 'plastik', side: 2, thick: 6, kg: .01, dizilir: true }),
], { hit: [{ do: 'detach', tag: 'pim', n: [1, 2], near: 70, pop: 1.3 }, { do: 'sound', id: 'cark' }, { do: 'burst', p: 'kiymik', n: 4 }], stages: [{ at: .9, acts: [{ do: 'detach', tag: 'top', pop: 2 }] }, { at: 2.8, acts: [{ do: 'detach', tag: 'cubuk', n: [2, 2], near: 500, pop: 1.1 }] }, { at: 3.9, acts: [{ do: 'detach', tag: 'ayak', n: [1, 1], pop: .8 }] }], end: [{ do: 'detach', tag: 'pim', pop: 1.7 }, { do: 'detach', tag: 'cubuk', pop: 1.2 }, { do: 'burst', p: 'kiymik', n: 26 }] })

/** Sıra, istek listesindeki 1-100 numaralarıyla aynı. */
export const ITEMS: ItemDef[] = [
  tabak, bardak, kupa, kavanoz, sise, kase, caydanlik, tuzluk, tost, kap,
  klavye, fare, kumanda, kulaklik, oyunkolu, telefon, hesap, radyo, vantilator, yazici,
  kursun, tukenmez, keceli, defter, kitap, zimba, klasor, tahta, cetvel, kalemlik,
  vazo, cerceve, ayna, lamba, yastik, saksi, tabure, sandalye, sakkutu, saat,
  araba, robot, astronot, ordek, bloklar, yoyo, ucak, ziplayan, kup, topac,
  patpat, koli, poset, zarf, gazete, hediye, yumurtak, kopukamb, bardakk, boru,
  sabun, bulasik, sampuan, deterjan, disfircasi, tarak, sprey, kova, rulo, paspas,
  muz, domates, portakal, karpuz, avokado, cupcake, donut, jolekabi, sandvic, havuc,
  tebesir, kil, ahsapblok, karo, tugla, alci, silgi, sunger, kopukblok, buz,
  pinyata, subalonu, karkure, davul, roket, heykel, jole, plajtopu, kurmali, langirt,
]
export const BYID = new Map(ITEMS.map(d => [d.id, d]))

/** Turuncu top: kütüphanede yok, odaları bağlayan parça. */
export const TOP: ItemDef = {
  id: 'top', ad: 'Stres topu', kategori: 'Oyuncaklar', malzeme: 'lastik', kg: .35, dayanim: 1e9, ses: 'lastik', imza: 'Hep seninle.', son: 'wreck', cell: 9,
  parts: [{ id: 'ana', solid: true, poly: circ(27, 32), draw(g) { flood(g, rad(g, -9, -11, 2, 44, '#ffc48a', [.3, '#ff8a2b'], [.75, '#f26405'], '#a83c00')); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-10, -12, 6.5, 4, -.7, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,190,130,.55)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 22, .5, 1.4); g.stroke() } }],
}
