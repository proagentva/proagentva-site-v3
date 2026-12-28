// The house is rendered once per light. Each picture holds only what that light
// adds, so the shader can add them up and switch any room on or off for real,
// including its glow on the lawn and its reflection in the wet street.
export const LIGHTS = ["base", "call", "porch", "main", "up1", "up2", "garage", "sold"];

const VERT = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision highp float;varying vec2 v;
uniform sampler2D t0,t1,t2,t3,t4,t5,t6,t7;uniform float w[8];uniform float s[8];
uniform vec2 res,img,focus;uniform float zoom,time,curb,motion;uniform vec2 par;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 lin(vec3 c){return c*c*(c*.305306011+.682171111)+c*.012522878;}
void main(){
  float ra=res.x/res.y,ia=img.x/img.y;vec2 k=ra>ia?vec2(1.,ia/ra):vec2(ra/ia,1.);
  vec2 uv=vec2(v.x,1.-v.y);uv=focus+(uv-focus)*k;              // cover, anchored on focus
  uv=focus+(uv-focus)/zoom;
  float street=smoothstep(curb,curb+.05,uv.y);
  uv+=par*(.25+uv.y*.9);
  float d=(uv.y-curb)*3.;                                       // ripples grow toward the viewer
  uv+=motion*street*vec2(n(vec2(uv.x*26.,uv.y*70.-time*.55))-.5,n(vec2(uv.x*18.+9.,uv.y*55.+time*.4))-.5)*vec2(.010,.006)*(.35+d);
  float tree=(1.-smoothstep(.28,.42,uv.x))*(1.-smoothstep(.40,.66,uv.y))*step(1.,img.x/img.y);
  uv+=motion*tree*vec2(n(uv*vec2(14.,10.)+time*.35)-.5,n(uv*vec2(12.,16.)-time*.3)-.5)*.0042;
  uv=clamp(uv,.001,.999);
  vec3 c=lin(texture2D(t0,uv).rgb)*s[0]*w[0]+lin(texture2D(t1,uv).rgb)*s[1]*w[1]+lin(texture2D(t2,uv).rgb)*s[2]*w[2]+lin(texture2D(t3,uv).rgb)*s[3]*w[3]
    +lin(texture2D(t4,uv).rgb)*s[4]*w[4]+lin(texture2D(t5,uv).rgb)*s[5]*w[5]+lin(texture2D(t6,uv).rgb)*s[6]*w[6];
  c=mix(c,lin(texture2D(t7,uv).rgb)*s[7],w[7]);
  c*=1.95;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14)*1.02;            // filmic curve keeps the windows from clipping
  c=pow(max(c,0.),vec3(1./2.2));
  c+=(h(gl_FragCoord.xy+fract(time)*61.)-.5)*.022;
  gl_FragColor=vec4(c,1.);}`;

export async function createScene(root, meta) {
  const canvas = root.querySelector("canvas");
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(prog, n);
  const u = Object.fromEntries(["w", "s", "res", "img", "focus", "zoom", "time", "curb", "motion", "par"].map((n) => [n, U(n)]));
  const tex = LIGHTS.map((_, i) => { const t = gl.createTexture(); gl.uniform1i(U(`t${i}`), i); return t; });

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cur = [1, 1, 0, 0, 0, 0, 0, 0], goal = [...cur], rate = cur.map(() => 6);
  const view = { zoom: 1, tz: 1, px: 0, py: 0, mx: 0, my: 0 };
  let set = null, raf = 0, last = 0;

  async function load(name) {
    if (set === name) return;
    set = name;
    const imgs = await Promise.all(LIGHTS.map(async (l) => { const im = new Image(); im.src = `/scene/${name}-${l}.webp`; await im.decode(); return im; }));
    if (set !== name) return;
    imgs.forEach((im, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, tex[i]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    });
    const m = meta[name];
    gl.uniform1fv(u.s, m.scale);
    gl.uniform2f(u.img, m.size[0], m.size[1]);
    gl.uniform2f(u.focus, m.focus[0], m.focus[1]);
    gl.uniform1f(u.curb, m.curb);
  }
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 1.75), w = root.clientWidth, h = root.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.res, canvas.width, canvas.height);
    return load(w >= h ? "l" : "p");
  }
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    cur.forEach((c, i) => (cur[i] = still ? goal[i] : c + (goal[i] - c) * (1 - Math.exp(-rate[i] * dt))));
    view.zoom += (view.tz - view.zoom) * (still ? 1 : 1 - Math.exp(-0.7 * dt));
    view.px += (view.mx - view.px) * 0.04;
    view.py += (view.my - view.py) * 0.04;
    // Old bulbs are never perfectly steady.
    const t = now / 1000, f = still ? 0 : 1;
    const w = cur.map((c, i) => c * (i === 0 || i === 7 ? 1 : 1 + f * 0.018 * Math.sin(t * (2.1 + i * 0.7) + i)));
    gl.uniform1fv(u.w, w);
    gl.uniform1f(u.zoom, view.zoom);
    gl.uniform1f(u.time, t % 1000);
    gl.uniform1f(u.motion, f);
    gl.uniform2f(u.par, view.px, view.py);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    raf = requestAnimationFrame(frame);
  }
  await size();
  last = performance.now();
  frame(last);
  root.classList.add("live");
  addEventListener("resize", size);
  document.addEventListener("visibilitychange", () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } });
  if (!still && matchMedia("(hover: hover)").matches) addEventListener("pointermove", (e) => { view.mx = (e.clientX / innerWidth - 0.5) * -0.009; view.my = (e.clientY / innerHeight - 0.5) * -0.006; });
  canvas.addEventListener("webglcontextlost", () => root.classList.remove("live"));

  return {
    // light("porch", 1, 9): fade a light to a level. A higher speed snaps.
    light(name, level, speed = 5) { const i = LIGHTS.indexOf(name); goal[i] = level; rate[i] = speed; },
    zoom(z, now) { view.tz = z; if (now) view.zoom = z; },
  };
}
