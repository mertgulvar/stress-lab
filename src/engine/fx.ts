import { lin, rad, rnd, box, line } from './art'
import { GL, hex, rgba, type Tex } from './gl'
import { Rng } from './rng'
import type { G, PKind } from './types'

/* ---- ortak doku: parçacık, leke, gölge, araç çizimleri ---- */
export interface Spr { x: number; y: number; w: number; h: number; ax: number; ay: number }
const K = 2 // çizim yoğunluğu
const DRAW: Record<string, [number, number, number, number, (g: G) => void]> = {
  yumusak: [64, 64, 32, 32, g => { g.fillStyle = rad(g, 32, 32, 0, 32, 'rgba(255,255,255,1)', [.45, 'rgba(255,255,255,.55)'], 'rgba(255,255,255,0)'); g.fillRect(0, 0, 64, 64) }],
  toz: [48, 48, 24, 24, g => { const f = rnd(4); for (let i = 0; i < 12; i++) { const x = 24 + (f() - .5) * 24, y = 24 + (f() - .5) * 22; g.fillStyle = rad(g, x, y, 0, 11, 'rgba(255,255,255,.5)', 'rgba(255,255,255,0)'); g.fillRect(0, 0, 48, 48) } }],
  daire: [24, 24, 12, 12, g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(12, 12, 10, 0, 7); g.fill() }],
  damla: [24, 24, 12, 12, g => { g.fillStyle = rad(g, 9, 9, 1, 13, '#ffffff', '#e2e2e2', '#a6a6a6'); g.beginPath(); g.arc(12, 12, 10, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(8.5, 8, 2.6, 0, 7); g.fill() }],
  kiymik: [44, 10, 22, 5, g => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(1, 5); g.lineTo(14, 1.4); g.lineTo(38, 3); g.lineTo(43, 5.4); g.lineTo(30, 8.4); g.lineTo(8, 7.6); g.fill(); line(g, 'rgba(0,0,0,.25)', 1, 6, 6, 34, 6.6) }],
  kirinti: [18, 18, 9, 9, g => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(4, 3); g.lineTo(12, 1.6); g.lineTo(16.5, 8); g.lineTo(13, 15); g.lineTo(5, 16); g.lineTo(1.6, 9); g.fill(); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.moveTo(16.5, 8); g.lineTo(13, 15); g.lineTo(5, 16); g.lineTo(9, 10); g.fill() }],
  cam: [22, 18, 11, 9, g => { g.fillStyle = lin(g, 0, 0, 22, 18, '#ffffff', 'rgba(220,255,250,.45)'); g.beginPath(); g.moveTo(2, 14); g.lineTo(9, 1.5); g.lineTo(20, 11); g.fill(); line(g, '#fff', 1.2, 2, 14, 9, 1.5) }],
  cekirdek: [16, 12, 8, 6, g => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(1, 6); g.quadraticCurveTo(7, -1.5, 14, 4); g.quadraticCurveTo(16, 6, 14, 8); g.quadraticCurveTo(7, 13, 1, 6); g.fill(); line(g, 'rgba(120,70,0,.4)', 1, 5, 6.4, 11, 6.4) }],
  tuy: [54, 22, 27, 11, g => { g.fillStyle = lin(g, 0, 0, 0, 22, '#ffffff', '#d5d2cc'); g.beginPath(); g.moveTo(3, 13); g.bezierCurveTo(12, 1, 34, -2, 51, 9); g.bezierCurveTo(40, 22, 18, 22, 3, 13); g.fill(); line(g, '#b7b1a6', 1.1, 1, 14, 14, 12, 34, 9.6, 49, 9.4); g.strokeStyle = 'rgba(150,145,135,.5)'; g.lineWidth = .7; for (let i = 0; i < 11; i++) { g.beginPath(); g.moveTo(10 + i * 3.4, 12.6 - i * .3); g.lineTo(15 + i * 3.4, 4.6 + (i > 7 ? 1.6 : 0)); g.moveTo(10 + i * 3.4, 12.6 - i * .3); g.lineTo(15 + i * 3.4, 18.6 - (i > 7 ? 2 : 0)); g.stroke() } }],
  kagit: [22, 18, 11, 9, g => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(2, 3); g.lineTo(9, 1.5); g.lineTo(20, 4); g.lineTo(19, 15); g.lineTo(8, 16.5); g.lineTo(1.5, 13); g.fill(); g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.moveTo(9, 1.5); g.lineTo(20, 4); g.lineTo(19, 15); g.fill() }],
  lif: [22, 8, 11, 4, g => { g.strokeStyle = '#fff'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(2, 5); g.quadraticCurveTo(8, 0, 13, 4); g.quadraticCurveTo(17, 7, 20, 3); g.stroke() }],
  kivilcim: [40, 8, 20, 4, g => { g.fillStyle = lin(g, 0, 0, 40, 0, 'rgba(255,255,255,0)', 'rgba(255,255,255,1)'); g.beginPath(); g.moveTo(0, 4); g.lineTo(34, 1); g.arc(35, 4, 3, -1.57, 1.57); g.fill() }],
  kopuk: [26, 26, 13, 13, g => { g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(13, 13, 11, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.4; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(9, 9, 2.4, 0, 7); g.fill() }],
  cizgi: [36, 10, 0, 5, g => { g.fillStyle = '#fff'; box(g, 1, 1, 34, 8, 4); g.fill() }],
  halka: [96, 96, 48, 48, g => { g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.arc(48, 48, 43, 0, 7); g.stroke() }],
  ...Object.fromEntries([1, 2, 3].map(k => ['leke' + k, [120, 90, 60, 45, (g: G) => { const f = rnd(k * 31); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * 6.2832, r = 30 + Math.sin(a * 3 + k) * 4 + Math.sin(a * 7 + k * 2) * 3; g.lineTo(60 + Math.cos(a) * r * 1.25, 45 + Math.sin(a) * r * .8) } g.fill(); for (let i = 0; i < 16; i++) { const a = f() * 6.28, r = 34 + f() * 14; g.beginPath(); g.ellipse(60 + Math.cos(a) * r * 1.1, 45 + Math.sin(a) * r * .8, 1 + f() * 4.4, .8 + f() * 3, 0, 0, 7); g.fill() } g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.ellipse(62, 49, 32, 18, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(44, 34, 9, 3, -.3, 0, 7); g.fill() }]])) as Record<string, [number, number, number, number, (g: G) => void]>,
  boncuk: [14, 14, 7, 7, g => { g.fillStyle = rad(g, 5, 4, .5, 8, '#ffffff', '#e8edf2', '#b3bcc8'); g.beginPath(); g.arc(7, 7, 5.5, 0, 7); g.fill() }],
  tel: [20, 12, 10, 6, g => { g.strokeStyle = '#fff'; g.lineWidth = 2.2; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(3, 10); g.lineTo(3, 3); g.lineTo(17, 3); g.lineTo(17, 10); g.stroke() }],
  seker: [34, 18, 17, 9, g => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(10, 9); g.lineTo(1, 2); g.lineTo(4, 9); g.lineTo(1, 16); g.closePath(); g.fill(); g.beginPath(); g.moveTo(24, 9); g.lineTo(33, 2); g.lineTo(30, 9); g.lineTo(33, 16); g.closePath(); g.fill(); g.beginPath(); g.ellipse(17, 9, 9, 7, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.ellipse(18, 11, 8, 5, 0, 0, 3.1); g.fill(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2; g.beginPath(); g.arc(17, 9, 5, 3.5, 5); g.stroke() }],
  alev: [26, 26, 13, 13, g => { g.fillStyle = rad(g, 13, 13, 1, 12, '#ffffff', [.4, 'rgba(255,255,255,.85)'], 'rgba(255,255,255,0)'); g.fillRect(0, 0, 26, 26) }],
  cene: [96, 104, 4, 52, g => { g.fillStyle = lin(g, 0, 0, 0, 104, '#e4eaf0', [.4, '#8d98a4'], '#3b434d'); box(g, 4, 4, 34, 96, 6); g.fill(); g.save(); box(g, 4, 4, 11, 96, 4); g.clip(); g.fillStyle = '#17191d'; g.fillRect(0, 0, 20, 104); g.fillStyle = '#ff7a1a'; for (let i = -1; i < 9; i++) { g.beginPath(); g.moveTo(4, i * 16); g.lineTo(15, i * 16 + 8); g.lineTo(15, i * 16 + 16); g.lineTo(4, i * 16 + 8); g.fill() } g.restore(); g.fillStyle = lin(g, 0, 34, 0, 70, '#f4f7fa', '#7f8a95', '#39414b'); box(g, 36, 34, 58, 36, 5); g.fill(); line(g, 'rgba(255,255,255,.8)', 2, 20, 9, 34, 9); for (const y of [18, 86]) { g.fillStyle = '#39404a'; g.beginPath(); g.arc(27, y, 4.4, 0, 7); g.fill() } }],
  mil: [40, 26, 20, 13, g => { g.fillStyle = lin(g, 0, 0, 0, 26, '#69737f', [.3, '#f2f6f9'], [.55, '#a4aeb9'], '#353c45'); g.fillRect(0, 0, 40, 26); for (let i = 0; i < 5; i++) line(g, 'rgba(30,36,44,.35)', 1.6, i * 8 + 1, 0, i * 8 + 5, 26) }],
  catal: [110, 150, 55, 44, g => { g.lineCap = 'round'; g.lineJoin = 'round'; for (const [c, w, o] of [['#6b3d16', 17, 2], ['#c4833f', 13, 0], ['#f0bd7e', 4, -3]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(15 + o, 14); g.quadraticCurveTo(16 + o, 74, 55 + o, 80); g.quadraticCurveTo(94 + o, 74, 95 + o, 14); g.moveTo(55 + o, 80); g.lineTo(55 + o, 140); g.stroke() } }],
  namlu: [120, 70, 30, 38, g => { g.fillStyle = lin(g, 0, 12, 0, 60, '#8fc4ff', [.35, '#2f7bff'], '#0b2f86'); g.beginPath(); g.moveTo(14, 20); g.lineTo(100, 13); g.lineTo(100, 59); g.lineTo(14, 54); g.quadraticCurveTo(-2, 37, 14, 20); g.fill(); g.fillStyle = '#ff7a1a'; box(g, 96, 9, 15, 54, 4); g.fill(); g.fillStyle = '#0c1020'; box(g, 107, 14, 6, 44, 3); g.fill(); g.fillStyle = '#ff7a1a'; g.fillRect(44, 17, 8, 40); g.fillStyle = 'rgba(255,255,255,.6)'; box(g, 20, 23, 70, 5, 3); g.fill(); g.fillStyle = lin(g, 0, 26, 0, 52, '#dfe6ec', '#5b6570'); g.beginPath(); g.arc(30, 38, 11, 0, 7); g.fill() }],
  spreyk: [64, 124, 8, 12, g => { g.fillStyle = '#f3f0ea'; box(g, 14, 4, 24, 16, 4); g.fill(); g.fillStyle = '#17191d'; g.fillRect(12, 9, 4, 5); g.fillStyle = lin(g, 6, 0, 58, 0, '#ffffff', [.25, '#c9d1da'], '#6f7a86'); g.beginPath(); g.moveTo(14, 20); g.lineTo(42, 20); g.quadraticCurveTo(56, 24, 56, 38); g.lineTo(56, 118); g.quadraticCurveTo(32, 124, 6, 118); g.lineTo(6, 38); g.quadraticCurveTo(6, 24, 14, 20); g.fill(); ['#ff7a1a', '#ff3d7f', '#8b5cf6', '#2f7bff', '#1ec8c0'].forEach((c, i) => { g.fillStyle = c; g.fillRect(6, 48 + i * 10, 50, 10) }); g.fillStyle = 'rgba(255,255,255,.5)'; box(g, 11, 34, 6, 78, 3); g.fill() }],
  yogurucu: [112, 74, 56, 40, g => { g.fillStyle = lin(g, 0, 26, 0, 72, '#ff9ac0', '#f2407e', '#9a1049'); g.beginPath(); g.moveTo(6, 40); g.bezierCurveTo(6, 22, 106, 22, 106, 40); g.bezierCurveTo(106, 62, 84, 70, 56, 70); g.bezierCurveTo(28, 70, 6, 62, 6, 40); g.fill(); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(120,8,54,.34)'; g.beginPath(); g.ellipse(24 + i * 21, 58, 7, 8, 0, 0, 7); g.fill() } g.fillStyle = lin(g, 0, 2, 0, 30, '#59616c', '#17191d'); box(g, 32, 4, 48, 24, 11); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(36, 34, 20, 4, -.05, 0, 7); g.fill() }],
  pense: [120, 62, 6, 31, g => { for (const s of [-1, 1]) { g.save(); g.translate(0, 31); g.scale(1, s); g.fillStyle = lin(g, 0, -14, 0, 2, '#f3f6f9', '#8b96a2'); g.beginPath(); g.moveTo(2, -1); g.lineTo(6, -9); g.quadraticCurveTo(30, -17, 46, -9); g.lineTo(50, 2); g.lineTo(2, 0); g.fill(); g.strokeStyle = s < 0 ? '#ff7a1a' : '#d85a08'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(50, -3); g.quadraticCurveTo(80, -20, 112, -17); g.stroke(); for (let i = 0; i < 5; i++) line(g, 'rgba(40,48,58,.6)', 1.2, 7 + i * 5, -4, 7 + i * 5, 0); g.restore() } g.fillStyle = '#4a535e'; g.beginPath(); g.arc(48, 31, 6, 0, 7); g.fill() }],
  ignes: [74, 74, 2, 72, g => { g.save(); g.translate(2, 72); g.rotate(-.785); g.fillStyle = lin(g, 0, -3, 0, 3, '#ffffff', '#8c97a3'); g.beginPath(); g.moveTo(0, 0); g.lineTo(46, -2.4); g.lineTo(46, 2.4); g.fill(); g.fillStyle = rad(g, 54, -4, 1, 16, '#ff9ac0', '#ff3d7f', '#9a1049'); g.beginPath(); g.arc(58, 0, 14, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(53, -6, 4, 2.4, -.4, 0, 7); g.fill(); g.restore() }],
  // araçlar: tutma yeri sağda, vuran yüz altta. (ax, ay) temas noktası
  cekic: [230, 110, 34, 104, g => {
    g.fillStyle = lin(g, 0, 40, 0, 60, '#f0bd7e', '#c4833f', '#7f4a1c'); g.beginPath(); g.moveTo(50, 42); g.lineTo(150, 40); g.quadraticCurveTo(200, 36, 224, 40); g.quadraticCurveTo(230, 50, 224, 61); g.quadraticCurveTo(200, 64, 150, 60); g.lineTo(50, 58); g.fill()
    g.fillStyle = '#ff7a1a'; g.beginPath(); g.moveTo(168, 38.6); g.quadraticCurveTo(204, 36, 224, 40); g.quadraticCurveTo(230, 50, 224, 61); g.quadraticCurveTo(204, 64, 168, 61); g.fill(); for (let i = 0; i < 5; i++) line(g, 'rgba(110,40,0,.45)', 2, 178 + i * 9, 41, 178 + i * 9, 59); line(g, 'rgba(255,255,255,.5)', 2, 60, 44.5, 160, 43)
    g.fillStyle = lin(g, 6, 0, 62, 0, '#e9b06a', [.3, '#c98a4b'], '#7d4a1f'); box(g, 6, 8, 56, 94, 9); g.fill(); for (let i = 0; i < 9; i++) line(g, 'rgba(90,46,14,.3)', 1, 10 + i * 6, 12, 11 + i * 6, 98)
    g.fillStyle = 'rgba(255,236,204,.6)'; box(g, 11, 14, 7, 78, 4); g.fill(); g.fillStyle = 'rgba(70,34,8,.55)'; box(g, 5, 20, 58, 6, 2); g.fill(); box(g, 5, 84, 58, 6, 2); g.fill()
  }],
  tokmak: [320, 176, 62, 168, g => {
    g.fillStyle = lin(g, 0, 74, 0, 100, '#e7b273', '#a9682f', '#6b3d16'); box(g, 80, 74, 234, 26, 11); g.fill(); g.fillStyle = '#23262c'; box(g, 246, 72, 70, 30, 13); g.fill(); for (let i = 0; i < 6; i++) line(g, 'rgba(255,255,255,.16)', 2, 256 + i * 9, 76, 256 + i * 9, 98)
    g.fillStyle = lin(g, 6, 0, 118, 0, '#f4f7fa', [.18, '#aab4bf'], [.6, '#69737f'], '#2f363f'); box(g, 8, 12, 108, 156, 14); g.fill(); g.fillStyle = '#ff7a1a'; g.fillRect(8, 58, 108, 9); g.fillRect(8, 112, 108, 9); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(70, 12, 46, 156); g.fillStyle = 'rgba(255,255,255,.75)'; box(g, 17, 22, 9, 134, 5); g.fill(); line(g, 'rgba(0,0,0,.5)', 3, 14, 165, 110, 165)
  }],
  lastik: [230, 100, 36, 94, g => {
    g.fillStyle = lin(g, 0, 40, 0, 60, '#ffe08c', '#e9b01f', '#a87206'); box(g, 60, 41, 164, 18, 9); g.fill(); line(g, 'rgba(255,255,255,.7)', 2, 72, 45, 210, 45)
    g.fillStyle = lin(g, 4, 0, 68, 0, '#5a6069', [.3, '#33373e'], '#121417'); box(g, 4, 6, 64, 88, 20); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; box(g, 11, 18, 7, 58, 4); g.fill()
  }],
  presk: [210, 66, 105, 64, g => {
    g.fillStyle = lin(g, 0, 0, 210, 0, '#8d97a2', [.2, '#eef2f6'], [.6, '#8a949f'], '#454d57'); box(g, 60, 0, 90, 30, 6); g.fill(); g.fillStyle = lin(g, 0, 22, 0, 64, '#c9d1d9', '#76808b', '#363d46'); box(g, 3, 22, 204, 42, 7); g.fill()
    g.save(); box(g, 3, 47, 204, 12, 0); g.clip(); g.fillStyle = '#17191d'; g.fillRect(0, 47, 210, 12); g.fillStyle = '#ff7a1a'; for (let i = -1; i < 12; i++) { g.beginPath(); g.moveTo(i * 20, 59); g.lineTo(i * 20 + 10, 59); g.lineTo(i * 20 + 20, 47); g.lineTo(i * 20 + 10, 47); g.fill() } g.restore()
    line(g, 'rgba(255,255,255,.8)', 2, 9, 25, 200, 25); for (const x of [16, 194]) { g.fillStyle = '#39404a'; g.beginPath(); g.arc(x, 36, 4.6, 0, 7); g.fill(); line(g, 'rgba(255,255,255,.4)', 1.4, x - 3, 34, x + 3, 38) }
  }],
  presm: [46, 40, 23, 40, g => { g.fillStyle = lin(g, 0, 0, 46, 0, '#59626d', [.25, '#f6f9fb'], [.5, '#a9b3bd'], '#3a414a'); g.fillRect(0, 0, 46, 40) }],
  kesici: [120, 60, 4, 56, g => {
    g.save(); g.translate(4, 56); g.rotate(-.42); g.fillStyle = lin(g, 0, -14, 0, 2, '#ffffff', '#aab4be'); g.beginPath(); g.moveTo(0, 0); g.lineTo(14, -13); g.lineTo(48, -13); g.lineTo(48, 0); g.fill(); for (let i = 0; i < 3; i++) line(g, 'rgba(60,70,80,.5)', 1, 18 + i * 10, -13, 13 + i * 10, 0)
    g.fillStyle = lin(g, 0, -18, 0, 5, '#ffa25c', '#ef6a0c', '#9c3d00'); box(g, 42, -18, 74, 22, 7); g.fill(); g.fillStyle = '#23262c'; box(g, 54, -13, 34, 6, 3); g.fill(); line(g, 'rgba(255,255,255,.6)', 1.6, 50, -15.5, 108, -15.5); g.restore()
  }],
}
let sheet: { cv: HTMLCanvasElement; map: Record<string, Spr> } | null = null
export function fxSheet() {
  if (sheet) return sheet
  const W = 1024, map: Record<string, Spr> = {}; let x = 8, y = 8, row = 0; const list = Object.entries(DRAW).sort((a, b) => b[1][1] - a[1][1])
  for (const [k, [w, h, ax, ay]] of list) { if (x + w * K + 4 > W) { x = 4; y += row + 6; row = 0 } map[k] = { x, y, w: w * K, h: h * K, ax: ax * K, ay: ay * K }; x += w * K + 6; row = Math.max(row, h * K) }
  const cv = document.createElement('canvas'); cv.width = W; cv.height = y + row + 6; const g = cv.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, 4, 4)
  for (const [k, d] of list) { const s = map[k]; g.save(); g.beginPath(); g.rect(s.x, s.y, s.w, s.h); g.clip(); g.translate(s.x, s.y); g.scale(K, K); d[4](g); g.restore() }
  return (sheet = { cv, map })
}
/** Ölçekli, dönebilen sprite; (x,y) bağlama noktası. */
export function spr(gl: GL, n: string, x: number, y: number, a: number, sx: number, sy: number, mul: number, add = 0) {
  const s = sheet!.map[n], c = Math.cos(a), i = Math.sin(a), dx = (s.w / 2 - s.ax) / K * sx, dy = (s.h / 2 - s.ay) / K * sy
  gl.quad(x + dx * c - dy * i, y + dx * i + dy * c, (s.w / K) * sx, (s.h / K) * sy, a, s.x, s.y, s.w, s.h, mul, add)
}

/* ---- parçacıklar ---- */
interface PSpec { g: number; drag: number; bounce: number; size: [number, number]; rest: number; spin: number; align?: boolean; sway?: number; add?: number; spr?: string; life?: number }
const SPEC: Record<PKind, PSpec> = {
  toz: { g: -14, drag: 4.2, bounce: 0, size: [16, 40], rest: 0, spin: .6, life: .7 },
  kiymik: { g: 1500, drag: .6, bounce: .28, size: [.35, 1], rest: 14, spin: 16 },
  kirinti: { g: 1600, drag: .5, bounce: .3, size: [.28, .75], rest: 14, spin: 14 },
  cam: { g: 1600, drag: .4, bounce: .34, size: [.3, .8], rest: 14, spin: 18 },
  cekirdek: { g: 1500, drag: .8, bounce: .2, size: [.5, .8], rest: 14, spin: 10 },
  kagit: { g: 420, drag: 3, bounce: 0, size: [.5, 1.1], rest: 16, spin: 5, sway: 130 },
  lif: { g: 700, drag: 2.4, bounce: 0, size: [.4, .9], rest: 12, spin: 7, sway: 60 },
  tuy: { g: 170, drag: 3.1, bounce: 0, size: [.42, .95], rest: 22, spin: 2.2, sway: 210 },
  kivilcim: { g: 1100, drag: 1, bounce: .5, size: [.35, .9], rest: 0, spin: 0, align: true, life: .45 },
  damla: { g: 1700, drag: .3, bounce: 0, size: [.25, .8], rest: 0, spin: 0, align: true },
  kopuk: { g: -30, drag: 2.5, bounce: .2, size: [.3, 1], rest: 3, spin: 1, sway: 40, life: 2.6 },
  boncuk: { g: 520, drag: 2.2, bounce: .55, size: [.5, .95], rest: 14, spin: 3 },
  tel: { g: 1700, drag: .3, bounce: .4, size: [.55, .8], rest: 14, spin: 22 },
  seker: { g: 1600, drag: .3, bounce: .36, size: [.6, .85], rest: 24, spin: 9 },
  alev: { g: -260, drag: 2.6, bounce: 0, size: [.7, 1.5], rest: 0, spin: 2, life: .34 },
}
interface P { k: PKind; x: number; y: number; vx: number; vy: number; a: number; w: number; s: number; d: number; t: number; rest: boolean; rt: number; mul: number; ph: number; sweep: number; bekle?: number }
export interface Stain { x: number; y: number; s: number; a: number; col: string; k: number; t: number; sweep: number }
export class Fx {
  ps: P[] = []; stains: Stain[] = []; ticks: { x: number; y: number; a: number; r: number; l: number; t: number; mul: number }[] = []; rings: { x: number; y: number; t: number; r: number; mul: number }[] = []
  max = 420; amount = 1
  constructor(private rng: Rng, private floorDrop: (x: number, y: number, v: number, col: number) => void) { fxSheet() }
  burst(k: PKind, n: number, x: number, y: number, o: { speed?: number; dx?: number; dy?: number; spread?: number; up?: number; col?: string[]; size?: number; r?: number } = {}) {
    const R = this.rng, S = SPEC[k]; n = Math.round(n * this.amount + R.f() * .5)
    for (let i = 0; i < n; i++) {
      if (this.ps.length >= this.max) { const j = this.ps.findIndex(p => p.rest && !p.sweep); if (j >= 0) this.ps[j].sweep = .001; if (this.ps.length > this.max * 1.25) return }
      const a = R.r(0, 6.283), v = R.r(60, 420) * (o.speed ?? 1) * (k === 'toz' ? .4 : 1), sp = o.spread ?? 1, col = R.pick(o.col ?? ['#ffffff'])
      this.ps.push({ k, x: x + R.r(-1, 1) * (o.r ?? 10), y: y + R.r(-1, 1) * (o.r ?? 10), vx: Math.cos(a) * v * sp + (o.dx ?? 0) * v, vy: Math.sin(a) * v * .8 + (o.dy ?? 0) * v - (o.up ?? .55) * R.r(80, 380), a: R.r(0, 6.28), w: R.r(-1, 1) * S.spin, s: R.r(S.size[0], S.size[1]) * (o.size ?? 1), d: R.r(-1, 1), t: 0, rest: false, rt: 0, mul: hex(col), ph: R.r(0, 6.28), sweep: 0 })
    }
  }
  private itme(k: PKind, x: number, y: number, vx: number, vy: number, col: string, s: number): P { const R = this.rng, S = SPEC[k], p: P = { k, x, y, vx, vy, a: R.r(0, 6.28), w: R.r(-1, 1) * S.spin, s: R.r(S.size[0], S.size[1]) * s, d: R.r(-1, 1), t: 0, rest: false, rt: 0, mul: hex(col), ph: R.r(0, 6.28), sweep: 0 }; if (this.ps.length < this.max * 1.2) this.ps.push(p); return p }
  yolla(k: PKind, x: number, y: number, vx: number, vy: number, col: string, s: number) { this.itme(k, x, y, vx, vy, col, s) }
  /** Bir an asılı kalan su. */
  su(x: number, y: number, bekle: number, col: string) { const p = this.itme('damla', x, y, this.rng.r(-26, 26), this.rng.r(-10, 30), col, 1.5); p.bekle = bekle }
  cizik(x: number, d: number, col: string) { if (this.izler.length > 900) this.izler.splice(0, 60); this.izler.push({ x: x + this.rng.r(-.6, .6), y: d * 22 + 3 + this.rng.r(-1, 1), col: hex(col, .85), sweep: 0 }) }
  izler: { x: number; y: number; col: number; sweep: number }[] = []; duvar: { x: number; y: number; s: number; a: number; col: number; k: number; sweep: number }[] = []
  duvarla(x: number, y: number, s: number, col: string) { if (this.duvar.length > 130) { const q = this.duvar.find(d => !d.sweep); if (q) q.sweep = .001 } this.duvar.push({ x, y, s, a: this.rng.r(0, 6.28), col: hex(col, .94), k: this.rng.i(1, 3), sweep: 0 }) }
  drawDuvar(gl: GL) { for (const d of this.duvar) spr(gl, 'leke' + d.k, d.x, d.y, d.a, d.s, d.s * 1.2, d.col) }
  /** Darbe çizgileri: noktadan dışarı fırlayıp kısalan kısa çubuklar. */
  impact(x: number, y: number, p: number, col: string) { const R = this.rng, n = Math.round(6 + p * 4), b = R.r(0, 6); for (let i = 0; i < n; i++) this.ticks.push({ x, y, a: b + (i / n) * 6.283 + R.r(-.2, .2), r: 24 + p * 11, l: R.r(14, 30) * (.7 + p * .4), t: 0, mul: hex(i % 3 ? col : '#ffffff') }) }
  stain(x: number, d: number, size: number, col: string) { if (this.stains.length > 26) { const s = this.stains.find(q => !q.sweep); if (s) s.sweep = .001 } this.stains.push({ x, y: d * 22 + 4, s: size / 60, a: this.rng.r(-.12, .12), col, k: this.rng.i(1, 3), t: 0, sweep: 0 }) }
  step(dt: number) {
    for (const p of this.ps) {
      const S = SPEC[p.k]; if (p.bekle && p.bekle > 0) { p.bekle -= dt; p.x += p.vx * dt * .25; continue } p.t += dt
      if (p.sweep) { p.sweep += dt; p.y += (200 + p.sweep * 1500) * dt; continue }
      if (p.rest) { p.rt += dt; if (p.rt > S.rest) p.sweep = .001; continue }
      const q = Math.exp(-S.drag * dt); p.vx *= q; p.vy = p.vy * q + S.g * dt; if (S.sway) p.vx += Math.cos(p.t * 3.1 + p.ph) * S.sway * dt * 2.6
      p.x += p.vx * dt; p.y += p.vy * dt; p.a = S.align ? Math.atan2(p.vy, p.vx) : p.a + (S.sway ? Math.cos(p.t * 3.1 + p.ph) * 1.5 * dt : p.w * dt)
      const fl = p.d * 24
      if (p.y > fl && p.vy > 0) {
        if (p.k === 'damla') { this.floorDrop(p.x, p.d, p.s, p.mul); p.t = 1e9; continue }
        p.y = fl; if (p.vy > 130 && S.bounce) { p.vy *= -S.bounce; p.vx *= .6; p.w *= .6 } else { p.rest = true; p.vx = p.vy = 0; if (!S.rest) p.t = 1e9 }
      }
    }
    this.ps = this.ps.filter(p => p.y < 260 && p.t < (SPEC[p.k].life ?? 1e8))
    for (const s of this.stains) { s.t += dt; if (s.sweep) { s.sweep += dt; s.y += (120 + s.sweep * 1400) * dt } } this.stains = this.stains.filter(s => s.y < 260)
    for (const l of [this.izler, this.duvar]) for (const s of l) if (s.sweep) { s.sweep += dt; s.y += (120 + s.sweep * 1500) * dt }
    if (this.izler.length && this.izler[0].y > 260) this.izler = this.izler.filter(s => s.y < 260); if (this.duvar.length) this.duvar = this.duvar.filter(s => s.y < 260)
    for (const k of this.ticks) k.t += dt; this.ticks = this.ticks.filter(k => k.t < .2); for (const r of this.rings) r.t += dt; this.rings = this.rings.filter(r => r.t < .28)
  }
  sweepAll(R: Rng) { for (const p of this.ps) if (!p.sweep) p.sweep = .001 + R.f() * .01; for (const s of [...this.stains, ...this.izler, ...this.duvar]) if (!s.sweep) s.sweep = .001 }
  drawStains(gl: GL) { for (const s of this.izler) spr(gl, 'daire', s.x, s.y, 0, .24, .13, s.col); for (const s of this.stains) { const g = Math.min(1, s.t / .1), k = s.s * (.55 + .45 * (1 - (1 - g) ** 3)); spr(gl, 'leke' + s.k, s.x, s.y, s.a, k, k * .34, hex(s.col, .92)) } }
  draw(gl: GL, front: boolean) {
    for (const p of this.ps) {
      if ((p.d > .1) !== front) continue
      const S = SPEC[p.k], life = S.life; let s = p.s
      if (life) s *= p.k === 'toz' ? (.4 + p.t / life) / 40 : 1 - p.t / life
      if (p.k === 'toz') { const f = 1 - p.t / life!; spr(gl, 'toz', p.x, p.y, p.a, s * 1.3, s * 1.3, (p.mul & 0xffffff) | ((Math.round(f * f * 120) & 255) << 24) >>> 0); continue }
      if (p.k === 'damla') { const v = Math.min(1.1, Math.hypot(p.vx, p.vy) / 900); spr(gl, 'damla', p.x, p.y, p.a, s * (1 + v), s * (1 - v * .4), p.mul); continue }
      const flip = p.rest ? .55 : S.align ? 1 : .45 + .55 * Math.abs(Math.sin(p.t * (S.sway ? 4 : 13) + p.ph))
      spr(gl, p.k, p.x, p.y, p.rest ? Math.sin(p.a) * .32 : p.a, s, s * flip, p.mul, p.k === 'cam' && flip > .93 ? rgba(1, 1, 1, .9) : p.k === 'kivilcim' ? rgba(1, .72, .3, .6) : 0)
    }
  }
  drawTop(gl: GL) {
    for (const k of this.ticks) { const u = k.t / .2, o = 1 - (1 - u) ** 3, r = k.r + o * k.l * 2.4, l = k.l * (1 - u) * 1.3; spr(gl, 'cizgi', k.x + Math.cos(k.a) * r, k.y + Math.sin(k.a) * r, k.a, l / 34, .5 * (1 - u * .4), k.mul) }
    for (const r of this.rings) { const u = r.t / .28, o = 1 - (1 - u) ** 3; const s = (r.r * o) / 43; spr(gl, 'halka', r.x, r.y, 0, s, s * .3, (r.mul & 0xffffff) | ((Math.round((1 - u) * 200) & 255) << 24) >>> 0) }
  }
}
export type { Tex }
