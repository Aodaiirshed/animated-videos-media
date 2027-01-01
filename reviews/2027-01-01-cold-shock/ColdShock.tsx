import React from 'react';
import {AbsoluteFill, interpolate, random, Sequence, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Face, FaceState} from './v5/Face';
import {Hit, Flash, KeyLight} from './v5/fx';
import {HookTitle} from './v5/Hook';
import T from '../public/audio/WonderColdShock_scenes.json';

/* WonderSynapse 1 Jan 2027 — "Why cold water makes you gasp" (cold shock response).
   One primary mechanism (established): a sudden drop in skin temperature fires the skin's cold receptors all at once;
   their signal reaches the brain and forces a reflex gasp, then uncontrollable fast breathing; heart rate and blood
   pressure jump. Danger: a gasp with the face underwater pulls in water, so cold water can kill in minutes, long before
   hypothermia. The worst passes within a few minutes: fight the urge to swim, float, keep the face out (RNLI "Float to
   Live"). Card: cold water strains the heart → heart problems? talk to a doctor.
   HOOKTEST symptom (odd date): frame 0 = lit face of a man chest-deep in icy water at a New Year's dawn plunge, splash
   exploding, mid-gasp. Key colour: tangerine dawn + ice aqua (new vs 26 frost, 27 saffron, 28 crimson, 29 rose,
   30 lemon, 31 grape/candy). One recurring object changing state: the front-view body cutaway (skin sensors → nerves →
   brain → lungs → heart). Front view: the person's left = viewer's right (heart apex to the viewer's right).
   All story scenes new; hard cuts on action between face shots. */
const timing = T as unknown as Timing;
const C = {bg: '#06121f', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', tang: '#ff8a3d', tangL: '#ffd1a1', ice: '#8ff4ff', aqua: '#19c3d6', aquaD: '#0b5d78', deep: '#07324a',
  skin: '#c68a5a', skinD: '#8f5a34', tissue: '#e89aa6', tissueD: '#b85a6e', lung: '#ff9fb0', lungD: '#d9667f', heart: '#ff4d5e', nerve: '#ffe27a', beanie: '#ff5a4e'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';

/* ---------- helpers (kit pattern) ---------- */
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
const Tag: React.FC<{y: number; color: string; text: string; o: number; size?: number}> = ({y, color, text, o, size = 62}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: o, pointerEvents: 'none'}}>
    <div style={{scale: String(0.85 + 0.15 * o), fontFamily: sora, fontWeight: 800, fontSize: size, color, padding: '8px 26px', border: `5px solid ${color}`, borderRadius: 16, background: 'rgba(4,22,36,0.9)', boxShadow: `0 0 26px ${color}`, whiteSpace: 'nowrap', letterSpacing: 2}}>{text}</div>
  </div>
);
const Stamp: React.FC<{f: number; at: number; text: string; color: string; y: number; size?: number; until?: number}> = ({f, at, text, color, y, size = 120, until = 1e9}) => {
  if (f < at || f > until) return null;
  const q = interpolate(f, [at, at + 5], [0, 1], clamp) * interpolate(f, [until - 6, until], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: size, letterSpacing: 4, color, scale: String(1.45 - 0.45 * interpolate(f, [at, at + 5], [0, 1], clamp)), opacity: q, rotate: '-4deg', textShadow: `0 0 30px ${color}, 0 8px 0 #000, 0 0 6px #000`, whiteSpace: 'nowrap'}}>{text}</div>
  );
};
const Care: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 50, right: 50, top: 70, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 42, lineHeight: 1.22, color: '#eafcff', padding: '14px 14px', borderRadius: 18, background: 'rgba(4,22,36,0.94)', border: `4px solid ${C.mint}`, opacity: o}}>
    Cold water strains the heart.<br />Heart problems? <span style={{color: C.mint}}>Talk to a doctor first.</span>
  </div>
);
const Footer: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: '#ffffff', letterSpacing: 6, opacity: o, textShadow: '0 2px 6px #000'}}>WONDERSYNAPSE</div>
);
const LabBg: React.FC<{tint?: string}> = ({tint = '#0f5f74'}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 52% 40%, ${tint} 0%, #0b3a52 55%, #061d2e 100%)`}}>
      <svg width={W} height={H} style={{position: 'absolute', opacity: 0.1}}>
        {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.5) % 72)} x2={W} y2={i * 72 + ((f * 0.5) % 72)} stroke={C.cyan} strokeWidth={1} />)}
        {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={C.cyan} strokeWidth={1} />)}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- set: New Year's dawn plunge. Sky (slow), far shore (slower), sea (fg) ---------- */
const Dawn: React.FC<{f: number; horizon?: number}> = ({f, horizon = 1060}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, #5b3fa0 0%, #c8628a 24%, #ff8a3d 48%, #ffd1a1 ${(horizon / H) * 100}%, #7fe3ee ${(horizon / H) * 100 + 0.1}%, #1fa9c4 70%, #0b5d78 100%)`}}>
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs><filter id="db"><feGaussianBlur stdDeviation="16" /></filter></defs>
      <circle cx={760 + f * 0.05} cy={horizon - 40} r={120} fill="#fff4d6" opacity={0.9} filter="url(#db)" />
      <circle cx={760 + f * 0.05} cy={horizon - 40} r={70} fill="#fffaf0" />
      <path d={`M-20 ${horizon} L120 ${horizon - 46} L260 ${horizon - 20} L380 ${horizon - 70} L520 ${horizon - 24} L620 ${horizon - 8} L1100 ${horizon} Z`} fill="#3a2a6a" opacity={0.75} transform={`translate(${-f * 0.15} 0)`} />
      {new Array(9).fill(0).map((_, i) => (
        <ellipse key={i} cx={((random(`gx${i}`) * 1300 - f * (0.6 + 0.4 * random(`gs${i}`))) % 1300 + 1300) % 1300 - 100} cy={horizon + 30 + i * 80} rx={120 + 60 * random(`gr${i}`)} ry={6} fill="#ffffff" opacity={0.25} />
      ))}
    </svg>
  </AbsoluteFill>
);

/* ---------- the swimmer ---------- */
const HIM = {skin: C.skin, hair: 'buzz' as const, hairColor: '#2a1a10', beard: 'stubble' as const, rim: C.cyan};
type Man = {x: number; y: number; size: number; f: number; state: FaceState; water: number; splash?: number; inhale?: number; puffs?: number; puffRate?: number; sensors?: number; inflow?: number; under?: number};
const L = (h: {x: number; y: number; size: number}, lx: number, ly: number): [number, number] => [h.x + (lx * h.size) / 200, h.y + (ly * h.size) / 200];
const Swimmer: React.FC<Man> = (h) => {
  const {x, y, size, f, state, water, splash = -1, inhale = 0, puffs = 0, puffRate = 14, sensors = 0, inflow = 0, under = 0} = h;
  const k = size / 200;
  const [mx, my] = L(h, 0, 58);
  const wy = water; // water line (absolute y)
  const bob = Math.sin(f / 14) * 6 * k;
  return (
    <>
      <Face x={x} y={y} size={size} {...HIM} shirt="#0f7f9a" {...state} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <defs>
          <filter id="sb"><feGaussianBlur stdDeviation={8} /></filter>
          <linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8ff4ff" stopOpacity={0.78} /><stop offset="0.25" stopColor="#19c3d6" stopOpacity={0.86} /><stop offset="1" stopColor="#0b5d78" stopOpacity={0.96} /></linearGradient>
        </defs>
        {/* beanie (New Year's plunge hat) */}
        {(() => { const [bx, by] = L(h, 0, -90); return (
          <g>
            <path d={`M${bx - 98 * k} ${by + 22 * k} C${bx - 100 * k} ${by - 70 * k} ${bx + 100 * k} ${by - 70 * k} ${bx + 98 * k} ${by + 22 * k} Z`} fill={C.beanie} />
            <rect x={bx - 104 * k} y={by + 4 * k} width={208 * k} height={30 * k} rx={12 * k} fill="#ff8a7a" />
            {new Array(9).fill(0).map((_, i) => <line key={i} x1={bx - 92 * k + i * 23 * k} y1={by + 8 * k} x2={bx - 92 * k + i * 23 * k} y2={by + 30 * k} stroke={C.beanie} strokeWidth={3 * k} />)}
            
          </g>); })()}
        {/* skin cold sensors flashing along the shoulders at the water line */}
        {sensors > 0 ? new Array(12).fill(0).map((_, i) => {
          const sx = x + (-1 + (i / 11) * 2) * 150 * k, sy = wy - 8 - Math.abs(i - 5.5) * 2 * k;
          const lit = sensors * (0.6 + 0.4 * Math.sin(f / 3 + i));
          return <g key={i}><circle cx={sx} cy={sy} r={14 * k} fill={C.cyan} opacity={0.35 * lit} filter="url(#sb)" /><circle cx={sx} cy={sy} r={5 * k} fill="#ffffff" opacity={lit} /></g>;
        }) : null}
        {/* breath: mist sucked in on the gasp */}
        {inhale > 0 ? new Array(14).fill(0).map((_, i) => {
          const ph = ((f * 0.06 + i / 14) % 1);
          const ang = (i / 14) * Math.PI * 1.2 - Math.PI * 0.1;
          const r0 = 170 * k;
          const px = mx + Math.cos(ang) * r0 * (1 - ph), py = my + 20 * k + Math.sin(ang) * r0 * 0.5 * (1 - ph);
          return <circle key={'i' + i} cx={px} cy={py} r={(10 - 6 * ph) * k} fill="#ffffff" opacity={inhale * 0.8 * Math.sin(Math.PI * ph)} />;
        }) : null}
        {/* breath: white puffs out of the mouth (rate = frames per breath) */}
        {puffs > 0 ? new Array(4).fill(0).map((_, i) => {
          const ph = (((f + i * puffRate) % (puffRate * 4)) / (puffRate * 4));
          const px = mx + 30 * k + ph * 180 * k, py = my + 10 * k - ph * 120 * k;
          return <circle key={'p' + i} cx={px} cy={py} r={(18 + ph * 60) * k} fill="#ffffff" opacity={puffs * 0.5 * (1 - ph)} filter="url(#sb)" />;
        }) : null}
        {/* water: translucent sea over the body below the line, moving ripples */}
        <path d={`M-40 ${wy + bob} ${new Array(12).fill(0).map((_, i) => `Q${i * 100 + 50} ${wy + bob + Math.sin(f / 7 + i) * 10} ${(i + 1) * 100} ${wy + bob}`).join(' ')} L1120 ${H + 40} L-40 ${H + 40} Z`} fill="url(#wg)" />
        <path d={`M-40 ${wy + bob} ${new Array(12).fill(0).map((_, i) => `Q${i * 100 + 50} ${wy + bob + Math.sin(f / 7 + i) * 10} ${(i + 1) * 100} ${wy + bob}`).join(' ')}`} stroke="#ffffff" strokeWidth={6} fill="none" opacity={0.85} />
        {new Array(4).fill(0).map((_, i) => { const ph = ((f / 40 + i / 4) % 1); return <ellipse key={'rp' + i} cx={x} cy={wy + 20 + bob} rx={(200 + ph * 340) * k * 0.7} ry={(18 + ph * 26) * k * 0.6} fill="none" stroke="#e8fdff" strokeWidth={4} opacity={0.6 * (1 - ph)} />; })}
        {/* ice glints */}
        {new Array(10).fill(0).map((_, i) => <path key={'g' + i} d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3 Z" fill="#ffffff" opacity={0.5 + 0.5 * Math.sin(f / 5 + i * 2)} transform={`translate(${60 + random(`ix${i}`) * 960} ${wy + 80 + random(`iy${i}`) * 500}) scale(${1 + random(`is${i}`)})`} />)}
        {/* splash exploding on impact (splash = start frame) */}
        {splash >= 0 && f >= splash && f < splash + 34 ? new Array(34).fill(0).map((_, i) => {
          const t = (f - splash) / FPS + 0.14;
          const side = i % 2 ? 1 : -1;
          const a = -Math.PI / 2 + side * (0.35 + random(`sa${i}`) * 0.75);
          const v = (420 + random(`sv${i}`) * 520) * k * 0.42;
          const sx = x + side * (45 + random(`sp${i}`) * 70) * k;
          const px = sx + Math.cos(a) * v * t, py = wy + Math.sin(a) * v * t + 0.5 * 3000 * t * t;
          const r = (6 + random(`sr${i}`) * 12) * k;
          return <ellipse key={'s' + i} cx={px} cy={py} rx={r} ry={r * 1.3} fill={i % 3 ? '#e8fdff' : C.ice} stroke="#ffffff" strokeWidth={2} opacity={Math.max(0, 1 - (t - 0.14) / 1.15)} />;
        }) : null}
        {/* water pulled in on an underwater gasp */}
        {inflow > 0 ? new Array(12).fill(0).map((_, i) => {
          const ph = ((f * 0.07 + i / 12) % 1);
          const sx = mx + (i % 2 ? 1 : -1) * (120 + 60 * random(`wf${i}`)) * k, sy = my + 60 * k;
          return <circle key={'w' + i} cx={sx + (mx - sx) * ph} cy={sy + (my - sy) * ph} r={(9 - 4 * ph) * k} fill={C.ice} stroke="#ffffff" strokeWidth={2} opacity={inflow * Math.sin(Math.PI * ph)} />;
        }) : null}
        {under > 0 ? new Array(8).fill(0).map((_, i) => { const ph = ((f * 0.03 + i / 8) % 1); return <circle key={'b' + i} cx={x + (random(`bx${i}`) - 0.5) * 260 * k + Math.sin(ph * 8) * 10} cy={my - ph * 400 * k} r={(6 + 8 * random(`br${i}`)) * k} fill="none" stroke="#ffffff" strokeWidth={3} opacity={under * (1 - ph)} />; }) : null}
      </svg>
    </>
  );
};

/* ---------- FRONT-VIEW BODY CUTAWAY (local units; the person's left = viewer's right) ---------- */
const P = (pts: [number, number][], t: number): [number, number] => {
  const seg: number[] = [];
  let tot = 0;
  for (let i = 0; i < pts.length - 1; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(d); tot += d; }
  let s = Math.max(0, Math.min(1, t)) * tot;
  for (let i = 0; i < seg.length; i++) {
    if (s <= seg[i] || i === seg.length - 1) { const u = seg[i] ? Math.min(1, s / seg[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]; }
    s -= seg[i];
  }
  return pts[pts.length - 1];
};
const WL = 930; // water line on the cutaway (chest-deep)
// skin sensor points (on the skin outline below the water line) and their nerve paths to the spinal cord, then up to the brain
const SENS: [number, number][] = [[300, 1000], [318, 1150], [330, 1300], [780, 1000], [762, 1150], [750, 1300], [240, 1080], [840, 1080], [405, 1420], [675, 1420]];
const nervePath = (s: [number, number]): [number, number][] => [s, [s[0] + (540 - s[0]) * 0.55, s[1] - 30], [540, s[1] - 60], [540, 560], [540, 440], [540, 360]];
const DOWN: [number, number][] = [[540, 440], [540, 560], [520, 700], [470, 900], [430, 1150]]; // brain → breathing muscles (stylised)
const AIRWAY: [number, number][] = [[540, 330], [540, 470], [540, 640], [540, 760]];
type BodyState = {sens?: number; race?: number; brain?: number; down?: number; lungs?: number; cycle?: number; air?: number; heartRate?: number; heartGlow?: number; squeeze?: number; pressure?: number; water?: number; ink?: number};
const Body: React.FC<BodyState & {f: number; id: string}> = ({f, id, sens = 0, race = 0, brain = 0, down = 0, lungs = 0, cycle = 0, air = 0, heartRate = 0, heartGlow = 0, squeeze = 0, pressure = 0, water = 1, ink = 0}) => {
  // lung volume: base + gasp (lungs) + fast cycles (cycle = amplitude)
  const vol = 1 + 0.18 * lungs + cycle * 0.12 * Math.sin(f / 3.2);
  const beat = heartRate > 0 ? Math.max(0, Math.sin(f / (6 - 3 * heartRate))) ** 6 : Math.max(0, Math.sin(f / 9)) ** 6;
  const hs = 1 + 0.08 * beat * (0.6 + heartRate);
  const dia = 1130 + 60 * lungs + cycle * 30 * Math.sin(f / 3.2);
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id={`bg${id}`}><feGaussianBlur stdDeviation="12" /></filter>
        <filter id={`bs${id}`}><feGaussianBlur stdDeviation="4" /></filter>
        <clipPath id={`wc${id}`}><rect x={-200} y={WL} width={1480} height={1400} /></clipPath>
      </defs>
      {/* transparent body outline: head, neck, shoulders, arms, torso */}
      <path d="M540 170 C630 170 690 240 690 330 C690 420 640 480 600 500 L600 560 C680 580 780 590 820 640 C870 700 880 820 880 980 L890 1380 L820 1390 L800 1060 L780 1480 L300 1480 L280 1060 L260 1390 L190 1380 L200 980 C200 820 210 700 260 640 C300 590 400 580 480 560 L480 500 C440 480 390 420 390 330 C390 240 450 170 540 170 Z" fill={C.skin} opacity={0.22} stroke="#ffe9d6" strokeWidth={6} />
      {/* beanie on the cutaway head */}
      <path d="M410 250 C420 120 660 120 670 250 Z" fill={C.beanie} opacity={0.75} />
      {/* brain */}
      <ellipse cx={540} cy={300} rx={120} ry={92} fill="#f0b7c9" opacity={0.35 + 0.35 * brain} stroke="#ffd6e4" strokeWidth={4} />
      {[[460, 280, 520, 250], [530, 320, 600, 290], [470, 340, 540, 360], [560, 250, 610, 270]].map(([a, b, c, d], i) => <path key={i} d={`M${a} ${b} Q${(a + c) / 2} ${b - 24} ${c} ${d}`} stroke="#ffd6e4" strokeWidth={4} fill="none" opacity={0.5} />)}
      {brain > 0 ? <ellipse cx={540} cy={330} rx={110} ry={80} fill="#ffffff" opacity={0.45 * brain} filter={`url(#bg${id})`} /> : null}
      <path d="M540 380 L540 1250" stroke={C.nerve} strokeWidth={12} opacity={0.35 + 0.4 * race} strokeLinecap="round" />
      {/* airway */}
      <path d={'M' + AIRWAY.map((p) => p.join(' ')).join(' L')} stroke="#ffd0d8" strokeWidth={26} fill="none" opacity={0.7} strokeLinecap="round" />
      <path d="M540 760 L470 820 M540 760 L610 820" stroke="#ffd0d8" strokeWidth={18} fill="none" opacity={0.7} strokeLinecap="round" />
      {/* lungs: right lung (viewer's left, larger) and left lung (viewer's right, cardiac notch) */}
      <g transform={`translate(540 880) scale(${vol}) translate(-540 -880)`}>
        <path d="M470 660 C400 650 330 760 320 900 C312 1020 330 1090 350 1110 C400 1100 460 1090 500 1080 C510 960 505 760 470 660 Z" fill={C.lung} stroke="#ffd6de" strokeWidth={5} opacity={0.9} />
        <path d="M612 660 C680 650 750 760 760 900 C768 1020 750 1090 730 1110 C690 1100 640 1092 600 1085 C640 1030 650 990 620 960 C590 930 590 780 612 660 Z" fill={C.lung} stroke="#ffd6de" strokeWidth={5} opacity={0.9} />
        <path d="M330 880 C380 870 430 900 480 860 M340 990 C390 1000 440 980 490 990 M690 900 C720 905 740 900 755 890" stroke={C.lungD} strokeWidth={4} fill="none" opacity={0.7} />
        {lungs > 0 ? <ellipse cx={540} cy={890} rx={250} ry={230} fill="#ffffff" opacity={0.18 * lungs} filter={`url(#bg${id})`} /> : null}
      </g>
      {/* heart: slightly to the person's left (viewer's right), apex down-left of them = down-right on screen */}
      <g transform={`translate(580 980) scale(${hs}) translate(-580 -980)`}>
        <path d="M592 905 C588 880 566 868 548 862" stroke="#c23a64" strokeWidth={18} fill="none" strokeLinecap="round" />
        <path d="M565 905 C560 850 565 805 595 798 C625 792 645 812 648 852" stroke={C.heart} strokeWidth={24} fill="none" strokeLinecap="round" />
        <path d="M520 920 C500 950 500 1000 530 1030 C570 1070 630 1090 670 1100 C668 1060 676 1010 664 970 C650 925 610 900 570 900 C550 900 530 908 520 920 Z" fill={C.heart} stroke="#ffb0b8" strokeWidth={5} />
        <path d="M600 915 C610 980 630 1040 660 1090" stroke="#b8283c" strokeWidth={5} fill="none" opacity={0.8} />
        {heartGlow > 0 ? <ellipse cx={590} cy={1000} rx={110} ry={100} fill={C.heart} opacity={0.4 * heartGlow * (0.5 + 0.5 * beat)} filter={`url(#bg${id})`} /> : null}
      </g>
      {/* diaphragm (drops on the gasp) */}
      <path d={`M300 1140 C380 ${dia - 110} 700 ${dia - 110} 780 1140`} stroke="#ffb07a" strokeWidth={12} fill="none" opacity={0.85} />
      {/* skin vessels near the surface (narrow when they squeeze) */}
      {[[250, 1000, 250, 1300], [830, 1000, 830, 1300], [300, 700, 300, 900], [780, 700, 780, 900]].map(([a, b, c, d], i) => <path key={'v' + i} d={`M${a} ${b} L${c} ${d}`} stroke={C.heart} strokeWidth={16 - 11 * squeeze} strokeLinecap="round" opacity={0.6} />)}
      {pressure > 0 ? new Array(3).fill(0).map((_, i) => { const ph = ((f / 18 + i / 3) % 1); return <circle key={'pr' + i} cx={590} cy={990} r={120 + ph * 240} fill="none" stroke={C.coral} strokeWidth={6} opacity={pressure * (1 - ph)} />; }) : null}
      {/* cold water (below the chest line), icy */}
      <g clipPath={`url(#wc${id})`} opacity={water}>
        <rect x={-200} y={WL} width={1480} height={1400} fill={C.aqua} opacity={0.32} />
        {new Array(18).fill(0).map((_, i) => <circle key={'ic' + i} cx={random(`cx${i}`) * 1080} cy={WL + 30 + ((random(`cy${i}`) * 900 - f * 1.2) % 900 + 900) % 900} r={4 + 4 * random(`cr${i}`)} fill="#ffffff" opacity={0.5} />)}
      </g>
      <path d={`M-200 ${WL} L1280 ${WL}`} stroke="#e8fdff" strokeWidth={6} opacity={0.9 * water} />
      {/* skin cold sensors */}
      {SENS.map(([sx, sy], i) => {
        const lit = sens * (0.7 + 0.3 * Math.sin(f / 3 + i));
        return <g key={'s' + i}><circle cx={sx} cy={sy} r={26} fill={C.cyan} opacity={0.5 * lit} filter={`url(#bs${id})`} /><circle cx={sx} cy={sy} r={10} fill={lit > 0.3 ? '#ffffff' : '#9fdbe6'} stroke={C.cyan} strokeWidth={3} /></g>;
      })}
      {/* signals racing up the nerves to the brain */}
      {race > 0 ? SENS.map((s, i) => new Array(2).fill(0).map((_, j) => { const ph = ((f * 0.035 + i / 10 + j / 2) % 1); const [px, py] = P(nervePath(s), ph); return <circle key={`r${i}${j}`} cx={px} cy={py} r={11} fill={C.nerve} opacity={race * Math.sin(Math.PI * ph)} />; })) : null}
      {race > 0 ? SENS.map((s, i) => <path key={'np' + i} d={'M' + nervePath(s).map((p) => p.join(' ')).join(' L')} stroke={C.nerve} strokeWidth={4} fill="none" opacity={0.35 * race} />) : null}
      {/* brain → breathing muscles */}
      {down > 0 ? new Array(4).fill(0).map((_, i) => { const ph = ((f * 0.05 + i / 4) % 1); const [px, py] = P(DOWN, ph); return <circle key={'d' + i} cx={px} cy={py} r={12} fill={C.mint} opacity={down * Math.sin(Math.PI * ph)} />; }) : null}
      {down > 0 ? <path d={'M' + DOWN.map((p) => p.join(' ')).join(' L')} stroke={C.mint} strokeWidth={5} fill="none" opacity={0.5 * down} /> : null}
      {/* air rushing down the windpipe */}
      {air > 0 ? new Array(8).fill(0).map((_, i) => { const ph = ((f * (0.05 + 0.05 * cycle) + i / 8) % 1); const [px, py] = P([...AIRWAY, [500, 820]], ph); return <circle key={'a' + i} cx={px + (i % 2 ? 8 : -8)} cy={py} r={9} fill="#ffffff" opacity={air * Math.sin(Math.PI * ph)} />; }) : null}
      {ink > 0 ? <circle cx={540} cy={300} r={20} fill="none" /> : null}
    </svg>
  );
};
const BS = 1.0;
const fullBody = (p: BodyState & {f: number; id: string}) => <Body {...p} />;
// circular x-ray lens
const Lens: React.FC<{cx: number; cy: number; R: number; id: string; ring?: string; children: React.ReactNode}> = ({cx, cy, R, id, ring = C.cyan, children}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <defs><clipPath id={`lc${id}`}><circle cx={cx} cy={cy} r={R} /></clipPath></defs>
    <circle cx={cx} cy={cy} r={R + 24} fill={ring} opacity={0.3} style={{filter: 'blur(10px)'}} />
    <circle cx={cx} cy={cy} r={R} fill="#0b3a52" />
    <g clipPath={`url(#lc${id})`}>{children}</g>
    <circle cx={cx} cy={cy} r={R} fill="none" stroke={ring} strokeWidth={Math.max(6, R * 0.025)} />
  </svg>
);
// face inset keeps orientation during the cutaway
const Inset: React.FC<{f: number; o: number; state: FaceState; ring?: string; puffs?: number; puffRate?: number; sensors?: number}> = ({f, o, state, ring = C.tang, puffs = 0, puffRate = 14, sensors = 0}) => (
  <div style={{position: 'absolute', left: 36, top: 196, width: 320, height: 320, borderRadius: 160, overflow: 'hidden', background: '#ffb27a', border: `8px solid ${ring}`, boxSizing: 'border-box', opacity: o, boxShadow: `0 0 30px ${ring}`}}>
    <div style={{position: 'absolute', left: -380, top: -700}}>
      <Dawn f={f} />
      <Swimmer x={540} y={860} size={340} f={f} state={state} water={1060} puffs={puffs} puffRate={puffRate} sensors={sensors} />
    </div>
  </div>
);

/* ===== 1. HOOK — symptom on a face: splash, mid-gasp, breath sucked in ===== */
const HF = {x: 540, y: 880, size: 780};
const HWL = 1300;
const shockState = (f: number, g: number): FaceState => ({expression: 'fear', to: 'shock', t: lerp(f, [0, g], [0.8, 1]), params: {mouthOpen: lerp(f, [0, 8, g - 6, g + 2], [0.9, 0.8, 0.8, 1]), mouthW: 0.85, lid: 1, browY: 1, pupil: 0.62, sweat: 0}, blink: false, tilt: Math.sin(f / 6) * 2, gaze: [Math.sin(f / 9) * 0.3, -0.1]});
const HookShot: React.FC<{f: number; title?: boolean; cam?: Cam; sensors?: number}> = ({f, title = true, cam, sensors = 0}) => {
  const g = 44; // "gasp"
  return (
    <AbsoluteFill>
      <Dawn f={f} />
      <KeyLight cx={540} cy={780} strength={0.3} color="255,240,225" />
      <Hit f={f} at={0} amp={12} zoom={0.04}>
        <Hit f={f} at={g} amp={6} zoom={0.03}>
          <Focus {...(cam ?? camAt(f, [[0, {fx: 540, fy: 900, s: 1.0}], [90, {fx: 540, fy: 880, s: 1.06}]]))}>
            <Swimmer {...HF} f={f} state={shockState(f, g)} water={HWL} splash={0} inhale={lerp(f, [g - 10, g - 2], [0, 1]) * lerp(f, [g + 8, g + 16], [1, 0])} puffs={lerp(f, [g + 14, g + 22], [0, 1])} puffRate={8} sensors={sensors} />
          </Focus>
        </Hit>
      </Hit>
      <Flash f={f} at={0} color="#ffffff" peak={0.18} dur={5} />
      {title ? <HookTitle words={['ICE', 'WATER', 'GASP']} f={f} at={0} y={250} size={128} accent={C.cyan} accentWords={[2]} /> : null}
    </AbsoluteFill>
  );
};
export const PoseA: React.FC = () => <HookShot f={useCurrentFrame()} title={false} />;
export const PoseB: React.FC = () => <HookShot f={useCurrentFrame()} title={false} cam={{fx: 540, fy: 1010, s: 1.3}} />;
const Hook: React.FC<{d: number}> = () => <HookShot f={useCurrentFrame()} />;

/* ===== 2. SKIN — push to the shoulder at the water line; an x-ray lens opens on the skin: sensors fire at once ===== */
const Skin: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const co = wf('skin', 'Cold');
  const se = wf('skin', 'sensors');
  const sa = wf('skin', 'same');
  const open = lerp(f, [co - 2, co + 10], [0, 1]);
  const R = 360 * open;
  const all = lerp(f, [sa - 3, sa + 2], [0, 1]);
  const cx = 540, cy = 1000;
  return (
    <AbsoluteFill>
      <Dawn f={f + 100} />
      <KeyLight cx={540} cy={780} strength={0.3} color="255,240,225" />
      <Focus {...camAt(f, [[0, {fx: 540, fy: 880, s: 1.06}], [co + 6, {fx: 440, fy: 1180, s: 1.5}], [d, {fx: 440, fy: 1190, s: 1.55}]])}>
        <Swimmer {...HF} f={f + 100} state={{expression: 'shock', to: 'fear', t: lerp(f, [0, 30], [0, 0.6]), params: {sweat: 0}, gaze: [0.2, 0.2]}} water={HWL} puffs={1} puffRate={8} />
      </Focus>
      {R > 4 ? (
        <Lens cx={cx} cy={cy} R={R} id="sk" ring={C.cyan}>
          <svg x={0} y={0} width={W} height={H} style={{overflow: 'visible'}}>
            {/* cold water above the skin surface */}
            <rect x={0} y={cy - 420} width={W} height={300} fill="#8ff4ff" opacity={0.75} />
            {new Array(12).fill(0).map((_, i) => <rect key={'iw' + i} x={cx - 330 + i * 60 + Math.sin(f / 6 + i) * 6} y={cy - 300 + ((f * 2 + i * 23) % 160)} width={14} height={14} rx={3} fill="#ffffff" opacity={0.8} transform={`rotate(${i * 30} ${cx - 330 + i * 60} ${cy - 300})`} />)}
            {/* skin layers */}
            <rect x={0} y={cy - 120} width={W} height={60} fill="#f2c9a0" />
            <rect x={0} y={cy - 60} width={W} height={260} fill={C.tissue} />
            <rect x={0} y={cy + 200} width={W} height={300} fill="#ffe08a" opacity={0.85} />
            {new Array(9).fill(0).map((_, i) => <circle key={'fat' + i} cx={cx - 320 + i * 80} cy={cy + 300 + (i % 2) * 50} r={44} fill="#fff0b8" stroke="#e8c15a" strokeWidth={3} />)}
            {/* chill wave crossing down into the skin */}
            <rect x={0} y={cy - 120} width={W} height={lerp(f, [co, se + 6], [0, 120])} fill={C.cyan} opacity={0.22} />
            {/* cold sensor nerve endings + the nerve bundle leaving to the right */}
            <path d={`M${cx - 380} ${cy + 140} L${cx + 400} ${cy + 140}`} stroke={C.nerve} strokeWidth={14} opacity={0.5 + 0.5 * all} />
            {new Array(8).fill(0).map((_, i) => {
              const ex = cx - 300 + i * 86, ey = cy - 70;
              const lit = Math.max(lerp(f, [se - 2 + i * 4, se + 2 + i * 4], [0, 0.8]) * (i < 3 ? 1 : 0), all);
              return (
                <g key={'n' + i}>
                  <path d={`M${ex} ${ey} C${ex + 10} ${ey + 60} ${ex - 10} ${ey + 140} ${ex + 20} ${cy + 140}`} stroke={lit > 0.3 ? C.nerve : '#ffe9b0'} strokeWidth={6} fill="none" />
                  <circle cx={ex} cy={ey} r={16 + 10 * lit} fill={lit > 0.3 ? '#ffffff' : '#9fdbe6'} stroke={C.cyan} strokeWidth={4} />
                  {lit > 0.3 ? <circle cx={ex} cy={ey} r={44} fill={C.cyan} opacity={0.35 * lit} style={{filter: 'blur(8px)'}} /> : null}
                </g>
              );
            })}
            {all > 0 ? new Array(6).fill(0).map((_, i) => { const ph = ((f * 0.06 + i / 6) % 1); return <circle key={'sg' + i} cx={cx - 380 + ph * 800} cy={cy + 140} r={12} fill={C.nerve} opacity={all} />; }) : null}
          </svg>
        </Lens>
      ) : null}
      <Flash f={f} at={sa} color="#d9fbff" peak={0.3} dur={6} />
      <Inset f={f} o={lerp(f, [co + 4, co + 12], [0, 1])} state={{expression: 'shock', params: {sweat: 0}}} puffs={1} puffRate={8} />
      <Tag y={1440} color={C.cyan} text="COLD SENSORS" o={lerp(f, [se - 4, se + 4], [0, 1]) * lerp(f, [sa - 6, sa - 2], [1, 0])} size={64} />
      <Stamp f={f} at={sa - 2} text="ALL AT ONCE" color="#ffffff" y={1420} size={110} />
    </AbsoluteFill>
  );
};

/* ===== 3. BRAIN — the lens widens into a body cutaway: signals race up to the brain, which forces a huge breath ===== */
const Brain: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ra = wf('brain', 'races');
  const bn = wf('brain', 'brain,');
  const fo = wf('brain', 'forces');
  const hu = wf('brain', 'huge');
  const k = lerp(f, [0, 12], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Dawn f={f + 200} />
      <div style={{position: 'absolute', inset: 0, clipPath: `circle(${interpolate(k, [0, 1], [360, 1400])}px at 540px 1000px)`}}>
        <LabBg />
        <Focus {...camAt(f, [[0, {fx: 320, fy: 1050, s: 1.8}], [ra, {fx: 430, fy: 900, s: 1.2}], [bn, {fx: 540, fy: 420, s: 1.7}], [fo + 2, {fx: 540, fy: 700, s: 1.15}], [hu + 6, {fx: 540, fy: 880, s: 1.05}], [d, {fx: 540, fy: 880, s: 1.08}]])}>
          {fullBody({f, id: 'br', sens: 1, race: lerp(f, [ra - 8, ra], [0, 1]) * lerp(f, [fo, fo + 10], [1, 0.3]), brain: lerp(f, [bn - 6, bn + 2], [0, 1]), down: lerp(f, [fo - 4, fo + 4], [0, 1]), lungs: lerp(f, [hu - 6, hu + 6], [0, 1]), air: lerp(f, [hu - 8, hu], [0, 1])})}
        </Focus>
      </div>
      <Hit f={f} at={hu} amp={8} zoom={0.03}><AbsoluteFill /></Hit>
      <Flash f={f} at={hu} color="#ffffff" peak={0.2} dur={6} />
      <Inset f={f} o={1} state={{expression: 'shock', params: {mouthOpen: lerp(f, [hu - 6, hu + 2], [0.6, 1]), sweat: 0}}} puffs={1} puffRate={8} />
      <Tag y={1500} color={C.nerve} text="ALARM → BRAIN" o={lerp(f, [ra - 4, ra + 4], [0, 1]) * lerp(f, [fo - 6, fo - 2], [1, 0])} size={60} />
      <Stamp f={f} at={hu - 3} text="GASP!" color={C.mint} y={1460} size={140} />
    </AbsoluteFill>
  );
};

/* ===== 4. PANT — the lungs pump fast and hard; you can't slow it ===== */
const Pant: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fa = wf('pant', 'fast');
  const ca = wf('pant', "can't");
  const cy = lerp(f, [0, fa + 4], [0.3, 1]);
  return (
    <AbsoluteFill>
      <LabBg />
      <Hit f={f} at={ca} amp={7} zoom={0.02}>
        <Focus {...camAt(f, [[0, {fx: 540, fy: 880, s: 1.08}], [fa, {fx: 540, fy: 900, s: 1.35}], [d, {fx: 540, fy: 910, s: 1.4}]])}>
          {fullBody({f, id: 'pa', sens: 0.6, lungs: 0.5, cycle: cy, air: 1, down: 0.6, brain: 0.6})}
        </Focus>
      </Hit>
      <Inset f={f} o={1} state={{expression: 'fear', params: {mouthOpen: 0.3 + 0.5 * Math.abs(Math.sin(f / 3.2)), sweat: 0.3}}} puffs={1} puffRate={5} />
      <Tag y={1500} color="#ffffff" text="FAST + HARD" o={lerp(f, [fa - 4, fa + 4], [0, 1]) * lerp(f, [ca - 6, ca - 2], [1, 0])} size={64} />
      <Stamp f={f} at={ca - 3} text="CAN'T SLOW IT" color={C.coral} y={1460} size={106} />
    </AbsoluteFill>
  );
};

/* ===== 5. HEART — camera travels to the heart: it races; vessels squeeze; pressure rings pulse out ===== */
const Heart: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ht = wf('heart', 'heart');
  const pr = wf('heart', 'pressure');
  return (
    <AbsoluteFill>
      <LabBg tint="#2a5a74" />
      <Focus {...camAt(f, [[0, {fx: 540, fy: 910, s: 1.4}], [ht + 4, {fx: 590, fy: 990, s: 2.0}], [pr, {fx: 590, fy: 1000, s: 1.3}], [d, {fx: 590, fy: 1000, s: 1.28}]])}>
        {fullBody({f, id: 'ht', sens: 0.5, lungs: 0.4, cycle: 0.8, air: 0.6, heartRate: lerp(f, [0, ht + 6], [0.2, 1]), heartGlow: lerp(f, [ht - 4, ht + 4], [0, 1]), squeeze: lerp(f, [pr - 6, pr + 6], [0, 1]), pressure: lerp(f, [pr - 2, pr + 6], [0, 1])})}
      </Focus>
      <Inset f={f} o={1} state={{expression: 'fear', params: {mouthOpen: 0.4, sweat: 0.5}}} puffs={1} puffRate={5} ring={C.coral} />
      <Tag y={1500} color={C.heart} text="HEART RACES" o={lerp(f, [ht - 4, ht + 4], [0, 1]) * lerp(f, [pr - 8, pr - 3], [1, 0])} size={64} />
      <Tag y={1500} color={C.coral} text="PRESSURE JUMPS" o={lerp(f, [pr - 3, pr + 4], [0, 1])} size={62} />
    </AbsoluteFill>
  );
};

/* ===== 6. DANGER — hard cut to the water: a wave takes his face under; the gasp pulls in water ===== */
const Danger: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const uw = wf('danger', 'underwater,');
  const gp = wf('danger', 'gasp');
  const sink = lerp(f, [uw - 8, uw + 6], [0, 1], inOut);
  const wave = lerp(f, [uw - 14, uw + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Dawn f={f + 300} horizon={880} />
      <Hit f={f} at={0} amp={7} zoom={0.025}>
        <Focus {...camAt(f, [[0, {fx: 540, fy: 960, s: 1.0}], [d, {fx: 540, fy: 1000, s: 1.1}]])}>
          <Swimmer x={540} y={760 + 330 * sink} size={620} f={f} state={{expression: 'fear', to: 'shock', t: lerp(f, [gp - 6, gp + 2], [0, 0.6]), params: {mouthOpen: gp > 0 ? lerp(f, [gp - 4, gp + 2], [0.1, 0.95]) : 0.1, sweat: 0, teeth: 0}, gaze: [0, -0.5], blink: false}} water={1130} under={sink} inflow={lerp(f, [gp - 2, gp + 6], [0, 1])} />
          {/* the wave that sweeps over */}
          <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
            <path d={`M${1300 - wave * 1500} 1130 C${1200 - wave * 1500} 880 ${1500 - wave * 1500} 820 ${1700 - wave * 1500} 1000 L${1700 - wave * 1500} 1400 L${1300 - wave * 1500} 1400 Z`} fill={C.aqua} opacity={0.85 * Math.sin(Math.PI * wave)} />
          </svg>
        </Focus>
      </Hit>
      <Stamp f={f} at={2} text="DANGER" color={C.coral} y={1380} size={124} until={gp - 2} />
      <Tag y={1400} color={C.ice} text="WATER IN" o={lerp(f, [gp, gp + 8], [0, 1])} size={70} />
    </AbsoluteFill>
  );
};

/* ===== 7. REVEAL (signature) — a time ribbon: the gasp kills in MINUTES; freezing comes much later ===== */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const mi = wf('reveal', 'minutes,');
  const fr = wf('reveal', 'freeze.');
  const lo = wf('reveal', 'long');
  const run = lerp(f, [4, mi], [0, 1], inOut);
  const far = lerp(f, [lo, fr + 4], [0, 1], inOut);
  const x0 = 140, xm = 360, xf = 940;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #0b5d78 0%, #07324a 60%, #041b2b 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {new Array(10).fill(0).map((_, i) => { const ph = ((f * 0.01 + i / 10) % 1); return <circle key={i} cx={80 + random(`rb${i}`) * 920} cy={1700 - ph * 1500} r={6 + 10 * random(`rr${i}`)} fill="none" stroke="#bff8ff" strokeWidth={3} opacity={0.5 * (1 - ph)} />; })}
        {/* ribbon */}
        <line x1={x0} y1={1000} x2={xf} y2={1000} stroke="#bff8ff" strokeWidth={10} opacity={0.35} strokeLinecap="round" />
        <line x1={x0} y1={1000} x2={x0 + (xm - x0) * run} y2={1000} stroke={C.coral} strokeWidth={16} strokeLinecap="round" />
        <line x1={xm} y1={1000} x2={xm + (xf - xm) * far} y2={1000} stroke={C.ice} strokeWidth={10} strokeLinecap="round" strokeDasharray="4 22" />
        {/* start: the plunge (splash) */}
        <circle cx={x0} cy={1000} r={30} fill="#ffffff" />
        {/* stopwatch-style marker on MINUTES */}
        <g opacity={run} transform={`translate(${xm} 1000) scale(${0.6 + 0.4 * run})`}>
          <circle r={70} fill={C.coral} stroke="#ffffff" strokeWidth={8} />
          <path d="M0 -40 L0 0 L28 18" stroke="#ffffff" strokeWidth={10} strokeLinecap="round" fill="none" transform={`rotate(${f * 12})`} />
          <rect x={-14} y={-98} width={28} height={22} rx={6} fill="#ffffff" />
        </g>
        {/* far end: freezing (snowflake) */}
        <g opacity={0.35 + 0.65 * far} transform={`translate(${xf} 1000)`}>
          <circle r={60} fill="#0b3a52" stroke={C.ice} strokeWidth={6} />
          {new Array(6).fill(0).map((_, i) => <line key={i} x1={0} y1={0} x2={0} y2={-42} stroke={C.ice} strokeWidth={8} strokeLinecap="round" transform={`rotate(${i * 60})`} />)}
        </g>
      </svg>
      <div style={{position: 'absolute', left: xm - 200, width: 400, top: 1100, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: 72, color: C.coral, opacity: run, textShadow: '0 4px 0 #000'}}>MINUTES</div>
      <div style={{position: 'absolute', left: xf - 240, width: 360, top: 1100, textAlign: 'center', fontFamily: sora, fontWeight: 800, fontSize: 56, lineHeight: 1.05, color: C.ice, opacity: far, textShadow: '0 4px 0 #000'}}>FREEZING<br />MUCH LATER</div>
      <div style={{position: 'absolute', left: x0 - 100, width: 200, top: 840, textAlign: 'center', fontFamily: sora, fontWeight: 800, fontSize: 44, color: '#ffffff'}}>PLUNGE</div>
      <Inset f={f} o={1} state={{expression: 'fear', params: {mouthOpen: 0.5, sweat: 0.3}}} puffs={1} puffRate={5} ring={C.coral} />
      <Stamp f={f} at={wf('reveal', 'kill') - 3} text="COLD SHOCK" color={C.coral} y={640} size={96} />
    </AbsoluteFill>
  );
};

/* ===== 8. PASSES — hard cut to him at the surface: the breaths space out, fear eases ===== */
const Passes: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ps = wf('passes', 'passes');
  const calm = lerp(f, [ps - 10, d], [0, 1]);
  return (
    <AbsoluteFill>
      <Dawn f={f + 420} />
      <KeyLight cx={540} cy={780} strength={0.3} color="255,240,225" />
      <Hit f={f} at={0} amp={6} zoom={0.02}>
        <Focus {...camAt(f, [[0, {fx: 540, fy: 880, s: 1.18}], [d, {fx: 540, fy: 900, s: 1.08}]])}>
          <Swimmer {...HF} f={f} state={{expression: 'fear', to: 'relief', t: calm, params: {sweat: 0.2 * (1 - calm)}, gaze: [0, 0]}} water={HWL} puffs={1} puffRate={Math.round(6 + 10 * calm)} />
        </Focus>
      </Hit>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <circle cx={540} cy={820} r={470} fill="none" stroke="#ffffff" strokeWidth={8} opacity={0.25} />
        <circle cx={540} cy={820} r={470} fill="none" stroke={C.mint} strokeWidth={10} strokeDasharray={`${2 * Math.PI * 470 * lerp(f, [0, d], [0.05, 1])} 4000`} transform="rotate(-90 540 820)" opacity={0.85} />
      </svg>
      <Tag y={1440} color={C.mint} text="IT PASSES" o={lerp(f, [ps - 4, ps + 4], [0, 1])} size={72} />
    </AbsoluteFill>
  );
};

/* ===== 9. PAYOFF — overhead: he leans back and floats, face up and out of the water ===== */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fi = wf('payoff', 'fight');
  const fl = wf('payoff', 'Float,');
  const fc = wf('payoff', 'face');
  const lean = lerp(f, [fl - 8, fl + 10], [0, 1], inOut);
  const thrash = lerp(f, [fi + 2, fi + 10], [1, 0]);
  const sway = Math.sin(f / 20) * 6 + thrash * Math.sin(f / 2.2) * 8;
  const flail = thrash * Math.sin(f / 2.4) * 170;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #7fe3ee 0%, #1fa9c4 50%, #0b5d78 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {new Array(7).fill(0).map((_, i) => { const ph = ((f / 60 + i / 7) % 1); return <ellipse key={i} cx={540} cy={880} rx={200 + ph * 600} ry={160 + ph * 480} fill="none" stroke="#e8fdff" strokeWidth={5} opacity={0.5 * (1 - ph)} />; })}
        {new Array(14).fill(0).map((_, i) => <path key={'g' + i} d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3 Z" fill="#ffffff" opacity={0.5 + 0.5 * Math.sin(f / 5 + i * 2)} transform={`translate(${60 + random(`px${i}`) * 960} ${200 + random(`py${i}`) * 1500}) scale(${1 + random(`ps${i}`)})`} />)}
        {/* arms and body spread under the surface (starfish float) */}
        <g opacity={0.55 + 0.2 * lean} transform={`rotate(${sway * 0.3} 540 900)`}>
          <path d={`M540 1020 L${540 - 300 - 180 * lean} ${980 - 160 * lean - flail} `} stroke={C.skin} strokeWidth={70} strokeLinecap="round" />
          <path d={`M540 1020 L${540 + 300 + 180 * lean} ${980 - 160 * lean + flail} `} stroke={C.skin} strokeWidth={70} strokeLinecap="round" />
          <path d="M540 1000 L540 1500" stroke="#0f7f9a" strokeWidth={230} strokeLinecap="round" />
          <path d={`M500 1500 L${470 - 90 * lean} 1780 M580 1500 L${610 + 90 * lean} 1780`} stroke={C.skin} strokeWidth={80} strokeLinecap="round" />
        </g>
        <rect x={0} y={0} width={W} height={H} fill="#19c3d6" opacity={0.28} />
        {thrash > 0 ? new Array(16).fill(0).map((_, i) => { const side = i % 2 ? 1 : -1; const ph = ((f * 0.08 + i / 16) % 1); const hx = 540 + side * 480, hy = 980 + side * (i % 4 < 2 ? -1 : 1) * Math.sin(f / 2.4) * 170; return <circle key={'th' + i} cx={hx + side * ph * 160 * random(`tx${i}`)} cy={hy - ph * 260 + ph * ph * 300} r={10 + 10 * random(`tr${i}`)} fill="#e8fdff" stroke="#ffffff" strokeWidth={2} opacity={thrash * (1 - ph)} />; }) : null}
      </svg>
      <Focus {...camAt(f, [[0, {fx: 540, fy: 900, s: 1.12}], [fi, {fx: 540, fy: 860, s: 1.2}], [fi + 8, {fx: 540, fy: 860, s: 1.0}], [d, {fx: 540, fy: 860, s: 1.02}]])}>
        <Face x={540} y={800 - 20 * lean} size={560} {...HIM} shirt="#0f7f9a" neck={false} expression={thrash > 0.5 ? 'shock' : 'worry'} to="relief" t={lean} gaze={[0, -0.8 + 0.8 * lean]} tilt={sway} params={{sweat: 0}} />
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {/* water ring around the face: face stays out */}
          <ellipse cx={540} cy={800 - 20 * lean} rx={330} ry={350} fill="none" stroke="#e8fdff" strokeWidth={10} opacity={0.8} />
          <path d={`M${540 - 118} ${800 - 20 * lean - 205} C${540 - 122} ${800 - 20 * lean - 318} ${540 + 122} ${800 - 20 * lean - 318} ${540 + 118} ${800 - 20 * lean - 205} Z`} fill={C.beanie} />
        </svg>
      </Focus>
      <Care o={lerp(f, [0, 8], [0, 1])} />
      <Stamp f={f} at={fi - 3} text="DON'T SWIM YET" color={C.coral} y={1400} size={92} until={fl - 4} />
      <Stamp f={f} at={fl - 3} text="FLOAT" color="#ffffff" y={1380} size={150} until={fc - 4} />
      <Tag y={1420} color="#ffffff" text="FACE OUT" o={lerp(f, [fc - 4, fc + 4], [0, 1])} size={76} />
    </AbsoluteFill>
  );
};

/* ===== 10. LOOP — frame-0 framing again; the skin sensors flash: the skin pulled the trigger ===== */
const Loop: React.FC<{d: number}> = () => {
  const f = useCurrentFrame();
  const sk = wf('loop', 'skin');
  const tr = wf('loop', 'trigger.');
  return (
    <AbsoluteFill>
      <HookShot f={f + 60} title={false} sensors={lerp(f, [sk - 4, sk + 4], [0, 1])} cam={camAt(f, [[0, {fx: 540, fy: 930, s: 1.15}], [60, {fx: 540, fy: 900, s: 1.02}]])} />
      <Flash f={f} at={tr} color="#d9fbff" peak={0.22} dur={6} />
      <Care o={1} />
      <Footer o={lerp(f, [tr, tr + 10], [0, 0.9])} />
    </AbsoluteFill>
  );
};

/* scene sequencing with per-scene crossfade (0 = hard cut on action) */
const XF: Record<string, number> = {skin: 0, brain: 0, pant: 4, heart: 4, danger: 0, reveal: 0, passes: 0, payoff: 0, loop: 0};
const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, skin: Skin, brain: Brain, pant: Pant, heart: Heart, danger: Danger, reveal: Reveal, passes: Passes, payoff: Payoff, loop: Loop};
const Seq: React.FC<{timing: Timing}> = ({timing: tm}) => {
  const sc = tm.scenes;
  return (
    <>
      {sc.map((s, i) => {
        const xf = XF[s.id] ?? 0;
        const from = i === 0 ? 0 : Math.round(Math.max(0, s.start - 0.12) * FPS);
        const nxt = i === sc.length - 1 ? null : sc[i + 1];
        const to = nxt ? Math.round(Math.max(0, nxt.start - 0.12) * FPS) + (XF[nxt.id] ?? 0) : Math.ceil(tm.duration * FPS) + 1;
        const Cmp = MAP[s.id];
        const d = to - from;
        return (
          <Sequence key={s.id} from={from} durationInFrames={d} name={s.id}>
            <Fade xf={i === 0 ? 0 : xf}>{Cmp ? <Cmp d={d} /> : null}</Fade>
          </Sequence>
        );
      })}
    </>
  );
};
const Fade: React.FC<{xf: number; children: React.ReactNode}> = ({xf, children}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{opacity: xf ? interpolate(f, [0, xf], [0, 1], clamp) : 1}}>{children}</AbsoluteFill>;
};

const TAIL = 0.9;
export const ColdVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Seq timing={{...timing, duration: timing.duration + TAIL}} />
    <Captions words={timing.words} top={1610} active="#ffffff" inactive="#e2f8ff" maxWords={3}
      emph={['gasp.', 'choose', 'sensors', 'skin', 'instant.', 'brain,', 'huge', 'fast', "can't", 'heart', 'pressure', 'danger', 'underwater,', 'water.', 'kill', 'minutes,', 'freeze.', 'passes', 'swim.', 'float,', 'face', 'never', 'trigger.']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 72, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.95), 0 0 4px #000', textTransform: 'uppercase', WebkitTextStroke: '3px #041b2b'}} />
    <Grain opacity={0.035} />
    <Vignette strength={0.14} />
  </AbsoluteFill>
);
export const coldFrames = Math.ceil((timing.duration + TAIL) * FPS);
