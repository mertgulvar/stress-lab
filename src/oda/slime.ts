import { audio, clamp, pan, type Ortam, type Oyuncak, type Pt, type Yap } from './cekirdek'
import { vibrate } from '../state/store'
import { hex, type V3 } from './gl3'
import { Gpu, Leke, ORT, type Hedef } from './gpu'
/* Slime: yüzlerce damla birbirini çeker, çok yaklaşınca iter. Çekince incelir, kopar; değince kendiliğinden birleşir. */
export interface Akar { h: number; k: number; kn: number; r0: number; visk: number; surt: number }
export class Damlalar {
  x: Float32Array; y: Float32Array; vx: Float32Array; vy: Float32Array; ox: Float32Array; oy: Float32Array; ro: Float32Array; ren: Float32Array; n = 0; private bas = new Int32Array(4096); private son: Int32Array; A = new Int32Array(40000); B = new Int32Array(40000); Q = new Float32Array(40000); cift = 0
  constructor(public max: number, public a: Akar) { const f = () => new Float32Array(max); this.x = f(); this.y = f(); this.vx = f(); this.vy = f(); this.ox = f(); this.oy = f(); this.ro = f(); this.ren = new Float32Array(max * 3); this.son = new Int32Array(max) }
  ekle(x: number, y: number, c: V3) { if (this.n >= this.max) return; const i = this.n++; this.x[i] = this.ox[i] = x; this.y[i] = this.oy[i] = y; this.vx[i] = this.vy[i] = 0; this.ren.set(c, i * 3) }
  /** kuvvet: hıza eklenir. carp: konumu sınırlar */
  step(dt: number, kuvvet: (i: number, dt: number) => void, carp: (i: number) => void) {
    const { x, y, vx, vy, ox, oy, ro, ren, A, B, Q, n } = this, { h, k, kn, r0, visk, surt } = this.a, ih = 1 / h
    const cift = () => { const b = this.bas; b.fill(-1); let c = 0; for (let i = 0; i < n; i++) { const gx = Math.floor(x[i] * ih) + 512, gy = Math.floor(y[i] * ih) + 512; for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) { let j = b[((gx + q) * 73 + (gy + w) * 1511) & 4095]; while (j >= 0) { const dx = x[j] - x[i], dy = y[j] - y[i], d = dx * dx + dy * dy; if (d < h * h && c < 40000) { A[c] = i; B[c] = j; Q[c++] = Math.sqrt(d) * ih } j = this.son[j] } } const g = (gx * 73 + gy * 1511) & 4095; this.son[i] = b[g]; b[g] = i } this.cift = c }
    cift(); const C = this.cift
    for (let c = 0; c < C; c++) { const i = A[c], j = B[c], q = Q[c], w = Math.min(.48, visk * (1 - q) * dt), dx = (vx[j] - vx[i]) * w, dy = (vy[j] - vy[i]) * w; vx[i] += dx; vy[i] += dy; vx[j] -= dx; vy[j] -= dy; const m = .16 * dt * (1 - q); for (let e = 0; e < 3; e++) { const d = (ren[j * 3 + e] - ren[i * 3 + e]) * m; ren[i * 3 + e] += d; ren[j * 3 + e] -= d } }
    const ks = Math.exp(-surt * dt); for (let i = 0; i < n; i++) { kuvvet(i, dt); vx[i] *= ks; vy[i] *= ks; ox[i] = x[i]; oy[i] = y[i]; x[i] += vx[i] * dt; y[i] += vy[i] * dt; ro[i] = 0 }
    const nr = this.ox2; nr.fill(0, 0, n); for (let c = 0; c < C; c++) { const i = A[c], j = B[c], q = Math.min(1, Math.hypot(x[j] - x[i], y[j] - y[i]) * ih); Q[c] = q; const w = 1 - q; ro[i] += w * w; ro[j] += w * w; nr[i] += w * w * w; nr[j] += w * w * w }
    for (let c = 0; c < C; c++) { const i = A[c], j = B[c], q = Q[c]; if (q >= 1) continue; const w = 1 - q, P = k * (ro[i] + ro[j] - 2 * r0) * .5, Pn = kn * (nr[i] + nr[j]) * .5; let D = dt * dt * (P * w + Pn * w * w); D = clamp(D, -.1 * h, .12 * h); const dx = x[j] - x[i], dy = y[j] - y[i], l = Math.hypot(dx, dy) || 1e-4, X = (dx / l) * D * .5, Y = (dy / l) * D * .5; x[i] -= X; y[i] -= Y; x[j] += X; y[j] += Y }
    for (let i = 0; i < n; i++) { carp(i); const mv = h * .55 / dt; vx[i] = clamp((x[i] - ox[i]) / dt, -mv, mv); vy[i] = clamp((y[i] - oy[i]) / dt, -mv, mv) }
  }
  private ox2 = new Float32Array(2000)
}
export const LEKE_FS = `in vec2 Q;in vec4 C;in vec4 A;void main(){float d=dot(Q,Q);if(d>1.)discard;float w=(1.-d);w=w*w*w;o=vec4(C.rgb*w,w);}`
export const BLUR_FS = `uniform sampler2D s;uniform vec2 yon;void main(){vec4 c=vec4(0);float t=0.;for(int i=-7;i<8;i++){float w=exp(-float(i*i)/22.);vec4 q=texture(s,U+yon*float(i));q.a=min(q.a,1.);c+=q*w;t+=w;}o=c/t;}`
export const YUZEY_FS = `uniform sampler2D s,b;uniform vec3 bg1,bg2;uniform float T,esik,sim,metal,en,kal,saydam;${ORT}
vec4 S(vec2 u){return texture(s,u);}
float yk(vec2 u){float a=S(u).a;return (sqrt(clamp((a-esik)*.9,0.,1.6))*.42+.16*log(1.+max(0.,a-esik))+smoothstep(.0,1.,texture(b,u).a)*1.15)*kal;}
void main(){vec2 p=(U-.5)*vec2(en,1.);vec3 bg=mix(bg1,bg2,smoothstep(.1,1.05,length(p-vec2(-.12,.16))));bg*=.97+.05*f2(p*5.);
 vec2 k=vec2(.022/en,-.03);float g=0.;for(int i=0;i<9;i++){vec2 q=vec2(i%3-1,i/3-1)*.012;g+=smoothstep(esik*.25,esik*1.6,S(U-k+q*vec2(1./en,1.)).a);}bg*=1.-g/9.*.5;
 vec4 c=S(U);float a=smoothstep(esik-.035,esik+.035,c.a);vec3 col=bg;
 if(a>0.){vec2 e=px*2.6;float l=yk(U-vec2(e.x,0)),r=yk(U+vec2(e.x,0)),d=yk(U-vec2(0,e.y)),t=yk(U+vec2(0,e.y));vec2 wq=p*6.+vec2(T*.12,-T*.08);vec2 wn=vec2(g2(wq)-g2(wq+vec2(.3,0)),g2(wq)-g2(wq+vec2(0,.3)))*.55;vec3 n=normalize(vec3((l-r)*.5/e.x/en+wn.x,(d-t)*.5/e.y+wn.y,1.));
  vec3 k2=c.rgb/max(c.a,.001),L=normalize(vec3(-.42,.62,.66));float yy=yk(U),nl=dot(n,L);vec3 V=vec3(0,0,1);
  k2=k2*mix(1.18,.62,smoothstep(0.,.55,yy)*(1.-metal));float di=max(0.,(nl+.45)/1.45);vec3 H=normalize(L+V);float sp=pow(max(dot(n,H),0.),mix(190.,60.,metal))*2.6+pow(max(dot(n,H),0.),22.)*.22;
  float fr=.04+.96*pow(1.-max(n.z,0.),5.);vec3 F=mix(vec3(fr),k2,metal);vec3 rf=ort(reflect(-V,n),.12,bg1,bg2)*F;
  float gl=0.;if(sim>0.){vec2 q=p*90.;vec2 id=floor(q);float hh=h21(id);float ph=fract(hh*31.+dot(n.xy,vec2(3.,5.))+T*.05);gl=step(.86,hh)*smoothstep(.93,1.,ph)*smoothstep(.45,.1,length(fract(q)-.5));}
  col=k2*(1.-metal)*(di*2.1+bg1*.5+.12)+rf+sp*vec3(1.,.98,.94)+gl*sim*2.;col+=k2*pow(1.-max(n.z,0.),2.)*.5*(1.-metal);col=mix(col,bg*k2*1.6,saydam*(1.-smoothstep(0.,.5,yy)));}
 o=vec4(ton(mix(bg,col,a)),1.);}`
interface Kabar { i: number; r: number; dx: number; dy: number; t: number; pop: number }
export const slime = (tur = 'slime'): Yap => (cv, o) => {
  const g = new Gpu(cv, o), mik = tur === 'miknatis', oyn = tur === 'hedef', dr0 = Math.min(1, (o.w / o.h) * .78 * .92 / .78), N = oyn ? Math.round(clamp(470 * dr0 * dr0, 170, 470)) : o.tel ? 520 : 720, D = new Damlalar(N + 40, mik ? { h: .13, k: 60, kn: 120, r0: 5.6, visk: 11, surt: 3 } : { h: .13, k: 46, kn: 95, r0: 5.8, visk: 16, surt: oyn ? 4.5 : 1.6 }), L = new Leke(g, N + 60), KB = new Leke(g, 120), SP = new Leke(g, 8)
  const PAL: Record<string, string[]> = { mor: ['#7a2cff', '#b13bff', '#ff3fc0'], deniz: ['#00b7c9', '#0a7dff', '#38f0c0'], lav: ['#ff4a12', '#ff8a00', '#ffc21a'], yesil: ['#2fdc4b', '#00c78c', '#a8f02a'], siyah: ['#1a1a22', '#22222c', '#15151b'] }; let pal = mik ? 'siyah' : 'yesil'
  const Z = .78; let H: Hedef | null = null, H1: Hedef | null = null, H2: Hedef | null = null, hw = 1, tut = new Map<number, { i: Int32Array; ox: Float32Array; oy: Float32Array; n: number; g: number }>(), ks: Kabar[] = [], T = 0, bask = 0, mx = .5, my = .1, ses = 0, kop = 0, sonK = 0, igne = 0
  const loop = audio.dongu('yas'), loop2 = audio.dongu('gerilme')
  const boyut = () => { if (H) g.sil(H); hw = o.w / o.h; const k = Math.min(1, 620 / Math.max(cv.width, cv.height)); H = g.hedef(cv.width * k, cv.height * k); if (H1) g.sil(H1); if (H2) g.sil(H2); H1 = g.hedef(H.w / 4, H.h / 4); H2 = g.hedef(H.w / 4, H.h / 4); mx = clamp(mx, -hw * .6, hw * .6) }
  const kur = () => { D.n = 0; const R = oyn ? .5 * dr0 : Math.min(.62, hw * .72), adim = .043; let i = 0; for (let r = 0; i < N; r += adim) { const m = Math.max(1, Math.round((6.283 * r) / adim)); for (let q = 0; q < m && i < N; q++, i++) { const a = (q / m) * 6.283 + r * 9, c = PAL[pal], u = (Math.sin(a * 1.5 + r * 6) * .5 + .5) * 2, c0 = hex(c[Math.floor(u) % 3]), c1 = hex(c[(Math.floor(u) + 1) % 3]), f = u % 1; D.ekle(Math.cos(a) * r * (R / .62), Math.sin(a) * r * .8, [0, 1, 2].map(e => c0[e] * (1 - f) + c1[e] * f) as V3) } } ks = []; for (let q = 0; q < (mik ? 0 : 26); q++) kabar() }
  const kabar = () => { const i = o.rng.i(0, D.n - 1); ks.push({ i, r: o.rng.r(.016, .042), dx: o.rng.r(-.03, .03), dy: o.rng.r(-.03, .03), t: 0, pop: 0 }) }
  const W = (p: Pt): [number, number] => [((p.x / o.w) * 2 - 1) * hw * Z, (1 - (p.y / o.h) * 2) * Z]
  /* hedef oyunu: çizilen biçimi doldur */
  const SK: [string, (x: number, y: number) => number][] = [['Yatay oval', (x, y) => Math.hypot(x / .72, y / .36) - 1], ['Dikey oval', (x, y) => Math.hypot(x / .36, y / .68) - 1], ['İki daire', (x, y) => Math.min(Math.hypot((x + .4) / .35, y / .35), Math.hypot((x - .4) / .35, y / .35)) - 1], ['Üçgen', (x, y) => Math.max(-y - .4, (y + Math.abs(x) * 1.7 - .52) * .55) / .4], ['Kare', (x, y) => Math.max(Math.abs(x), Math.abs(y)) / .47 - 1], ['Eğik oval', (x, y) => Math.hypot((x + y) * .707 / .7, (x - y) * .707 / .37) - 1], ['Damla', (x, y) => Math.hypot(x / (.44 - .34 * y), (y + .08) / .58) - 1]]
  let hs = 0, zor = 0, tamam = 0, puan = 0, yuzde = 0, kont: [number, number][] = [], sonY = 0, dar1 = 1; const kontur = () => { const f = SK[hs][1]; kont = []; dar1 = Math.min(1, hw * Z * .92 / .78); for (let i = 0; i < 90; i++) { const a = (i / 90) * 6.283; if (hs === 2) { const b = (i % 45) / 45 * 6.283; kont.push([(i < 45 ? -.4 : .4) + Math.cos(b) * .35, Math.sin(b) * .35]); continue } let lo = 0, h1 = 1.4; for (let k = 0; k < 16; k++) { const m = (lo + h1) / 2; if (f(Math.cos(a) * m, Math.sin(a) * m) < 0) lo = m; else h1 = m } kont.push([Math.cos(a) * lo, Math.sin(a) * lo]) } }, olcY = () => { const f = SK[hs][1]; let ic = 0; for (let i = 0; i < D.n; i++) if (f(D.x[i] / dar1, D.y[i] / dar1) < .05) ic++; let al = 0, dl = 0; for (let y = -.72; y < .73; y += .08) for (let x = -.76; x < .77; x += .08) if (f(x, y) < -.06) { al++; for (let i = 0; i < D.n; i += 2) { const a = D.x[i] - x * dar1, b = D.y[i] - y * dar1; if (a * a + b * b < .0042) { dl++; break } } } return (ic / D.n) * .5 + (dl / Math.max(1, al)) * .5 }
  boyut(); kur(); if (oyn) kontur()
  const mct = document.createElement('canvas'); mct.width = mct.height = 160; { const c = mct.getContext('2d')!; c.translate(80, 80); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(6, 9, 62, 0, 7); c.fill(); const q = c.createRadialGradient(-20, -26, 4, 0, 0, 64); q.addColorStop(0, '#ff9b8f'); q.addColorStop(.4, '#e8263a'); q.addColorStop(1, '#7c0713'); c.fillStyle = q; c.beginPath(); c.arc(0, 0, 60, 0, 7); c.fill(); c.fillStyle = '#dfe3ea'; c.beginPath(); c.arc(0, 0, 40, 0, 7); c.fill(); const z = c.createLinearGradient(-30, -30, 30, 30); z.addColorStop(0, '#fff'); z.addColorStop(1, '#9aa2b2'); c.fillStyle = z; c.beginPath(); c.arc(0, 0, 36, 0, 7); c.fill(); c.fillStyle = '#5a6172'; c.font = '800 44px "Onest Variable",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('N', 0, 3) } const MT = mik ? g.doku(mct) : null
  const t: Oyuncak = {
    hz: 90,
    step(dt) {
      T += dt; ses *= 1 - dt * 6; let en = 0
      const mb = [...tut.values()][0], mt = mik && mb && mb.n < 0
      D.step(dt, (i, d) => { const x = D.x[i], y = D.y[i]; if (mik) { const a = mx - x, b = my - y, l = Math.hypot(a, b) + .02, f = Math.min(26, .95 / (l * l) + .5) * 1; D.vx[i] += (a / l) * f * d; D.vy[i] += (b / l) * f * d } else { D.vx[i] -= x * .12 * d; D.vy[i] -= y * .12 * d } }, i => { const m = .04; D.x[i] = clamp(D.x[i], (-hw + m) * Z, (hw - m) * Z); D.y[i] = clamp(D.y[i], (-1 + m) * Z, (1 - m) * Z); if (mik) { const a = D.x[i] - mx, b = D.y[i] - my, l = Math.hypot(a, b); if (l < .115 && l > 1e-4) { D.x[i] = mx + (a / l) * .115; D.y[i] = my + (b / l) * .115 } } })
      for (const [id, k] of tut) { const p = o.pts.get(id); if (!p) continue; const [X, Y] = W(p); if (k.n < 0) { mx += (X - mx) * .35; my += (Y - my) * .35; continue } for (let q = 0; q < k.n; q++) { const i = k.i[q], hx = X + k.ox[q] * .82, hy = Y + k.oy[q] * .82, a = hx - D.x[i], b = hy - D.y[i], l = Math.hypot(a, b); en = Math.max(en, l); const m = Math.min(1, .5) * Math.min(1, .3 / Math.max(.3, l)); D.x[i] += a * m; D.y[i] += b * m; D.vx[i] = a * m / dt * .35; D.vy[i] = b * m / dt * .35 }
        // elin altındaki baloncuklar çıtırdar
        for (const b of ks) if (!b.pop && Math.hypot(D.x[b.i] + b.dx - X, D.y[b.i] + b.dy - Y) < .13) { b.pop = .001; audio.fx('pat', .32, pan(o, p.x), o.rng.r(1.2, 2.1)); vibrate(6); o.say('baloncuk') } }
      void mt; for (const b of ks) { b.t += dt; if (b.pop) b.pop += dt } ks = ks.filter(b => b.pop < .16); if (!mik && ks.length < 26 && o.rng.is(dt * 2.2)) kabar()
      let s = 0; for (let i = 0; i < D.n; i += 7) s += Math.abs(D.vx[i]) + Math.abs(D.vy[i]); s /= D.n / 7; bask += (s - bask) * .12; loop.ayar(clamp((bask - .05) * .55, 0, .5), .7 + clamp(bask, 0, 1.6) * .35); if (mik) { let y = 0; for (let i = 0; i < D.n; i += 5) if (Math.hypot(D.x[i] - mx, D.y[i] - my) < .2) y++; if (y > igne + 5) audio.fx('hamur', .3, clamp(mx / hw, -1, 1)); igne = y }
      if (oyn && T - sonY > .15) { sonY = T; yuzde = olcY(); const es = [.8, .86, .905][zor]; tamam = yuzde >= es ? tamam + .15 : 0; o.bildir({ puan, yuzde: Math.min(100, Math.round((yuzde / es) * 100)), istek: SK[hs][0] }); if (tamam > .55) { tamam = 0; puan++; audio.fx('sevin', .8, 0); o.say('baloncuk', 3); hs = (hs + o.rng.i(1, SK.length - 1)) % SK.length; kontur(); o.bildir({ puan }) } }
      // kopma: tutulanla gövde arasındaki bağ sayısı aniden düşerse
      if (tut.size && !mik) { let yakin = 0; for (let c = 0; c < D.cift; c += 3) yakin++; const f = yakin; if (kop - f > 26 && T - sonK > .5) { sonK = T; audio.fx('jelbirak', .5, 0, 1.2) } kop += (f - kop) * .2 }
      loop2.ayar(0); void en
    },
    ciz() {
      if (!H) return; const gl = g.gl; L.bas(); const R = D.a.h * (mik ? .92 : 1.02); for (let i = 0; i < D.n; i++) L.ekle(D.x[i], D.y[i], R, 0, D.ren[i * 3], D.ren[i * 3 + 1], D.ren[i * 3 + 2], 1); if (!mik) for (const b of ks) if (!b.pop) L.ekle(D.x[b.i] + b.dx, D.y[b.i] + b.dy, b.r * 2.6, 0, D.ren[b.i * 3] * .6, D.ren[b.i * 3 + 1] * .6, D.ren[b.i * 3 + 2] * .6, 1); g.hedefle(H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); const ol: [number, number] = [1 / hw / Z, 1 / Z]; L.ciz(LEKE_FS, H, ol, {}, true)
      g.gec(BLUR_FS, H1, { s: H, yon: [.016 / hw, 0] }); g.gec(BLUR_FS, H2, { s: H1, yon: [0, .016] }); g.gec(YUZEY_FS, null, { s: H, b: H2, bg1: hex(oyn ? '#2f6bea' : '#9a6bf0'), bg2: hex(oyn ? '#0d2468' : '#3c1b86'), T, esik: .55, sim: mik ? .25 : 1, metal: mik ? .75 : 0, en: hw, kal: mik ? .24 : .2, saydam: mik ? 0 : .35 })
      KB.bas(); for (const b of ks) KB.ekle(D.x[b.i] + b.dx, D.y[b.i] + b.dy, b.r * (b.pop ? 1.2 + b.pop * 9 : 1.15), 0, b.pop ? 1 - b.pop / .16 : 0, 0, 0, 0); KB.ciz(`in vec2 Q;in vec4 C;in vec4 A;void main(){float d=length(Q);if(d>1.)discard;float r=smoothstep(.72,.86,d)*smoothstep(1.,.9,d);float s=smoothstep(.3,.1,length(Q-vec2(-.34,.4)));float a=C.x>0.?r*C.x:r*.42+s*.9+.07;o=vec4(vec3(1.)*a,a*.8);}`, null, ol)
      if (oyn) { KB.bas(); kont.forEach(([x, y], i) => { if (i % 2 === 0 || hs === 2) KB.ekle(x * dar1, y * dar1, .013, 0, 1, 0, 0, 0) }); KB.ciz(`in vec2 Q;in vec4 C;in vec4 A;void main(){float a=smoothstep(1.,.7,length(Q));o=vec4(a);}`, null, ol) }
      if (MT) { SP.bas(); SP.ekle(mx, my, .15, 0, 0, 0, 0, 0); SP.ciz(`in vec2 Q;in vec4 C;in vec4 A;uniform sampler2D s;void main(){vec4 c=texture(s,Q*.5+.5);o=c;}`, null, ol, { s: MT }) }
    },
    bas(p) { const [X, Y] = W(p); if (mik) { tut.set(p.id, { i: new Int32Array(0), ox: new Float32Array(0), oy: new Float32Array(0), n: -1, g: 0 }); audio.fx('tok2', .4, pan(o, p.x)); o.say('sikma'); return } const c: [number, number][] = []; for (let i = 0; i < D.n; i++) { const d = Math.hypot(D.x[i] - X, D.y[i] - Y); if (d < .17) c.push([d, i]) } if (!c.length) return; c.sort((a, b) => a[0] - b[0]); const n = Math.min(46, c.length), k = { i: new Int32Array(n), ox: new Float32Array(n), oy: new Float32Array(n), n, g: 0 }; for (let q = 0; q < n; q++) { const i = c[q][1]; k.i[q] = i; k.ox[q] = D.x[i] - X; k.oy[q] = D.y[i] - Y } tut.set(p.id, k); audio.fx('jel', .7, pan(o, p.x)); vibrate(8); o.say('sikma') },
    birak(p) { if (tut.delete(p.id) && !mik) audio.fx('jelbirak', .4, pan(o, p.x)) },
    boyut() { boyut(); if (oyn) kontur() }, ayar(id, v) { if (id === 'zorluk' && oyn) { zor = +(v as number); puan = 0; kur(); hs = o.rng.i(0, 6); kontur() } if (id === 'renk') { pal = v as string; kur() } if (id === 'topla') { audio.fx('jel', .5, 0); for (let i = 0; i < D.n; i++) { D.vx[i] -= D.x[i] * 9; D.vy[i] -= D.y[i] * 9 } } },
    gelis() { for (let i = 0; i < D.n; i++) { D.vx[i] += D.x[i] * 6; D.vy[i] += D.y[i] * 6 } audio.fx('jel', .7, 0) }, kapat() { loop.dur(); loop2.dur() },
  }; return t
}
