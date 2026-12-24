/** Küçük WebGL2 çizici: her şey dokulu üçgen. Yüzlerce parça tek tamponda akar. */
export interface Tex { t: WebGLTexture | null; w: number; h: number; src: HTMLCanvasElement; refs: number; dirty: boolean }
const VS = `#version 300 es
layout(location=0) in vec2 p;layout(location=1) in vec2 u;layout(location=2) in vec4 m;layout(location=3) in vec4 a;
uniform vec4 v;out vec2 U;out vec4 M;out vec4 A;void main(){U=u;M=m;A=a;gl_Position=vec4(p*v.xy+v.zw,0.,1.);}`
const FS = `#version 300 es
precision mediump float;in vec2 U;in vec4 M;in vec4 A;uniform sampler2D s;out vec4 o;
void main(){vec4 c=texture(s,U)*vec4(M.rgb*M.a,M.a);c.rgb+=(A.rgb-c.rgb/max(c.a,.004))*A.a*c.a;o=c;}`
const ST = 6
export class GL {
  gl: WebGL2RenderingContext; private f: Float32Array; private c: Uint32Array; n = 0; private cur: Tex | null = null
  private vao!: WebGLVertexArrayObject; private buf!: WebGLBuffer; private uv!: WebGLUniformLocation; private view = [1, 1, 0, 0]
  texs = new Set<Tex>(); calls = 0; tris = 0; lost = false; private max = 60000
  constructor(public cv: HTMLCanvasElement) {
    const gl = cv.getContext('webgl2', { antialias: true, alpha: false, premultipliedAlpha: true, powerPreference: 'high-performance' })
    if (!gl) throw new Error('webgl2')
    this.gl = gl; const ab = new ArrayBuffer(this.max * ST * 4); this.f = new Float32Array(ab); this.c = new Uint32Array(ab); this.setup()
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true })
    cv.addEventListener('webglcontextrestored', () => { this.setup(); for (const t of this.texs) { t.t = null; t.dirty = true } this.lost = false })
  }
  private setup() {
    const gl = this.gl, sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); return x }, p = gl.createProgram()!
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p); this.uv = gl.getUniformLocation(p, 'v')!
    this.vao = gl.createVertexArray()!; gl.bindVertexArray(this.vao); this.buf = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, this.max * ST * 4, gl.DYNAMIC_DRAW)
    const S = ST * 4; [[0, 2, gl.FLOAT, false, 0], [1, 2, gl.FLOAT, false, 8], [2, 4, gl.UNSIGNED_BYTE, true, 16], [3, 4, gl.UNSIGNED_BYTE, true, 20]].forEach(([i, k, t, nm, o]) => { gl.enableVertexAttribArray(i as number); gl.vertexAttribPointer(i as number, k as number, t as number, nm as boolean, S, o as number) })
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  }
  tex(src: HTMLCanvasElement): Tex { const t: Tex = { t: null, w: src.width, h: src.height, src, refs: 1, dirty: true }; this.texs.add(t); return t }
  free(t: Tex) { if (--t.refs <= 0) { if (t.t) this.gl.deleteTexture(t.t); this.texs.delete(t) } }
  begin(sx: number, sy: number, ox: number, oy: number) { const gl = this.gl; this.calls = 0; this.tris = 0; gl.viewport(0, 0, this.cv.width, this.cv.height); this.view = [sx, sy, ox, oy]; gl.uniform4f(this.uv, sx, sy, ox, oy); this.n = 0; this.cur = null }
  offset(x: number, y: number) { this.flush(); const v = this.view; this.gl.uniform4f(this.uv, v[0], v[1], v[2] + x * v[0], v[3] + y * v[1]) }
  use(t: Tex) { if (this.cur === t && !t.dirty) return; this.flush(); this.cur = t; const gl = this.gl; if (!t.t) { t.t = gl.createTexture()!; t.dirty = true } gl.bindTexture(gl.TEXTURE_2D, t.t); if (t.dirty) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t.src); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); t.w = t.src.width; t.h = t.src.height; t.dirty = false } }
  v(x: number, y: number, u: number, w: number, mul: number, add: number) { const i = this.n * ST, f = this.f; f[i] = x; f[i + 1] = y; f[i + 2] = u; f[i + 3] = w; this.c[i + 4] = mul; this.c[i + 5] = add; this.n++ }
  room(k: number) { if (this.n + k > this.max) this.flush() }
  flush() { if (!this.n) return; const gl = this.gl; if (!this.lost) { gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.f, 0, this.n * ST); gl.drawArrays(gl.TRIANGLES, 0, this.n) } this.calls++; this.tris += this.n / 3; this.n = 0 }
  /** Dönmüş dörtgen; uv piksel. */
  quad(x: number, y: number, w: number, h: number, a: number, u: number, v: number, uw: number, vh: number, mul: number, add = 0) {
    this.room(6); const t = this.cur!, c = Math.cos(a), s = Math.sin(a), hw = w / 2, hh = h / 2, U0 = u / t.w, V0 = v / t.h, U1 = (u + uw) / t.w, V1 = (v + vh) / t.h
    const ax = -hw * c + hh * s, ay = -hw * s - hh * c, bx = hw * c + hh * s, by = hw * s - hh * c
    this.v(x + ax, y + ay, U0, V0, mul, add); this.v(x + bx, y + by, U1, V0, mul, add); this.v(x - ax, y - ay, U1, V1, mul, add); this.v(x + ax, y + ay, U0, V0, mul, add); this.v(x - ax, y - ay, U1, V1, mul, add); this.v(x - bx, y - by, U0, V1, mul, add)
  }
  /** Düz renkli çizgi parçası (doku köşesindeki beyaz piksel). */
  seg(x0: number, y0: number, x1: number, y1: number, w0: number, w1: number, col: number) {
    this.room(6); const t = this.cur!, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L / 2, ny = dx / L / 2, u = 1.5 / t.w, v = 1.5 / t.h
    this.v(x0 + nx * w0, y0 + ny * w0, u, v, col, 0); this.v(x1 + nx * w1, y1 + ny * w1, u, v, col, 0); this.v(x1 - nx * w1, y1 - ny * w1, u, v, col, 0); this.v(x0 + nx * w0, y0 + ny * w0, u, v, col, 0); this.v(x1 - nx * w1, y1 - ny * w1, u, v, col, 0); this.v(x0 - nx * w0, y0 - ny * w0, u, v, col, 0)
  }
  dispose() { for (const t of this.texs) if (t.t) this.gl.deleteTexture(t.t); this.texs.clear(); this.gl.getExtension('WEBGL_lose_context')?.loseContext() }
}
export const rgba = (r: number, g: number, b: number, a = 1) => (((a * 255) & 255) << 24 | ((b * 255) & 255) << 16 | ((g * 255) & 255) << 8 | ((r * 255) & 255)) >>> 0
export const hex = (h: string, a = 1, k = 1) => { const n = parseInt(h.slice(1), 16); return rgba(Math.min(1, ((n >> 16) / 255) * k), Math.min(1, (((n >> 8) & 255) / 255) * k), Math.min(1, ((n & 255) / 255) * k), a) }
export const WHITE = 0xffffffff
