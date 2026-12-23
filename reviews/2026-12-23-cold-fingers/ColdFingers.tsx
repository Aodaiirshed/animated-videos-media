import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Face} from './v5/Face';
import {Hit, Flash, KeyLight, whip} from './v5/fx';
import {HookTitle} from './v5/Hook';
import T from '../public/audio/WonderColdFingers_scenes.json';

/* WonderSynapse 23 Dec 2026 — "Why cold fingers fumble" (cold → sympathetic vasoconstriction in the hands → less warm blood to the
   fingers, more kept in the core to protect the heart and vital organs → fingertips cool → touch sensitivity drops (numb) and cold
   muscles contract slower and weaker → dexterity drops).
   All story scenes new. Focus camera / Tag / Stamp / Doctor follow the BrainFreeze/Heartburn kit pattern.
   HOOKTEST symptom (odd date): frame 0 = a shivering face and a big hand at a front door, the key already slipping out of the fingers.
   Key colour: periwinkle snow dusk + warm amber porch light, coral scarf, cyan rim (new vs 18–22 Dec). */
const timing = T as unknown as Timing;
const C = {bg: '#06121f', ink: '#0b2a3a', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', bone: '#e9f2ff', amber: '#ffb347',
  skin: '#e7ae86', skinD: '#c98563', cold: '#c9d2f0', coldD: '#8e9cc9', blood: '#ff4d5e', bloodD: '#b81f35', coat: '#27406e', wood: '#7a4a2a', brass: '#e8b54a'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';
const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b), k = Math.max(0, Math.min(1, t));
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
};

/* ---------- backgrounds + HUD ---------- */
const SnowBg: React.FC<{f: number; lamp?: number}> = ({f, lamp = 1}) => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #dfe7ff 0%, #b9c8f6 45%, #8fa3e6 100%)'}}>
    <div style={{position: 'absolute', left: -260, top: -220, width: 900, height: 900, borderRadius: 450, background: `radial-gradient(circle, rgba(255,196,110,${0.85 * lamp}) 0%, rgba(255,170,80,${0.35 * lamp}) 40%, rgba(255,170,80,0) 70%)`}} />
  </AbsoluteFill>
);
const Snow: React.FC<{f: number; n?: number; near?: boolean}> = ({f, n = 40, near = false}) => (
  <svg width={W} height={H} style={{position: 'absolute', pointerEvents: 'none'}}>
    {new Array(n).fill(0).map((_, i) => {
      const r = (k: string) => random(`sn${near ? 'n' : 'f'}${i}${k}`);
      const sp = near ? 5 + r('s') * 4 : 1.6 + r('s') * 1.6;
      const y = ((r('y') * H + f * sp) % (H + 60)) - 30;
      const x = r('x') * W + Math.sin(f / 30 + i) * (near ? 30 : 14);
      return <circle key={i} cx={x} cy={y} r={near ? 9 + r('r') * 9 : 3 + r('r') * 4} fill="#ffffff" opacity={near ? 0.85 : 0.75} />;
    })}
  </svg>
);
const LabBg: React.FC<{f: number; tint?: string}> = ({f, tint = C.cyan}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, #1d4f86 0%, #142b57 50%, #0a1530 92%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.09}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.5) % 72)} x2={W} y2={i * 72 + ((f * 0.5) % 72)} stroke={tint} strokeWidth={1} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={tint} strokeWidth={1} />)}
    </svg>
  </AbsoluteFill>
);
type Cam = {fx: number; fy: number; s: number};
const Focus: React.FC<Cam & {cx?: number; cy?: number; children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 900, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
);
const camAt = (f: number, keys: [number, Cam][]): Cam => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, A] = keys[i], [b, B] = keys[i + 1];
    if (f <= b) {
      const t = inOut(Math.max(0, Math.min(1, (f - a) / Math.max(1, b - a))));
      return {fx: A.fx + (B.fx - A.fx) * t, fy: A.fy + (B.fy - A.fy) * t, s: A.s + (B.s - A.s) * t};
    }
  }
  return keys[keys.length - 1][1];
};
const Tag: React.FC<{y: number; color: string; text: string; o: number; size?: number}> = ({y, color, text, o, size = 64}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: o, pointerEvents: 'none'}}>
    <div style={{scale: String(0.85 + 0.15 * o), fontFamily: sora, fontWeight: 800, fontSize: size, color, padding: '8px 26px', border: `5px solid ${color}`, borderRadius: 16, background: 'rgba(10,21,48,0.9)', boxShadow: `0 0 26px ${color}`, whiteSpace: 'nowrap', letterSpacing: 2}}>{text}</div>
  </div>
);
const Stamp: React.FC<{f: number; at: number; text: string; color: string; y: number; size?: number; until?: number}> = ({f, at, text, color, y, size = 130, until = 1e9}) => {
  if (f < at) return null;
  const q = interpolate(f, [at, at + 5], [0, 1], clamp) * interpolate(f, [until - 6, until], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: size, letterSpacing: 4, color, scale: String(1.45 - 0.45 * interpolate(f, [at, at + 5], [0, 1], clamp)), opacity: q, rotate: '-4deg', textShadow: `0 0 30px ${color}, 0 8px 0 #000, 0 0 6px #000`}}>{text}</div>
  );
};
const Doctor: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 46, right: 46, top: 70, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 44, lineHeight: 1.22, color: '#e8fbff', padding: '14px 16px', borderRadius: 18, background: 'rgba(10,21,48,0.94)', border: `4px solid ${C.coral}`, opacity: o}}>
    Colour changes that don't fade<br />after warming, or sores? <span style={{color: C.coral}}>Talk to a doctor.</span>
  </div>
);
const Footer: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: '#22356b', letterSpacing: 6, opacity: o}}>WONDERSYNAPSE</div>
);

/* ---------- HAND: the person's right hand, palm toward the viewer (thumb on screen right), in its own 600x1000 space ---------- */
const FING = [
  {x: 165, w: 62, top: 262},
  {x: 245, w: 72, top: 176},
  {x: 330, w: 76, top: 146},
  {x: 414, w: 72, top: 190},
];
const BASE = 450;
const THUMB = {x0: 452, y0: 640, x1: 560, y1: 452, w: 82};
type HandP = {f: number; cold?: number; xr?: number; sq?: number; curl?: number; keyDrop?: number; keyShow?: number; shiver?: number; tipGlow?: number};
const Hand: React.FC<HandP> = ({f, cold = 0, xr = 0, sq = 0, curl = 0, keyDrop = 0, keyShow = 1, shiver = 0, tipGlow = 0}) => {
  const skin = mix(C.skin, C.cold, cold * 0.75);
  const skinD = mix(C.skinD, C.coldD, cold * 0.75);
  const tip = mix(C.skin, '#eef2ff', cold);
  const sk = 1 - 0.78 * xr; // skin opacity in x-ray mode
  const jit = shiver * Math.sin(f * 2.1) * 4;
  // vessels: radial (thumb side), ulnar, palmar arch, digital arteries
  const vw = (base: number) => base * (1 - 0.62 * sq);
  const flowSp = 1 - 0.75 * sq;
  const vessels = [
    `M420 1000 L428 760 Q434 640 470 600 L530 500`, // radial → thumb
    `M200 1000 L196 760 Q192 620 230 560`, // ulnar
    `M232 560 Q330 520 452 588`, // palmar arch
    ...FING.map((g) => `M${g.x < 330 ? g.x + 10 : g.x - 6} ${g.x < 300 ? 560 - (g.x - 165) * 0.1 : 548} L${g.x} ${BASE - 20} L${g.x} ${g.top + 34}`),
  ];
  const curlY = (i: number) => curl * (60 + i * 6);
  return (
    <svg width={600} height={1000} viewBox="0 0 600 1000" style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id="hg6"><feGaussianBlur stdDeviation="6" /></filter>
        <linearGradient id="armG" x1="0" x2="1"><stop offset="0" stopColor={skinD} /><stop offset="0.5" stopColor={skin} /><stop offset="1" stopColor={skinD} /></linearGradient>
      </defs>
      <g transform={`translate(${jit} 0)`}>
        {/* coat sleeve */}
        <path d="M120 1000 L150 790 Q310 760 470 790 L500 1000 Z" fill={C.coat} stroke="#1a2c52" strokeWidth={6} />
        <path d="M146 800 Q310 770 474 800 L470 830 Q310 800 150 830 Z" fill="#3c5a92" />
        {/* palm */}
        <path d="M134 470 Q130 420 180 420 L440 420 Q480 420 478 470 L470 640 Q462 780 330 790 L250 790 Q150 780 140 660 Z" fill={skin} fillOpacity={sk} stroke={skinD} strokeWidth={6} />
        {/* thumb */}
        <g transform={`rotate(${-12 + 8 * curl} ${THUMB.x0} ${THUMB.y0})`}>
          <line x1={THUMB.x0} y1={THUMB.y0} x2={THUMB.x1} y2={THUMB.y1} stroke={skinD} strokeWidth={THUMB.w + 12} strokeLinecap="round" strokeOpacity={Math.max(sk, 0.35)} />
          <line x1={THUMB.x0} y1={THUMB.y0} x2={THUMB.x1} y2={THUMB.y1} stroke={skin} strokeWidth={THUMB.w} strokeLinecap="round" strokeOpacity={sk} />
          <circle cx={THUMB.x1 - 4} cy={THUMB.y1 + 6} r={30} fill={tip} opacity={cold * 0.8 * sk} />
        </g>
        {/* fingers */}
        {FING.map((g, i) => (
          <g key={i} transform={`translate(0 ${curlY(i)})`}>
            <rect x={g.x - g.w / 2 - 6} y={g.top - 6} width={g.w + 12} height={BASE - g.top + 30 - curlY(i)} rx={g.w / 2 + 6} fill={skinD} fillOpacity={Math.max(sk, 0.35)} />
            <rect x={g.x - g.w / 2} y={g.top} width={g.w} height={BASE - g.top + 24 - curlY(i)} rx={g.w / 2} fill={skin} fillOpacity={sk} />
            {[0.38, 0.66].map((k, j) => <line key={j} x1={g.x - g.w * 0.28} y1={g.top + (BASE - g.top) * k} x2={g.x + g.w * 0.28} y2={g.top + (BASE - g.top) * k} stroke={skinD} strokeWidth={4} strokeLinecap="round" opacity={0.7 * sk} />)}
            {/* cold fingertips: pale, bluish */}
            <ellipse cx={g.x} cy={g.top + 40} rx={g.w / 2 - 2} ry={46} fill={tip} opacity={cold * 0.85 * sk} />
            {tipGlow > 0 ? <ellipse cx={g.x} cy={g.top + 36} rx={g.w / 2 + 16} ry={60} fill="none" stroke={C.cyan} strokeWidth={8} opacity={tipGlow} /> : null}
          </g>
        ))}
        {/* x-ray: arteries narrowing, blood flow slowing */}
        {xr > 0 ? (
          <g opacity={xr}>
            {vessels.map((d, i) => (
              <g key={i}>
                <path d={d} stroke={C.bloodD} strokeWidth={vw(i < 2 ? 34 : 22) + 6} fill="none" strokeLinecap="round" />
                <path d={d} stroke={C.blood} strokeWidth={vw(i < 2 ? 34 : 22)} fill="none" strokeLinecap="round" />
                <path d={d} stroke="#ffe2d6" strokeWidth={Math.max(3, vw(i < 2 ? 12 : 8))} fill="none" strokeLinecap="round" pathLength={1000} strokeDasharray={`${40} ${90 + 160 * sq}`} strokeDashoffset={-((f * 14 * flowSp + i * 60) % 1000)} opacity={0.9 - 0.4 * sq} />
              </g>
            ))}
            {/* squeeze arrows on the narrowing */}
            {sq > 0.05 ? [[428, 720], [196, 720], [330, 300]].map(([x, y], i) => (
              <g key={i} opacity={Math.min(1, sq * 2)}>
                <path d={`M${x - 56 - 10 * sq} ${y} l22 -14 l0 28 z`} fill={C.cyan} />
                <path d={`M${x + 56 + 10 * sq} ${y} l-22 -14 l0 28 z`} fill={C.cyan} />
              </g>
            )) : null}
          </g>
        ) : null}
        {/* key, pinched between thumb and index; slips and falls */}
        {keyShow > 0 ? (
          <g transform={`translate(${520 + 40 * keyDrop} ${380 + 640 * keyDrop * keyDrop}) rotate(${-10 + 160 * keyDrop}) scale(1.4)`} opacity={keyShow}>
            <circle cx={-34} cy={0} r={34} fill="none" stroke={C.brass} strokeWidth={18} />
            <rect x={-6} y={-11} width={150} height={22} rx={6} fill={C.brass} stroke="#9a6d1c" strokeWidth={4} />
            <path d="M100 11 l0 18 l14 0 l0 -10 l12 0 l0 14 l14 0 l0 -22 Z" fill={C.brass} stroke="#9a6d1c" strokeWidth={4} />
          </g>
        ) : null}
      </g>
    </svg>
  );
};
const HandAt: React.FC<{x: number; y: number; s: number; rot?: number; children: React.ReactNode}> = ({x, y, s, rot = 0, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 600, height: 1000, transformOrigin: '0 0', transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${s})`}}>{children}</div>
);

/* ---------- DOOR SET: shivering face + hand at the lock (world = screen coords) ---------- */
const HAND0 = {x: 330, y: 760, s: 1.02};
type DoorP = {f: number; cold?: number; keyDrop?: number; keyShow?: number; expr?: any; to?: any; t?: number; fp?: any; xr?: number; sq?: number; curl?: number; gaze?: [number, number]; tipGlow?: number};
const Door: React.FC<DoorP> = ({f, cold = 0.6, keyDrop = 0, keyShow = 1, expr = 'worry', to, t = 0, fp, xr = 0, sq = 0, curl = 0, gaze = [0.5, 0.45], tipGlow = 0}) => {
  const shiver = Math.sin(f * 1.7) * 3;
  const puff = (f % 50) / 50;
  return (
    <>
      {/* door frame + lock on the right */}
      <div style={{position: 'absolute', left: 900, top: 0, width: 260, height: H, background: 'linear-gradient(90deg, #5a341c, #8a5733 40%, #6b4024)', boxShadow: '-12px 0 30px rgba(0,0,0,0.25)'}} />
      <div style={{position: 'absolute', left: 930, top: 1090, width: 110, height: 230, borderRadius: 26, background: 'linear-gradient(180deg, #f6d27a, #c9902e)', border: '5px solid #8a611a'}}>
        <div style={{position: 'absolute', left: 40, top: 70, width: 30, height: 30, borderRadius: 15, background: '#2a1a08'}} />
        <div style={{position: 'absolute', left: 49, top: 92, width: 12, height: 44, background: '#2a1a08'}} />
      </div>
      {/* face (shivering, breath puffs) */}
      <div style={{position: 'absolute', inset: 0, transform: `translate(${shiver}px, 0)`}}>
        <Face x={430} y={470} size={520} hair="short" hairColor="#3a2416" skin={C.skin} rim={C.cyan} shirt={C.coat} expression={expr} to={to} t={t} params={fp} seed={23} gaze={gaze} />
        {/* scarf */}
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
          <path d="M240 780 Q430 850 620 780 L640 850 Q430 930 220 850 Z" fill={C.coral} stroke="#c94848" strokeWidth={6} />
          <path d="M520 830 L560 1010 L500 1010 L470 850 Z" fill={C.coral} stroke="#c94848" strokeWidth={6} />
          {[0, 1].map((k) => {
            const u = (puff + k * 0.5) % 1;
            return <ellipse key={k} cx={470 + u * 160} cy={640 - u * 60} rx={30 + u * 70} ry={20 + u * 40} fill="#ffffff" opacity={0.6 * (1 - u)} />;
          })}
        </svg>
      </div>
      <HandAt {...HAND0}>
        <Hand f={f} cold={cold} xr={xr} sq={sq} curl={curl} keyDrop={keyDrop} keyShow={keyShow} shiver={0.6} tipGlow={tipGlow} />
      </HandAt>
    </>
  );
};

/* ---------- BODY: front-view x-ray silhouette with blood routing (person's left = screen right) ---------- */
const HEARTP = {x: 575, y: 760};
const HEART = 'M0 -60 C26 -84 70 -72 76 -34 C82 4 58 38 26 66 C12 78 2 88 -4 96 C-20 70 -60 40 -72 8 C-84 -28 -62 -70 -26 -66 C-16 -64 -6 -62 0 -60 Z';
const ARM_L = 'M560 700 Q470 610 360 640 Q290 700 270 900 Q250 1080 236 1280'; // to screen-left hand (person's right)
const ARM_R = 'M580 700 Q650 610 740 640 Q810 700 830 900 Q850 1080 864 1280';
const CORE = 'M575 760 Q470 880 470 1020 Q480 1140 575 1160 Q680 1140 690 1020 Q690 880 575 760';
const HEAD = 'M575 700 L560 520 Q550 420 540 330';
const Body: React.FC<{f: number; sq?: number; warm?: number; heartHi?: number; cold?: number}> = ({f, sq = 0, warm = 0, heartHi = 0, cold = 0}) => {
  const beat = 1 + 0.06 * Math.max(0, Math.sin((f / FPS) * Math.PI * 2 * 1.15)) ** 6;
  const handCol = mix('#ff9a7a', '#bfe9ff', cold);
  const flow = (d: string, k: number, w: number, sp: number, o: number, key: string) => (
    <g key={key}>
      <path d={d} stroke={C.bloodD} strokeWidth={w + 6} fill="none" strokeLinecap="round" opacity={0.8} />
      <path d={d} stroke={C.blood} strokeWidth={w} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#ffe2d6" strokeWidth={Math.max(3, w * 0.4)} fill="none" strokeLinecap="round" pathLength={1000} strokeDasharray={`30 ${k}`} strokeDashoffset={-((f * sp) % 1000)} opacity={o} />
    </g>
  );
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <radialGradient id="warmG"><stop offset="0" stopColor="#ffb347" stopOpacity={0.85} /><stop offset="0.6" stopColor="#ff7a2f" stopOpacity={0.35} /><stop offset="1" stopColor="#ff7a2f" stopOpacity={0} /></radialGradient>
        <filter id="bb14"><feGaussianBlur stdDeviation="14" /></filter>
      </defs>
      {/* silhouette */}
      <g fill="#16305f" stroke={C.cyan} strokeWidth={7} opacity={0.96}>
        <circle cx={540} cy={300} r={118} />
        <path d="M500 410 L580 410 L590 470 L700 500 Q790 520 800 600 L876 1260 Q880 1310 840 1316 Q812 1318 806 1280 L742 760 L730 1200 L640 1240 L440 1240 L350 1200 L338 760 L274 1280 Q268 1318 240 1316 Q200 1310 204 1260 L280 600 Q290 520 380 500 L490 470 Z" />
      </g>
      {/* warmth kept in the core */}
      <ellipse cx={575} cy={930} rx={300 + 40 * warm} ry={380 + 40 * warm} fill="url(#warmG)" opacity={0.25 + 0.75 * warm} />
      {/* blood routes: arms thin + slow when squeezed, core loop busy */}
      {flow(ARM_L, 140 + 300 * sq, 22 * (1 - 0.6 * sq), 12 * (1 - 0.7 * sq), 0.9 - 0.5 * sq, 'al')}
      {flow(ARM_R, 140 + 300 * sq, 22 * (1 - 0.6 * sq), 12 * (1 - 0.7 * sq), 0.9 - 0.5 * sq, 'ar')}
      {flow(HEAD, 120, 20, 12, 0.9, 'hd')}
      {flow(CORE, 120 - 50 * sq, 26, 12 + 10 * sq, 0.95, 'co')}
      {/* hands: cold glow */}
      {[[236, 1290], [864, 1290]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={70} fill={handCol} opacity={0.5} filter="url(#bb14)" />
          <circle cx={x} cy={y} r={40} fill={handCol} opacity={0.85} />
        </g>
      ))}
      {/* heart */}
      <g transform={`translate(${HEARTP.x} ${HEARTP.y}) rotate(-18) scale(${beat * (1 + 0.15 * heartHi)})`}>
        {heartHi > 0 ? <path d={HEART} fill="none" stroke={C.amber} strokeWidth={14} opacity={heartHi} transform="scale(1.35)" /> : null}
        <path d={HEART} fill="#e2405a" stroke="#ffd0d8" strokeWidth={5} />
      </g>
    </svg>
  );
};

/* ---------- SKIN: fingertip cross-section with touch receptors and their nerves ---------- */
const SURF = 820;
const Skin: React.FC<{f: number; cold?: number; press?: number; signal?: number}> = ({f, cold = 0, press = 0, signal = 1}) => {
  const dip = 40 * press;
  const rec = [180, 400, 620, 840];
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs><filter id="sb8"><feGaussianBlur stdDeviation="8" /></filter></defs>
      {/* air above, key edge pressing down */}
      <rect x={-200} y={0} width={W + 400} height={SURF} fill={mix('#ffd9a8', '#cfe2ff', cold)} opacity={0.18} />
      <g transform={`translate(0 ${-260 + 260 * press})`}>
        <rect x={300} y={430} width={480} height={120} rx={20} fill={C.brass} stroke="#9a6d1c" strokeWidth={6} />
        <path d="M300 550 L780 550 L760 590 L320 590 Z" fill="#c9902e" />
      </g>
      {/* epidermis (ridged), dermis */}
      <path d={`M-200 ${SURF} ${new Array(32).fill(0).map((_, i) => { const x = -200 + i * 48; const d = Math.max(0, 1 - Math.abs(x - 540) / 280) * dip; return `Q${x + 24} ${SURF - 18 + d} ${x + 48} ${SURF + d}`; }).join(' ')} L${W + 200} ${H} L-200 ${H} Z`} fill={mix('#f2b79a', '#d8dcf2', cold * 0.8)} />
      <rect x={-200} y={SURF + 110} width={W + 400} height={H} fill={mix('#e98f7c', '#a9b4de', cold * 0.8)} />
      {/* frost on the surface */}
      {cold > 0.05 ? new Array(16).fill(0).map((_, i) => {
        const x = 30 + i * 66, o = Math.max(0, Math.min(1, cold * 1.6 - (i % 4) * 0.15));
        return <path key={i} d={`M${x} ${SURF - 10} l0 -36 M${x - 16} ${SURF - 28} l32 0 M${x - 12} ${SURF - 40} l24 24 M${x + 12} ${SURF - 40} l-24 24`} stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={o} />;
      }) : null}
      {/* touch receptors + nerve fibres */}
      {rec.map((x, j) => {
        const nearKey = Math.abs(x - 540) < 260;
        const d = Math.max(0, 1 - Math.abs(x - 540) / 280) * dip;
        const fire = nearKey ? press * signal : 0;
        const col = mix('#ffd27a', '#8fa0c8', cold);
        return (
          <g key={j}>
            <path d={`M${x} ${SURF + 120 + d} C${x - 30} ${SURF + 380} ${x + 40} ${SURF + 600} ${x + 10} ${H}`} stroke={col} strokeWidth={12} fill="none" strokeLinecap="round" />
            <ellipse cx={x} cy={SURF + 80 + d} rx={34} ry={50} fill={mix('#fff0c8', '#c8d0ea', cold)} stroke={col} strokeWidth={7} />
            {[0, 1, 2].map((k) => <path key={k} d={`M${x - 22} ${SURF + 56 + d + k * 18} Q${x} ${SURF + 46 + d + k * 18} ${x + 22} ${SURF + 56 + d + k * 18}`} stroke={col} strokeWidth={4} fill="none" />)}
            {fire > 0.05 ? <circle cx={x} cy={SURF + 80 + d} r={70} fill={mix(C.amber, C.cyan, cold)} opacity={0.4 * fire} filter="url(#sb8)" /> : null}
            {/* signal pulses going down the nerve toward the brain; fewer + dimmer when cold */}
            {fire > 0.05 ? [0, 1, 2, 3].map((q) => {
              if (q >= Math.round(1 + 3 * signal)) return null;
              const u = ((f * (0.035 + 0.03 * signal) + q / 4 + j * 0.13) % 1);
              return <circle key={q} cx={x + Math.sin(u * 5) * 18} cy={SURF + 140 + d + u * 820} r={14} fill="#fff6dc" stroke={C.amber} strokeWidth={5} opacity={(1 - u) * (0.35 + 0.65 * signal)} />;
            }) : null}
          </g>
        );
      })}
    </svg>
  );
};

/* ---------- ARM: side view; a finger-bending muscle in the forearm pulls a tendon that curls the finger ---------- */
const Arm: React.FC<{f: number; cold?: number; pull?: number}> = ({f, cold = 0, pull = 0}) => {
  const mus = mix('#ff6b6b', '#8fa6e8', cold);
  const skin = mix(C.skin, C.cold, cold * 0.7);
  const bend = pull; // 0..1 finger curl
  const bulge = 1 + 0.18 * pull;
  // finger joints (side view, pointing right)
  const k0: [number, number] = [860, 980];
  const a1 = 30 * bend, a2 = 55 * bend;
  const L1 = 90, L2 = 70;
  const k1: [number, number] = [k0[0] + L1 * Math.cos((a1 * Math.PI) / 180), k0[1] + L1 * Math.sin((a1 * Math.PI) / 180)];
  const k2: [number, number] = [k1[0] + L2 * Math.cos(((a1 + a2) * Math.PI) / 180), k1[1] + L2 * Math.sin(((a1 + a2) * Math.PI) / 180)];
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', transform: 'scale(1, 1.6)', transformOrigin: '540px 1000px'}}>
      <defs><filter id="ab6"><feGaussianBlur stdDeviation="6" /></filter></defs>
      {/* forearm + hand outline (x-ray) */}
      <path d="M-40 860 Q300 820 640 880 L800 920 Q860 930 870 960 L870 1010 Q850 1040 790 1040 L640 1060 Q300 1110 -40 1090 Z" fill={skin} fillOpacity={0.28} stroke={C.cyan} strokeWidth={6} />
      {/* bones */}
      <path d="M-40 940 L640 950" stroke={C.bone} strokeWidth={22} strokeLinecap="round" opacity={0.6} />
      <path d="M-40 1010 L640 1000" stroke={C.bone} strokeWidth={22} strokeLinecap="round" opacity={0.6} />
      <path d="M640 975 L860 980" stroke={C.bone} strokeWidth={18} strokeLinecap="round" opacity={0.6} />
      <path d={`M${k0[0]} ${k0[1]} L${k1[0]} ${k1[1]} L${k2[0]} ${k2[1]}`} stroke={skin} strokeWidth={56} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.9} />
      <path d={`M${k0[0]} ${k0[1]} L${k1[0]} ${k1[1]} L${k2[0]} ${k2[1]}`} stroke={C.bone} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.7} />
      {/* muscle belly */}
      <ellipse cx={300 - 30 * pull} cy={1040} rx={230 * (1 - 0.1 * pull)} ry={46 * bulge} fill={mus} stroke="#fff0f0" strokeWidth={5} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${120 + i * 70 - 30 * pull} ${1040 - 26 * bulge} Q${150 + i * 70 - 30 * pull} 1040 ${120 + i * 70 - 30 * pull} ${1040 + 26 * bulge}`} stroke="#fff0f0" strokeWidth={3} fill="none" opacity={0.6} />)}
      {/* tendon to the fingertip */}
      <path d={`M${530 - 30 * pull} 1040 L700 1030 L${k0[0]} ${k0[1] + 26} L${k1[0]} ${k1[1] + 22} L${k2[0]} ${k2[1] + 10}`} stroke="#f4f7ff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* pull arrow */}
      <path d={`M${460 - 30 * pull} 1140 L${260 - 30 * pull} 1140`} stroke={mus} strokeWidth={14 * (0.4 + 0.6 * (1 - cold))} strokeLinecap="round" opacity={0.3 + 0.7 * Math.min(1, pull * 2)} />
      <path d={`M${290 - 30 * pull} 1112 L${250 - 30 * pull} 1140 L${290 - 30 * pull} 1168`} stroke={mus} strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.3 + 0.7 * Math.min(1, pull * 2)} />
      {cold > 0.05 ? new Array(10).fill(0).map((_, i) => {
        const x = 110 + i * 42, y = 1040 + Math.sin(i * 1.7) * 30;
        return <path key={i} d={`M${x} ${y - 14} l0 28 M${x - 12} ${y} l24 0`} stroke="#ffffff" strokeWidth={4} strokeLinecap="round" opacity={cold * 0.9} />;
      }) : null}
    </svg>
  );
};

/* ===== 1. HOOK — symptom on a person: shivering face, key slipping out of cold fingers at the door ===== */
const NOTITLE = false;
const OPEN: string = 'A';
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const purpose = wf('hook', 'purpose');
  return (
    <AbsoluteFill>
      <SnowBg f={f} />
      <Snow f={f} n={36} />
      <KeyLight cx={420} cy={620} strength={0.25} color="255,236,200" />
      <Hit f={f} at={0} amp={10} zoom={0.05}>
        <Focus {...camAt(f, [[0, OPEN === 'B' ? {fx: 640, fy: 1080, s: 1.4} : {fx: 560, fy: 960, s: 1.0}], [d, {fx: 600, fy: 1010, s: 1.1}]])}>
          <Door f={f} cold={0.65} keyDrop={interpolate(f, [6, 30], [0, 1], clamp)} keyShow={interpolate(f, [26, 32], [1, 0], clamp)} expr="worry" to="shock" t={lerp(f, [4, 14], [0, 1])} fp={{browTilt: 0.8}} gaze={[0.45, 0.6]} curl={interpolate(f, [0, 10, 30], [0.15, 0.35, 0.1], clamp)} />
        </Focus>
      </Hit>
      <Snow f={f} n={10} near />
      {NOTITLE ? null : <HookTitle words={['COLD', 'FINGERS', 'FAIL', 'ON PURPOSE']} f={f} y={84} size={112} gap={5} accentWords={[3]} accent={C.coral} color="#ffffff" />}
      <Stamp f={f} at={purpose - 2} text="ON PURPOSE?" color={C.cyan} y={1380} size={96} until={d + 10} />
      <Flash f={f} at={0} color="#fff6d0" peak={0.12} dur={4} />
    </AbsoluteFill>
  );
};
/* ===== 2. SQUEEZE — push into the hand; the skin goes x-ray; the arteries squeeze narrow, flow slows ===== */
const Squeeze: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const vessels = wf('squeeze', 'vessels'), squeeze = wf('squeeze', 'squeeze');
  const cam = camAt(f, [[0, {fx: 600, fy: 1010, s: 1.1}], [vessels, {fx: 640, fy: 1240, s: 1.7}], [d, {fx: 640, fy: 1220, s: 1.8}]]);
  return (
    <AbsoluteFill>
      <SnowBg f={f} lamp={0.6} />
      <Focus {...cam}>
        <Door f={f} cold={0.7} keyShow={0} expr="worry" xr={lerp(f, [0, vessels + 4], [0, 1])} sq={lerp(f, [squeeze - 4, squeeze + 14], [0, 1])} />
      </Focus>
      <Snow f={f} n={8} near />
      <Tag y={300} color={C.blood} text="BLOOD VESSELS" o={lerp(f, [vessels, vessels + 6], [0, 1]) * lerp(f, [squeeze - 6, squeeze], [1, 0])} />
      <Stamp f={f} at={squeeze} text="SQUEEZE" color={C.cyan} y={290} size={120} />
    </AbsoluteFill>
  );
};
/* ===== 3. CORE — pull way back to the whole body: arm flow thins, the torso loop stays busy and warm ===== */
const Core: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const less = wf('core', 'Less'), deep = wf('core', 'deep');
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, -1)}}>
        <LabBg f={f} />
        <Focus {...camAt(f, [[0, {fx: 864, fy: 1290, s: 2.4}], [18, {fx: 555, fy: 860, s: 1.0}], [d, {fx: 555, fy: 880, s: 1.06}]])}>
          <Body f={f} sq={lerp(f, [less, less + 20], [0.3, 1])} warm={lerp(f, [deep - 4, deep + 10], [0.2, 1])} cold={lerp(f, [less, deep], [0.3, 1])} />
        </Focus>
      </div>
      <Tag y={1440} color={C.cyan} text="LESS TO THE HANDS" o={lerp(f, [less + 4, less + 10], [0, 1]) * lerp(f, [deep - 6, deep], [1, 0])} size={58} />
      <Tag y={1440} color={C.amber} text="WARMTH STAYS IN" o={lerp(f, [deep, deep + 6], [0, 1])} size={62} />
    </AbsoluteFill>
  );
};
/* ===== 4. QUESTION — back on the face: staring at the pale fingers ===== */
const Question: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const give = wf('question', 'give');
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, 1)}}>
        <SnowBg f={f} />
        <Snow f={f} n={30} />
        <Focus {...camAt(f, [[0, {fx: 500, fy: 760, s: 1.35}], [d, {fx: 500, fy: 790, s: 1.48}]])}>
          <Door f={f} cold={0.85} keyShow={0} expr="worry" to="pain" t={lerp(f, [give - 6, give + 6], [0, 0.6])} gaze={[0.4, 0.9]} tipGlow={lerp(f, [give, give + 6], [0, 0.9])} curl={0.25} />
        </Focus>
      </div>
      <Tag y={300} color={C.cyan} text="WHY GIVE UP FINGERS?" o={lerp(f, [give - 4, give + 2], [0, 1])} size={58} />
    </AbsoluteFill>
  );
};
/* ===== 5. REVEAL — signature: travel back into the body to the warm, beating heart; CORE FIRST ===== */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const protect = wf('reveal', 'protect'), heart = wf('reveal', 'heart'), heat = wf('reveal', 'heat');
  return (
    <AbsoluteFill>
      <LabBg f={f} tint={C.amber} />
      <Hit f={f} at={heart} amp={8} zoom={0.04}>
        <Focus {...camAt(f, [[0, {fx: 555, fy: 880, s: 1.06}], [protect + 4, {fx: 570, fy: 860, s: 1.5}], [heart + 4, {fx: 575, fy: 780, s: 2.5}], [d, {fx: 575, fy: 800, s: 2.2}]])}>
          <Body f={f} sq={1} warm={1} cold={1} heartHi={lerp(f, [heart - 2, heart + 6], [0, 1])} />
        </Focus>
      </Hit>
      <Stamp f={f} at={protect} text="CORE FIRST" color={C.amber} y={280} size={124} />
      <Tag y={1420} color="#ffffff" text="HEART + VITAL ORGANS" o={lerp(f, [heart, heart + 6], [0, 1])} size={54} />
      <Flash f={f} at={heat} color="#ffd9a0" peak={0.18} dur={6} />
    </AbsoluteFill>
  );
};
/* ===== 6. COOL — fingertip close-up: warmth drains, frost creeps in ===== */
const Cool: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cool = wf('cool', 'cool');
  const c = lerp(f, [4, cool + 10], [0.35, 1]);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, -1)}}>
        <SnowBg f={f} lamp={0.4} />
        <Focus {...camAt(f, [[0, {fx: 650, fy: 1020, s: 2.1}], [d, {fx: 668, fy: 960, s: 2.6}]])}>
          <Door f={f} cold={c} keyShow={0} expr="worry" curl={0.2} tipGlow={lerp(f, [cool, cool + 6], [0, 0.9])} />
        </Focus>
        <Snow f={f} n={14} near />
      </div>
      <Tag y={300} color={C.cyan} text="FINGERTIPS COOL" o={lerp(f, [cool - 4, cool + 2], [0, 1])} />
    </AbsoluteFill>
  );
};
/* ===== 7. NUMB — iris into the fingertip skin: a press fires touch receptors; as it chills, fewer, dimmer signals ===== */
const Numb: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const touch = wf('numb', 'touch'), numb = wf('numb', 'numb');
  const iris = lerp(f, [0, 12], [0, 1]);
  const cold = lerp(f, [touch - 2, numb + 2], [0, 1], inOut);
  return (
    <AbsoluteFill>
      {iris < 1 ? <AbsoluteFill><SnowBg f={f} lamp={0.4} /><Focus {...camAt(f, [[0, {fx: 668, fy: 960, s: 2.6}], [12, {fx: 668, fy: 930, s: 4}]])}><Door f={f} cold={1} keyShow={0} curl={0.2} /></Focus></AbsoluteFill> : null}
      <div style={{position: 'absolute', inset: 0, clipPath: `circle(${iris * 1300}px at 600px 960px)`}}>
        <LabBg f={f} />
        <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.1, 1.0], inOut))}}>
          <Skin f={f} cold={cold} press={interpolate(f % 40, [0, 10, 26, 40], [0.2, 1, 1, 0.2])} signal={1 - 0.85 * cold} />
        </div>
      </div>
      <Tag y={300} color={C.amber} text="TOUCH SIGNALS" o={lerp(f, [10, 16], [0, 1]) * lerp(f, [numb - 8, numb - 2], [1, 0])} />
      <Stamp f={f} at={numb - 2} text="NUMB" color={C.cyan} y={280} size={140} />
    </AbsoluteFill>
  );
};
/* ===== 8. WEAK — the forearm muscle that bends the finger: cold makes the pull slow and small ===== */
const Weak: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const slower = wf('weak', 'slower');
  // warm reference pull first (quick, full), then cold pulls (slow, half)
  const warmPull = interpolate(f, [0, 8, 18, 28], [0, 1, 1, 0], clamp);
  const coldPhase = Math.max(0, f - 30);
  const coldPull = 0.45 * (0.5 - 0.5 * Math.cos((coldPhase / 50) * Math.PI * 2));
  const cold = lerp(f, [26, 38], [0, 1]);
  return (
    <AbsoluteFill>
      <LabBg f={f} tint={C.cyan} />
      <Focus {...camAt(f, [[0, {fx: 600, fy: 1000, s: 0.86}], [d, {fx: 620, fy: 1000, s: 0.92}]])}>
        <Arm f={f} cold={cold} pull={f < 30 ? warmPull : coldPull} />
      </Focus>
      <Tag y={300} color={C.coral} text="FINGER MUSCLE" o={lerp(f, [2, 8], [0, 1]) * lerp(f, [slower - 8, slower - 2], [1, 0])} />
      <Stamp f={f} at={slower - 2} text="SLOWER · WEAKER" color={C.cyan} y={290} size={92} />
    </AbsoluteFill>
  );
};
/* ===== 9. FUMBLE — back at the door: the key slips and drops into the snow ===== */
const Fumble: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const slip = wf('fumble', 'slip');
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, 1)}}>
        <SnowBg f={f} />
        <Snow f={f} n={30} />
        <Hit f={f} at={slip + 14} amp={10} zoom={0.04}>
          <Focus {...camAt(f, [[0, {fx: 640, fy: 1150, s: 1.45}], [d, {fx: 620, fy: 1080, s: 1.25}]])}>
            <Door f={f} cold={1} keyDrop={interpolate(f, [slip - 4, slip + 16], [0, 1], clamp)} keyShow={interpolate(f, [slip + 14, slip + 18], [1, 0], clamp)} expr="worry" to="pain" t={lerp(f, [slip, slip + 10], [0, 1])} gaze={[0.4, 0.9]} curl={interpolate(f, [0, slip, slip + 10], [0.15, 0.3, 0.05], clamp)} />
          </Focus>
        </Hit>
        <Snow f={f} n={10} near />
      </div>
      <Stamp f={f} at={slip + 12} text="CLINK" color="#ffffff" y={1420} size={90} until={slip + 40} />
    </AbsoluteFill>
  );
};
/* ===== 10. PAYOFF — the whole body again: warm heart, cold hands; care card ===== */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const price = wf('payoff', 'price');
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, -1)}}>
        <LabBg f={f} tint={C.amber} />
        <Focus {...camAt(f, [[0, {fx: 555, fy: 900, s: 1.12}], [d, {fx: 555, fy: 880, s: 1.02}]])}>
          <Body f={f} sq={1} warm={1} cold={1} heartHi={0.7} />
        </Focus>
      </div>
      <Doctor o={lerp(f, [4, 12], [0, 1])} />
      <Stamp f={f} at={price - 2} text="PRICE OF A WARM HEART" color="#ffffff" y={1410} size={54} />
    </AbsoluteFill>
  );
};
/* ===== 11. LOOP — the frame-0 shot again: the face looks at the hand and gets it ===== */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const heart = wf('loop', 'heart');
  return (
    <AbsoluteFill>
      <SnowBg f={f} />
      <Snow f={f} n={36} />
      <KeyLight cx={420} cy={620} strength={0.25} color="255,236,200" />
      <Focus {...camAt(f, [[0, {fx: 580, fy: 1000, s: 1.2}], [16, {fx: 560, fy: 960, s: 1.0}]])}>
        <Door f={f} cold={1} keyShow={0} expr="worry" to="relief" t={lerp(f, [heart - 8, heart + 6], [0, 1])} gaze={[0.4, 0.9]} curl={0.2} />
      </Focus>
      <Snow f={f} n={10} near />
      <Doctor o={1} />
      <Tag y={1420} color={C.coral} text="HEART OVER HANDS" o={lerp(f, [heart - 4, heart + 2], [0, 1])} size={62} />
      <Footer o={lerp(f, [heart, heart + 10], [0, 0.9])} />
      <Vignette strength={0.12} color="20,30,80" />
    </AbsoluteFill>
  );
};

const TAIL = 0.9;
export const ColdFingersVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + TAIL}} xfade={5} map={{hook: Hook, squeeze: Squeeze, core: Core, question: Question, reveal: Reveal, cool: Cool, numb: Numb, weak: Weak, fumble: Fumble, payoff: Payoff, loop: Loop}} />
    <Captions words={timing.words} top={1590} active="#ffffff" inactive="#d7e4f2" maxWords={3}
      emph={['fingers', 'fumble', 'cold', 'purpose', 'vessels', 'squeeze', 'narrow', 'warm', 'blood', 'core', 'heart', 'heat', 'cool', 'touch', 'numb', 'slower', 'weaker', 'keys', 'buttons', 'price', 'hands']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 72, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.95), 0 0 4px #000', textTransform: 'uppercase', WebkitTextStroke: '3px #06121f'}} />
    <Grain opacity={0.035} />
  </AbsoluteFill>
);
export const coldFingersFrames = Math.ceil((timing.duration + TAIL) * FPS);
