import type { Ortam } from './cekirdek'
import { program, TV } from './gl3'
/* Tam ekran geçişleri ve yazılabilir dokular: sıvı, boya, dalga ve jölemsi yüzeyler bununla hesaplanır. */
export interface Hedef { t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number }
type Un = number | number[] | Float32Array | Hedef | WebGLTexture | null
export const ORT = `
vec3 ort(vec3 d,float r,vec3 a,vec3 b){vec3 c=mix(b*.5,a*1.2+.05,smoothstep(-.4,.9,d.y));float w=mix(.05,.45,r);
 float k1=smoothstep(w,-w,max(abs(dot(d,vec3(.83,0.,.55)))-.34,abs(d.y-.62)-.2))*step(-.2,d.z-d.x*.5);float k2=smoothstep(w,-w,max(abs(d.x+d.y*.4-.55)-.09,abs(d.y+.1)-.5))*step(0.,d.z);
 return c+vec3(1.,.97,.93)*k1*3.*(1.-r*.7)+vec3(.75,.85,1.)*k2*.8*(1.-r*.8);}
vec3 ton(vec3 c){c=c*(2.51*c*.62+.03)/(c*(2.43*c*.62+.59)+.14)*1.02;return pow(clamp(c,0.,1.),vec3(1./2.2));}
float h21(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float g2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float f2(vec2 p){return g2(p)*.5+g2(p*2.03+7.)*.25+g2(p*4.1+3.)*.125+g2(p*8.3)*.0625;}`
const BAS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;in vec2 U;out vec4 o;uniform vec2 px;`
export class Gpu {
  gl: WebGL2RenderingContext; tip: number; ic: number; kare: WebGLVertexArrayObject; private p = new Map<string, ReturnType<typeof program>>()
  constructor(public cv: HTMLCanvasElement, public o: Ortam) {
    const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('webgl2'); this.gl = gl
    const f = gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear'); this.ic = f ? gl.RGBA16F : gl.RGBA8; this.tip = f ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE
    this.kare = gl.createVertexArray()!; gl.bindVertexArray(this.kare); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  }
  hedef(w: number, h: number, yakin = false): Hedef { const gl = this.gl, t = gl.createTexture()!; w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, this.ic, w, h, 0, gl.RGBA, this.tip, null); const m = yakin ? gl.NEAREST : gl.LINEAR; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, m); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, m); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const f = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f, w, h } }
  sil(h: Hedef) { this.gl.deleteTexture(h.t); this.gl.deleteFramebuffer(h.f) }
  doku(c: HTMLCanvasElement | ImageData, t?: WebGLTexture, piksel = false): WebGLTexture { const gl = this.gl; t ??= gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c as HTMLCanvasElement); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); const m = piksel ? gl.NEAREST : gl.LINEAR; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, m); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, m); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t }
  prog(fs: string, vs = TV) { const k = vs === TV ? fs : vs + fs; let p = this.p.get(k); if (!p) this.p.set(k, (p = program(this.gl, vs, BAS + fs))); return p }
  un(p: ReturnType<typeof program>, u: Record<string, Un>) { const gl = this.gl; let i = 0; for (const k in u) { const v = u[k], l = p.u(k); if (v === null || !l) { continue } if (typeof v === 'number') gl.uniform1f(l, v); else if (Array.isArray(v) || v instanceof Float32Array) { if (k.endsWith('4')) gl.uniform4fv(l, v as Float32List); else if (k.endsWith('9')) gl.uniform2fv(l, v as Float32List); else [gl.uniform1fv, gl.uniform2fv, gl.uniform3fv, gl.uniform4fv][v.length - 1].call(gl, l, v as Float32List) } else { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, 'f' in (v as Hedef) ? (v as Hedef).t : (v as WebGLTexture)); gl.uniform1i(l, i++) } } }
  hedefle(h: Hedef | null) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, h ? h.f : null); gl.viewport(0, 0, h ? h.w : this.cv.width, h ? h.h : this.cv.height) }
  /** tam ekran geçiş */
  gec(fs: string, h: Hedef | null, u: Record<string, Un>, kar = false) { const gl = this.gl; if (gl.isContextLost()) return; const p = this.prog(fs); gl.useProgram(p.p); this.hedefle(h); if (kar) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA) } else gl.disable(gl.BLEND); gl.uniform2f(p.u('px'), 1 / (h ? h.w : this.cv.width), 1 / (h ? h.h : this.cv.height)); this.un(p, u); gl.bindVertexArray(this.kare); gl.drawArrays(gl.TRIANGLES, 0, 3) }
}
/** çok sayıda yuvarlak leke (parçacık) */
export class Leke {
  private vao: WebGLVertexArrayObject; private b: WebGLBuffer; d: Float32Array<ArrayBuffer>; n = 0
  static VS = `#version 300 es
precision highp float;layout(location=0) in vec2 q;layout(location=1) in vec4 a;layout(location=2) in vec4 c;uniform vec2 ol;out vec2 Q;out vec4 C;out vec4 A;void main(){Q=q;C=c;A=a;vec2 k=vec2(cos(a.w),sin(a.w));vec2 r=vec2(q.x*k.x-q.y*k.y,q.x*k.y+q.y*k.x);gl_Position=vec4((a.xy+r*a.z)*ol,0.,1.);}`
  constructor(private g: Gpu, public max: number) { const gl = g.gl; this.d = new Float32Array(max * 8); this.vao = gl.createVertexArray()!; gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); this.b = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferData(gl.ARRAY_BUFFER, this.d.byteLength, gl.DYNAMIC_DRAW); for (const [i, o] of [[1, 0], [2, 16]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, o); gl.vertexAttribDivisor(i, 1) } }
  bas() { this.n = 0 }
  ekle(x: number, y: number, r: number, a: number, c0: number, c1: number, c2: number, c3: number) { if (this.n >= this.max) return; const i = this.n++ * 8, d = this.d; d[i] = x; d[i + 1] = y; d[i + 2] = r; d[i + 3] = a; d[i + 4] = c0; d[i + 5] = c1; d[i + 6] = c2; d[i + 7] = c3 }
  /** ol: dünya birimini kırpma uzayına çeviren ölçek. topla: üst üste toplanır */
  ciz(fs: string, h: Hedef | null, ol: [number, number], u: Record<string, Un> = {}, topla = false) { const gl = this.g.gl; if (!this.n || gl.isContextLost()) return; const p = this.g.prog(fs, Leke.VS); gl.useProgram(p.p); this.g.hedefle(h); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.d, 0, this.n * 8); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, topla ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); gl.uniform2f(p.u('ol'), ol[0], ol[1]); this.g.un(p, u); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n); gl.disable(gl.BLEND) }
}
