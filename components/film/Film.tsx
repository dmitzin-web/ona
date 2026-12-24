"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import css from "./Film.module.css";
import { SCENES, VERTEX, type Scene } from "./shaders";

// A picture the scroll plays: the first screen of the homepage, the mold page
// and the remodeling page. It tells the job in order, one line at a time,
// and the visitor can touch it — wipe the glass, move the torch, rub the
// drawing. WebGL over a plain <img>; without WebGL the photo stays, and with
// reduced motion the words are simply stacked over it. The words come from
// the page's content file.

type Act = { title: string; text: string };
type Props = {
  scene: Scene;
  /** Dark type on a light picture (the drawing). */
  light?: boolean;
  /** Lie under the transparent header (homepage) instead of below it. */
  underHeader?: boolean;
  /** Where the interesting part of the picture is, wide and tall screens. */
  focus?: [number, number];
  serif: string;
  /** Shown at once, and for good where there is no WebGL: the scene's first frame. */
  photo: { src: string; alt: string };
  /** The photograph the scene plays with, when that is not `photo` itself. */
  source?: string;
  title: string;
  text: string;
  acts: Act[];
  wipe: [string, string];
  children: React.ReactNode; // the Call / Text buttons
};

const ss = (a: number, b: number, v: number) => {
  const x = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
// When each act is on screen, as [in from, in to, out from, out to].
const WINDOWS = [[-1, -0.5, 0.13, 0.2], [0.24, 0.31, 0.42, 0.48], [0.52, 0.59, 0.69, 0.75], [0.79, 0.86, 2, 3]];

export function Film({ scene, light, underHeader, focus = [0.75, 0.93], serif, photo, source, title, text, acts, wipe, children }: Props) {
  const [wide, tall] = focus;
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
    for (const [type, src] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, SCENES[scene]]] as const) {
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
    const uni = { T: u("T"), W: u("W"), R: u("R"), t: u("t"), s: u("s"), M: u("M"), foc: u("foc") };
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
    let aim: [number, number] | null = null;
    const torch: [number, number] = [wide, 0.4];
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
      aim = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
    }, on);
    for (const ev of ["pointerleave", "pointerup", "pointercancel"] as const) st.addEventListener(ev, () => { last = null; if (ev !== "pointerup") aim = null; }, on);

    // Sharpness drops a step on a device that can't keep up.
    let scale = Math.min(devicePixelRatio || 1, 1.5);
    let running = false, smooth = progress, n = 0, prev = 0, slow = 0;
    const frame = (ms: number) => {
      raf = requestAnimationFrame(frame);
      if (prev && ms - prev < 200) slow = slow * 0.95 + (ms - prev) * 0.05;
      const dt = prev ? Math.min(ms - prev, 1000) : 16;
      prev = ms;
      if (slow > 30 && scale > 0.6) { scale *= 0.75; slow = 0; }
      const w = Math.round(st.clientWidth * scale), h = Math.round(st.clientHeight * scale);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      // By elapsed time, so it feels the same at 60 and 120 frames a second.
      const ease = 1 - Math.exp(-dt / 130);
      smooth += (progress - smooth) * ease;
      if (++n % 3 === 0) { mc.fillStyle = "rgba(0,0,0,.012)"; mc.fillRect(0, 0, 320, 200); }
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
      gl.uniform1i(uni.T, 0);
      gl.uniform1i(uni.W, 1);
      gl.uniform2f(uni.R, w, h);
      gl.uniform1f(uni.t, (ms / 1000) % 3600 + 40);
      // The torch follows the pointer; left alone it wanders by itself.
      const idle = ms / 1000;
      const rest: [number, number] = w < h
        ? [0.5 + 0.22 * Math.sin(idle * 0.5), 0.6 + 0.09 * Math.sin(idle * 0.83)]
        : [wide + 0.02 + 0.09 * Math.sin(idle * 0.5), 0.38 + 0.1 * Math.sin(idle * 0.83)];
      const to = aim ?? rest;
      torch[0] += (to[0] - torch[0]) * ease;
      torch[1] += (to[1] - torch[1]) * ease;
      gl.uniform2f(uni.M, torch[0], torch[1]);
      gl.uniform1f(uni.s, smooth);
      gl.uniform1f(uni.foc, w < h ? tall : wide);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (n === 1) cv.style.opacity = "1";
    };
    // A lost context (phones do this in the background) falls back to the photo.
    cv.addEventListener("webglcontextlost", () => { cancelAnimationFrame(raf); io?.disconnect(); cv.style.opacity = "0"; }, on);

    const picture = source ? new window.Image() : img;
    if (source) picture.src = source;
    picture.decode().catch(() => {}).then(() => {
      if (off.signal.aborted || !picture.naturalWidth) return;
      gl.activeTexture(gl.TEXTURE0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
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
  }, [scene, wide, tall, source]);

  return (
    <section ref={film} id="film" className={`${css.film} ${underHeader ? css.under : css.below} ${light ? css.light : ""}`} style={{ "--wide": wide, "--tall": tall } as React.CSSProperties}>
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
