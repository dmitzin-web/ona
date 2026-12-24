"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import css from "./RainFilm.module.css";

// The first screen of the homepage: our own kitchen seen from outside, at
// night, through a wet window. Scrolling tells the job in order — stop the
// damage, dry the house, build it back — while the rain stops, the glass
// clears and it becomes day. The pointer (or a finger moved sideways) wipes
// the glass. Drawn in WebGL over a plain <img>; without WebGL the photo
// brightens with the scroll instead, and with reduced motion the words are
// simply stacked over the photo. All words come from content/pages/new.json.

type Act = { title: string; text: string };
type Props = {
  serif: string;
  photo: { src: string; alt: string };
  title: string;
  text: string;
  acts: Act[];
  wipe: [string, string];
  children: React.ReactNode; // the Call / Text buttons
};

const VS = `#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D T,W;uniform vec2 R;uniform float t,rain,day,foc;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
// beads that sit on the pane, swell and vanish
float beads(vec2 u,float n,float amt){vec2 g=u*n,i=floor(g),r=h2(i);vec2 c=.25+.5*r;float life=fract(t*.05*(.4+r.x)+r.y);float s=(.10+.20*h1(r.x*91.+r.y))*smoothstep(0.,.15,life)*smoothstep(1.,.7,life);float d=length(fract(g)-c);return smoothstep(s,s*.25,d)*step(1.-amt,h1(i.x*7.3+i.y*3.1))*s*2.6;}
// drops that run down, each lane with its own pace, leaving a cleared track
vec2 runs(vec2 u,float n,float amt){float lane=floor(u.x*n),k=h1(lane+n);float y=u.y*n*.23+t*(.035+.07*k)+k*9.;float row=floor(y),q=h1(row*3.7+lane*1.9);float fx=fract(u.x*n)-.5,fy=fract(y);
 if(q>amt)return vec2(0.);float st=t*(.35+k*.5)+q*6.28;float py=.42+.24*sin(st+.7*sin(st*1.7));float px=(q/max(amt,.01)-.5)*.42+.07*sin(u.y*31.+k*7.)*sin(u.y*13.);
 vec2 d=vec2(fx-px,(fy-py)*4.35);float drop=smoothstep(.17,.03,length(d*vec2(1.,.82)));
 float up=fy-py;float tail=smoothstep(0.,.02,up)*smoothstep(.52,.05,up);float w=smoothstep(.10,.03,abs(fx-px));
 float by=fract(u.y*n*1.4);float bead=smoothstep(.09,.02,length(vec2(fx-px,(by-.5)*.7)))*tail*.55;
 return vec2(drop+bead,w*tail);}
float H(vec2 u,out float tr){vec2 a=runs(u,9.,.62*rain),b=runs(u*1.7+3.3,11.,.5*rain);tr=max(a.y,b.y*.8);return max(max(a.x,b.x*.75),max(beads(u,34.,.75*rain),beads(u+.37,58.,.55*rain)*.7));}
vec2 cover(vec2 u){float ia=1.5,a=R.x/R.y;vec2 s=a>ia?vec2(1.,ia/a):vec2(a/ia,1.);float z=.94-.03*sin(t*.05);s*=z;return vec2(foc*(1.-s.x),(1.-s.y)*.45)+u*s;}
vec3 soft(vec2 c,float r){vec3 s=vec3(0.);for(int i=0;i<14;i++){float a=float(i)*2.39996,q=sqrt((float(i)+.5)/14.)*r;s+=textureLod(T,c+vec2(cos(a),sin(a)*1.5)*q,r*95.).rgb;}return s/14.;}
vec3 grade(vec3 c,vec2 p){float l=dot(c,vec3(.3,.59,.11));
 vec2 a=(p-vec2(.826,.30))*vec2(1.5,1.),b=(p-vec2(.955,.225))*vec2(1.5,1.),d=(p-vec2(.10,.45))*vec2(1.1,1.7),e=(p-vec2(.52,.47))*vec2(1.5,1.);
 float f=1.+.015*sin(t*2.1);float g=.62*exp(-dot(a,a)*11.)+.62*exp(-dot(b,b)*11.)+.95*exp(-dot(d,d)*16.)+.20*exp(-dot(e,e)*9.);
 vec3 n=pow(c,vec3(1.25))*vec3(.115,.165,.27)+c*vec3(1.18,.74,.38)*g*f;
 n+=vec3(1.,.66,.28)*smoothstep(.86,1.,l)*smoothstep(.02,-.0,min(length(a)-.075,length(b)-.075))*.9;
 vec3 m=c*vec3(.99,.96,.92);return mix(n,m,day);}
void main(){vec2 u=vec2(v.x*R.x/R.y,v.y);float wp=texture(W,vec2(v.x,1.-v.y)).r;
 float tr,x;float h=H(u,tr);vec2 e=vec2(.0022,0.);vec2 nrm=vec2(H(u+e.xy,x)-h,H(u+e.yx,x)-h)*(1.-wp*.95);
 vec2 s=vec2(v.x,1.-v.y);vec2 c=cover(s);vec2 off=vec2(nrm.x,-nrm.y)*.11;off=clamp(off,-.09,.09);
 float mist=rain*(1.-wp)*(1.-clamp(tr*1.1,0.,1.))*(1.-smoothstep(.05,.35,h));
 vec2 q=clamp(c+off,.002,.998);
 vec3 col=mist>.01?grade(soft(q,mist*.013),q):grade(textureLod(T,q,0.).rgb,q);
 col+=vec3(.045,.065,.095)*mist;col+=vec3(.55,.62,.7)*clamp(nrm.x*.35+nrm.y*.8,0.,1.)*.22*rain;
 float g=h2(gl_FragCoord.xy+fract(t)).x-.5;o=vec4(col+g*.018,1.);}`;

const ss = (a: number, b: number, v: number) => {
  const x = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
// When each act is on screen, as [in from, in to, out from, out to].
const WINDOWS = [[-1, -0.5, 0.13, 0.2], [0.24, 0.31, 0.42, 0.48], [0.52, 0.59, 0.69, 0.75], [0.79, 0.86, 2, 3]];

export function RainFilm({ serif, photo, title, text, acts, wipe, children }: Props) {
  const film = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLCanvasElement>(null);
  const still = useRef<HTMLImageElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const filmEl = film.current, st = stage.current, cv = glass.current, img = still.current;
    if (!filmEl || !st || !cv || !img) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const off = new AbortController();
    const on = { signal: off.signal, passive: true } as const;
    const actEls = [...st.querySelectorAll<HTMLElement>("[data-act]")];

    let progress = 0;
    const onScroll = () => {
      const r = filmEl.getBoundingClientRect();
      progress = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      actEls.forEach((a, i) => {
        const [i0, i1, o0, o1] = WINDOWS[i] ?? [0, 0, 0, 0];
        const o = ss(i0, i1, progress) * (1 - ss(o0, o1, progress));
        a.style.opacity = String(o);
        a.style.visibility = o < 0.01 ? "hidden" : "visible";
      });
      if (hint.current) hint.current.style.opacity = String(1 - ss(0.06, 0.14, progress));
      st.style.setProperty("--day", String(ss(0.5, 0.9, progress)));
    };
    addEventListener("scroll", onScroll, on);
    addEventListener("resize", onScroll, on);
    onScroll();

    let raf = 0;
    let io: IntersectionObserver | undefined;
    const gl = cv.getContext("webgl2", { antialias: false, alpha: false });
    const stop = () => { off.abort(); cancelAnimationFrame(raf); io?.disconnect(); };
    if (!gl) return stop;

    const program = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(program, s);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return stop;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(program, n);
    const uni = { T: u("T"), W: u("W"), R: u("R"), t: u("t"), rain: u("rain"), day: u("day"), foc: u("foc") };
    const texture = (unit: number, mip: boolean) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    };
    texture(0, true);
    texture(1, false);

    // Where the glass has been wiped: a small canvas that slowly mists over.
    const mask = document.createElement("canvas");
    mask.width = 320;
    mask.height = 200;
    const mc = mask.getContext("2d")!;
    mc.fillRect(0, 0, 320, 200);
    let last: [number, number] | null = null;
    st.addEventListener("pointermove", (e) => {
      const r = st.getBoundingClientRect();
      const at: [number, number] = [((e.clientX - r.left) / r.width) * 320, ((e.clientY - r.top) / r.height) * 200];
      if (last) {
        mc.lineCap = "round";
        for (const [w, a] of [[34, 0.1], [24, 0.22], [14, 0.5]]) {
          mc.strokeStyle = `rgba(255,255,255,${a})`;
          mc.lineWidth = w * (r.width < 700 ? 1.7 : 1);
          mc.beginPath();
          mc.moveTo(...last);
          mc.lineTo(...at);
          mc.stroke();
        }
      }
      last = at;
    }, on);
    for (const ev of ["pointerleave", "pointerup", "pointercancel"] as const) st.addEventListener(ev, () => { last = null; }, on);

    // Sharpness drops a step on a device that can't keep up.
    let scale = Math.min(devicePixelRatio || 1, 1.5);
    let running = false, smooth = progress, n = 0, prev = 0, slow = 0;
    const frame = (ms: number) => {
      raf = requestAnimationFrame(frame);
      if (prev && ms - prev < 200) slow = slow * 0.95 + (ms - prev) * 0.05;
      prev = ms;
      if (slow > 30 && scale > 0.6) { scale *= 0.75; slow = 0; }
      const w = Math.round(st.clientWidth * scale), h = Math.round(st.clientHeight * scale);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      smooth += (progress - smooth) * 0.12;
      if (++n % 3 === 0) { mc.fillStyle = "rgba(0,0,0,.012)"; mc.fillRect(0, 0, 320, 200); }
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
      gl.uniform1i(uni.T, 0);
      gl.uniform1i(uni.W, 1);
      gl.uniform2f(uni.R, w, h);
      gl.uniform1f(uni.t, (ms / 1000) % 3600 + 40);
      gl.uniform1f(uni.rain, 1 - ss(0.2, 0.62, smooth));
      gl.uniform1f(uni.day, ss(0.5, 0.9, smooth));
      gl.uniform1f(uni.foc, w < h ? 0.93 : 0.75);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (n === 1) cv.style.opacity = "1";
    };
    // A lost context (phones do this in the background) falls back to the photo.
    cv.addEventListener("webglcontextlost", () => { cancelAnimationFrame(raf); io?.disconnect(); cv.style.opacity = "0"; }, on);

    img.decode().catch(() => {}).then(() => {
      if (off.signal.aborted || !img.naturalWidth) return;
      gl.activeTexture(gl.TEXTURE0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting === running) return;
        running = e.isIntersecting;
        prev = 0;
        if (running) raf = requestAnimationFrame(frame);
        else cancelAnimationFrame(raf);
      });
      io.observe(st);
    });
    return stop;
  }, []);

  return (
    <section ref={film} id="film" className={css.film}>
      <div ref={stage} className={css.stage}>
        <Image ref={still} src={photo.src} alt={photo.alt} fill priority sizes="(max-aspect-ratio: 3/2) 150vh, 100vw" className={css.still} />
        <canvas ref={glass} aria-hidden="true" className={css.glass} />
        <div className={css.shade} />
        <div data-act className={`${css.act} ${css.first}`}>
          <h1 className={`${serif} ${css.title}`}>{title}</h1>
          <p className={css.text}>{text}</p>
          <div className={css.ways}>{children}</div>
        </div>
        {acts.slice(0, 3).map((a) => (
          <div key={a.title} data-act className={css.act}>
            <h2 className={`${serif} ${css.step}`}>{a.title}</h2>
            <p className={css.text}>{a.text}</p>
          </div>
        ))}
        <p ref={hint} className={css.wipe}>
          <span>{wipe[0]}</span>
          <span>{wipe[1]}</span>
        </p>
      </div>
    </section>
  );
}
