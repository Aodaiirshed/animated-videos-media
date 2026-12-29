import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Face, FaceParams, Expression} from './v5/Face';
import {Hit, Flash, KeyLight, whip} from './v5/fx';
import {HookTitle} from './v5/Hook';
import T from '../public/audio/WonderLips_scenes.json';

/* WonderSynapse 29 Dec 2026 — "Why your lips crack but your cheeks don't" (chapped lips in winter).
   One primary mechanism: lip skin has almost no oil glands and a much thinner outer layer, so cold, dry air pulls water
   out of it faster than out of the cheek (oil-sealed, thick) → it dries, peels, cracks. Twist: licking leaves them drier
   (saliva evaporates) and its digestive enzymes irritate the thin skin.
   HOOKTEST symptom (odd date): frame 0 = a lit face in alpenglow winter wind, the lower lip splitting with a wince, cheek fine.
   Key colour: rose/peach alpenglow + cherry-red beanie (new vs 22–28 Dec). One recurring object changing state: a split
   cross-section CHEEK | LIP (oil film, water drops, wind, cracks, saliva film, enzymes). Focus/Tag/Stamp/Doctor follow the
   BrainFreeze/Sore kit pattern; all story scenes new. */
const timing = T as unknown as Timing;
const C = {bg: '#06121f', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', cherry: '#d7263d', rose: '#ff9a8b', peach: '#ffc8a2',
  skin: '#e2a57c', lip: '#d4626e', lipDry: '#c58d8f', oil: '#ffd166', water: '#4fc3ff', sal: '#bfe9ff', coat: '#24476b'};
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
const Tag: React.FC<{y: number; color: string; text: string; o: number; size?: number}> = ({y, color, text, o, size = 64}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: o, pointerEvents: 'none'}}>
    <div style={{scale: String(0.85 + 0.15 * o), fontFamily: sora, fontWeight: 800, fontSize: size, color, padding: '8px 26px', border: `5px solid ${color}`, borderRadius: 16, background: 'rgba(10,21,48,0.9)', boxShadow: `0 0 26px ${color}`, whiteSpace: 'nowrap', letterSpacing: 2}}>{text}</div>
  </div>
);
const Stamp: React.FC<{f: number; at: number; text: string; color: string; y: number; size?: number; until?: number}> = ({f, at, text, color, y, size = 130, until = 1e9}) => {
  if (f < at) return null;
  const q = interpolate(f, [at, at + 5], [0, 1], clamp) * interpolate(f, [until - 6, until], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: size, letterSpacing: 4, color, scale: String(1.45 - 0.45 * interpolate(f, [at, at + 5], [0, 1], clamp)), opacity: q, rotate: '-4deg', textShadow: `0 0 30px ${color}, 0 8px 0 #000, 0 0 6px #000`, whiteSpace: 'nowrap'}}>{text}</div>
  );
};
const Doctor: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 46, right: 46, top: 70, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 42, lineHeight: 1.22, color: '#e8fbff', padding: '14px 16px', borderRadius: 18, background: 'rgba(10,21,48,0.94)', border: `4px solid ${C.coral}`, opacity: o}}>
    Cracks not healing after a few weeks,<br />or swelling or pus? <span style={{color: C.coral}}>Talk to a doctor.</span>
  </div>
);
const Footer: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: '#ffffff', letterSpacing: 6, opacity: o, textShadow: '0 2px 6px #000'}}>WONDERSYNAPSE</div>
);
const LabBg: React.FC<{tint?: string}> = ({tint = '#2f7f93'}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, ${tint} 0%, #17496a 52%, #0c2240 96%)`}}>
      <svg width={W} height={H} style={{position: 'absolute', opacity: 0.1}}>
        {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.5) % 72)} x2={W} y2={i * 72 + ((f * 0.5) % 72)} stroke={C.cyan} strokeWidth={1} />)}
        {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={C.cyan} strokeWidth={1} />)}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- WINTER: alpenglow sky, snowy hills, pines, falling snow, wind streaks ---------- */
const Winter: React.FC<{f: number; wind?: number}> = ({f, wind = 0.5}) => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #ff8f86 0%, #ffb59a 30%, #ffd9c0 52%, #f7e6ee 70%)'}}>
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <circle cx={820} cy={380} r={110} fill="#fff4e0" opacity={0.85} />
      <circle cx={820} cy={380} r={220} fill="#ffe2c4" opacity={0.35} style={{filter: 'blur(30px)'}} />
      <path d="M0 980 L170 760 L300 900 L470 700 L640 900 L800 740 L1080 960 L1080 1920 L0 1920 Z" fill="#c9a4c4" opacity={0.75} />
      <path d="M170 760 L215 818 L190 812 L170 840 L150 812 L128 818 Z M470 700 L520 764 L494 756 L470 790 L446 756 L420 764 Z M800 740 L846 800 L820 794 L800 820 L780 794 L754 800 Z" fill="#ffffff" />
      {new Array(9).fill(0).map((_, i) => {
        const x = 40 + i * 125 + (i % 2) * 30, b = 1080 + (i % 3) * 30, h = 150 + (i % 4) * 30;
        return <path key={i} d={`M${x} ${b - h} L${x + 46} ${b} L${x - 46} ${b} Z`} fill="#7a5a86" opacity={0.75} />;
      })}
      <path d="M0 1100 C300 1040 700 1150 1080 1060 L1080 1920 L0 1920 Z" fill="#ffffff" />
      <path d="M0 1100 C300 1040 700 1150 1080 1060 L1080 1140 C700 1220 300 1120 0 1180 Z" fill="#cfe3f7" opacity={0.7} />
      {/* snow */}
      {new Array(46).fill(0).map((_, i) => {
        const r = (q: string) => random(`sn${i}${q}`);
        const sp = 1 + r('s') * 2;
        const x = ((r('x') * 1300 + f * (4 + 14 * wind) * sp) % 1300) - 110;
        const y = ((r('y') * 2000 + f * 3 * sp) % 2000) - 40;
        return <circle key={i} cx={x} cy={y} r={3 + r('r') * 6} fill="#ffffff" opacity={0.85} />;
      })}
      {/* wind streaks */}
      {new Array(10).fill(0).map((_, i) => {
        const r = (q: string) => random(`ws${i}${q}`);
        const x = ((r('x') * 1600 + f * 38 * (0.7 + r('s'))) % 1600) - 300;
        const y = 420 + r('y') * 1100;
        return <path key={i} d={`M${x} ${y} q 110 -18 220 0 t 220 0`} stroke="#ffffff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={wind * 0.75} />;
      })}
    </svg>
  </AbsoluteFill>
);

/* ---------- PERSON: Face + beanie + scarf + lips overlay drawn in the face's own coordinates ---------- */
const FACE = {x: 540, y: 820, size: 760};
const mouthFix: Partial<FaceParams> = {mouthOpen: 0, teeth: 0, smile: 0, mouthW: 0.62};
// lip state: crack 0..1, dry 0..1, wet 0..1 (licked shine), lick 0..1 (tongue sweep), parted 0..1
type LipS = {crack?: number; dry?: number; wet?: number; lick?: number; peel?: number};
const LipsG: React.FC<{s: LipS; f: number}> = ({s, f}) => {
  const {crack = 0, dry = 0, wet = 0, lick = 0, peel = 0} = s;
  const col = interpolate(dry, [0, 1], [0, 1]);
  const fill = col > 0.5 ? C.lipDry : C.lip;
  const part = lick > 0 && lick < 1 ? 1 : 0;
  const up = 'M-36 54 C-22 43 -9 41 0 47 C9 41 22 43 36 54 C20 56 -20 56 -36 54 Z';
  const lo = `M-36 ${54 + part * 2} C-20 ${57 + part * 3} 20 ${57 + part * 3} 36 ${54 + part * 2} C27 ${72 + part * 3} -27 ${72 + part * 3} -36 ${54 + part * 2} Z`;
  const cracks = [[-14, 1], [2, 0.8], [17, 1.1], [-25, 0.7], [-3, 0.6]];
  const nc = Math.round(crack * cracks.length);
  const tx = -40 + 80 * lick;
  return (
    <g>
      <path d={up} fill={fill} />
      <path d={lo} fill={fill} />
      <path d={up} fill="#000" opacity={0.14} />
      <path d="M-36 54 C-20 56 20 56 36 54" stroke="#6d2330" strokeWidth={2.4} fill="none" />
      {/* tongue sweeping along the lower lip */}
      {part ? <ellipse cx={tx} cy={63} rx={13} ry={7.5} fill="#ef7f8f" stroke="#a63c4c" strokeWidth={1.4} /> : null}
      {/* cracks on the lower lip */}
      {cracks.slice(0, nc).map(([x, k], i) => (
        <g key={i}>
          <path d={`M${x} ${57} L${x + 2.2 * k} ${61.5} L${x - 1.6 * k} ${65.5} L${x + 1} ${69}`} stroke="#8e1b2c" strokeWidth={2.2} fill="none" strokeLinejoin="round" />
          <path d={`M${x} ${57} L${x + 2.2 * k} ${61.5} L${x - 1.6 * k} ${65.5}`} stroke={C.coral} strokeWidth={0.9} fill="none" opacity={0.8 + 0.2 * Math.sin(f / 3 + i)} />
        </g>
      ))}
      {/* peeling flakes */}
      {peel > 0 ? [[-20, 47], [12, 45.5], [26, 66], [-6, 69]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y} l5 -${2 + 3 * peel} l4 ${2.5} z`} fill="#f4dede" stroke="#b78a8f" strokeWidth={0.6} opacity={Math.min(1, peel * 2)} />
      )) : null}
      {/* wet shine */}
      {wet > 0 ? <>
        <ellipse cx={-8} cy={61} rx={15} ry={3} fill="#ffffff" opacity={0.75 * wet} />
        <ellipse cx={12} cy={47.5} rx={8} ry={1.8} fill="#ffffff" opacity={0.6 * wet} />
      </> : null}
    </g>
  );
};
const Person: React.FC<{f: number; x?: number; y?: number; size?: number; expr: Expression; to?: Expression; t?: number; lips: LipS; rings?: {cheek?: number; lip?: number}; gaze?: [number, number]}> = ({f, x = FACE.x, y = FACE.y, size = FACE.size, expr, to, t = 0, lips, rings = {}, gaze = [0, 0.1]}) => {
  const k = size / 200;
  const tf = `translate(${x} ${y}) scale(${k})`;
  const pulse = (f % 24) / 24;
  return (
    <>
      <Face x={x} y={y} size={size} expression={expr} to={to} t={t} params={mouthFix} hair="short" hairColor="#3b2416" skin={C.skin} rim={C.cyan} shirt={C.coat} gaze={gaze} yaw={0} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <g transform={tf}>
          {/* beanie */}
          <path d="M-96 -46 C-104 -120 -50 -142 0 -142 C50 -142 104 -120 96 -46 Z" fill={C.cherry} />
          <rect x={-102} y={-62} width={204} height={30} rx={12} fill="#b01d31" />
          {new Array(9).fill(0).map((_, i) => <line key={i} x1={-90 + i * 22.5} y1={-60} x2={-90 + i * 22.5} y2={-34} stroke="#8e1526" strokeWidth={2.4} />)}
          <circle cx={0} cy={-146} r={18} fill="#ffe7ec" />
          {/* scarf */}
          <path d="M-70 98 C-40 126 40 126 70 98 L84 132 C40 162 -40 162 -84 132 Z" fill={C.cherry} />
          <path d="M30 126 L60 210 L34 216 L14 132 Z" fill="#b01d31" />
          {/* cold flush on cheeks */}
          <ellipse cx={-60} cy={24} rx={22} ry={13} fill="#ff6f7d" opacity={0.25} />
          <ellipse cx={60} cy={24} rx={22} ry={13} fill="#ff6f7d" opacity={0.25} />
          <LipsG s={lips} f={f} />
          {/* markers */}
          {rings.cheek ? <g opacity={rings.cheek}>
            <circle cx={-60} cy={20} r={28 + 3 * Math.sin(f / 5)} fill="none" stroke={C.mint} strokeWidth={3.4} />
            <path d="M-71 20 l7 8 l15 -16" stroke={C.mint} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g> : null}
          {rings.lip ? <g opacity={rings.lip}>
            <ellipse cx={0} cy={58} rx={50} ry={22} fill="none" stroke={C.coral} strokeWidth={3.4} />
            <ellipse cx={0} cy={58} rx={50 + 18 * pulse} ry={22 + 10 * pulse} fill="none" stroke={C.coral} strokeWidth={2.4} opacity={1 - pulse} />
          </g> : null}
        </g>
      </svg>
    </>
  );
};

/* ---------- SKIN SECTION: CHEEK (left) | LIP (right), the recurring object ---------- */
const SURF = 600; // skin surface y
const COL = {cheek: [80, 520], lip: [560, 1000]} as const;
type SecP = {f: number; oil?: number; wind?: number; pull?: number; crack?: number; peel?: number; saliva?: number; evap?: number; enz?: number; irrit?: number; dimCheek?: number; labels?: number};
const drops = (side: 'c' | 'l', n: number) => new Array(n).fill(0).map((_, i) => {
  const r = (q: string) => random(`dr${side}${i}${q}`);
  const [a, b] = side === 'c' ? COL.cheek : COL.lip;
  return {x: a + 40 + r('x') * (b - a - 80), y: SURF + 90 + r('y') * 560, d: r('d'), ph: r('p')};
});
const DC = drops('c', 22), DL = drops('l', 22);
const Section: React.FC<SecP> = ({f, oil = 1, wind = 0, pull = 0, crack = 0, peel = 0, saliva = 0, evap = 0, enz = 0, irrit = 0, dimCheek = 0, labels = 1}) => {
  const [ca, cb] = COL.cheek, [la, lb] = COL.lip;
  const cornC = 112, cornL = 24; // outer (horny) layer thickness: cheek thick, lip thin
  const lost = Math.min(1, pull + evap * 0.6);
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <linearGradient id="derm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2b9a6" /><stop offset="1" stopColor="#d98b7c" /></linearGradient>
        <linearGradient id="dermL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f0a0a0" /><stop offset="1" stopColor="#cf7676" /></linearGradient>
        <filter id="g8"><feGaussianBlur stdDeviation="8" /></filter>
        <clipPath id="cpC"><rect x={ca} y={SURF - 30} width={cb - ca} height={900} rx={26} /></clipPath>
        <clipPath id="cpL"><rect x={la} y={SURF - 30} width={lb - la} height={900} rx={26} /></clipPath>
      </defs>
      {/* air band */}
      {wind > 0 ? new Array(14).fill(0).map((_, i) => {
        const r = (q: string) => random(`aw${i}${q}`);
        const x = ((r('x') * 1500 + f * 30 * (0.7 + r('s'))) % 1500) - 260;
        const y = 380 + r('y') * 190;
        return <path key={i} d={`M${x} ${y} q 70 -12 140 0 t 140 0`} stroke="#e6f6ff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={wind * 0.7} />;
      }) : null}
      {/* ===== CHEEK column ===== */}
      <g clipPath="url(#cpC)" opacity={1 - 0.35 * dimCheek}>
        <rect x={ca} y={SURF} width={cb - ca} height={900} fill="url(#derm)" />
        {/* living epidermis */}
        <rect x={ca} y={SURF + cornC} width={cb - ca} height={130} fill="#f7d2bf" />
        {new Array(16).fill(0).map((_, i) => <circle key={i} cx={ca + 20 + (i % 8) * 56 + (i > 7 ? 28 : 0)} cy={SURF + cornC + 34 + (i > 7 ? 62 : 0)} r={22} fill="#f1bfa9" stroke="#d99b85" strokeWidth={3} />)}
        {/* thick outer layer: stacked flat cells */}
        {new Array(5).fill(0).map((_, row) => new Array(6).fill(0).map((_, c) => (
          <rect key={row + '-' + c} x={ca - 30 + c * 84 + (row % 2) * 42} y={SURF + row * 22.4} width={80} height={19} rx={8} fill="#fbe1d2" stroke="#e0b3a0" strokeWidth={2.5} />
        )))}
        {/* hair follicle + oil gland */}
        <path d={`M300 ${SURF} L292 ${SURF + 470} C292 ${SURF + 510} 330 ${SURF + 510} 330 ${SURF + 470} L318 ${SURF}`} fill="#c9826f" stroke="#a5604f" strokeWidth={3} />
        <line x1={310} y1={SURF + 490} x2={306} y2={SURF - 60} stroke="#4a2e22" strokeWidth={6} />
        <path d={`M330 ${SURF + 330} C380 ${SURF + 300} 430 ${SURF + 330} 420 ${SURF + 380} C440 ${SURF + 420} 390 ${SURF + 450} 350 ${SURF + 420} C330 ${SURF + 410} 325 ${SURF + 370} 330 ${SURF + 330} Z`} fill={C.oil} stroke="#c99a2b" strokeWidth={4} />
        {/* oil rising up the follicle */}
        {oil > 0 ? new Array(6).fill(0).map((_, i) => {
          const t = ((f * 0.025 + i / 6) % 1);
          return <circle key={i} cx={312} cy={SURF + 360 - t * 380} r={9} fill={C.oil} opacity={oil * (t < 0.92 ? 1 : 0)} />;
        }) : null}
        {/* water drops held in */}
        {DC.map((d, i) => <circle key={i} cx={d.x + Math.sin(f / 10 + i) * 4} cy={d.y} r={11} fill={C.water} stroke="#d9f3ff" strokeWidth={2.5} opacity={0.95} />)}
      </g>
      {/* oil film sealing the cheek surface */}
      {oil > 0 ? <rect x={ca} y={SURF - 16} width={(cb - ca) * Math.min(1, oil)} height={18} rx={9} fill={C.oil} opacity={0.95} style={{filter: 'drop-shadow(0 0 10px #ffd166)'}} /> : null}
      {/* wind drops bouncing off the cheek film */}
      {wind > 0 && oil > 0.5 ? [0, 1, 2].map((k) => {
        const t = ((f * 0.04 + k / 3) % 1);
        return <circle key={k} cx={ca + 80 + t * 360} cy={SURF - 40 - Math.abs(Math.sin(t * Math.PI)) * 50} r={7} fill="#e6f6ff" opacity={wind * 0.8} />;
      }) : null}

      {/* ===== LIP column ===== */}
      <g clipPath="url(#cpL)">
        <rect x={la} y={SURF} width={lb - la} height={900} fill="url(#dermL)" />
        {/* capillary loops close to the surface */}
        {new Array(6).fill(0).map((_, i) => {
          const x = la + 40 + i * 70;
          return <path key={i} d={`M${x} ${SURF + 420} L${x} ${SURF + 150} C${x} ${SURF + 120} ${x + 30} ${SURF + 120} ${x + 30} ${SURF + 150} L${x + 30} ${SURF + 420}`} stroke="#c2304a" strokeWidth={9} fill="none" opacity={0.7} />;
        })}
        <rect x={la} y={SURF + cornL} width={lb - la} height={100} fill={irrit > 0 ? interpolate(irrit, [0, 1], [0, 1]) > 0.5 ? '#f4a3a3' : '#f7cbbf' : '#f7cbbf'} />
        {new Array(16).fill(0).map((_, i) => <circle key={i} cx={la + 20 + (i % 8) * 56 + (i > 7 ? 28 : 0)} cy={SURF + cornL + 28 + (i > 7 ? 46 : 0)} r={20} fill="#f0b9a8" stroke="#d6917e" strokeWidth={3} />)}
        {/* thin outer layer: one row */}
        {new Array(6).fill(0).map((_, c) => {
          const lift = peel * (c % 2 ? 1 : 0.4) * 22;
          return <rect key={c} x={la - 30 + c * 84} y={SURF + 2 - lift} width={80} height={18} rx={8} fill={crack > 0 ? '#f3dcd6' : '#fbe1d2'} stroke="#e0b3a0" strokeWidth={2.5} transform={`rotate(${-lift * 0.6} ${la - 30 + c * 84} ${SURF + 10})`} />;
        })}
        {/* irritation glow under the enzymes */}
        {irrit > 0 ? <rect x={la} y={SURF} width={lb - la} height={140} fill={C.coral} opacity={0.32 * irrit * (0.8 + 0.2 * Math.sin(f / 3))} filter="url(#g8)" /> : null}
        {/* water drops: pulled out through the thin surface */}
        {DL.map((d, i) => {
          const go = Math.max(0, Math.min(1, lost * 1.7 - d.d * 0.7));
          const y = d.y + (SURF - 180 - d.y) * go * go;
          const x = d.x + go * go * (120 + 60 * d.ph);
          return <circle key={i} cx={x + Math.sin(f / 10 + i) * 4} cy={y} r={11 * (1 - 0.5 * go)} fill={C.water} stroke="#d9f3ff" strokeWidth={2.5} opacity={1 - Math.max(0, go - 0.75) * 4} />;
        })}
        {/* cracks splitting down from the surface */}
        {crack > 0 ? [la + 110, la + 250, la + 370].map((x, i) => {
          const dep = 170 * Math.min(1, crack * 1.4 - i * 0.15);
          if (dep <= 0) return null;
          return <path key={i} d={`M${x - 26} ${SURF - 2} L${x - 8} ${SURF + dep * 0.4} L${x - 14} ${SURF + dep * 0.7} L${x} ${SURF + dep} L${x + 10} ${SURF + dep * 0.6} L${x + 6} ${SURF + dep * 0.35} L${x + 26} ${SURF - 2} Z`} fill="#5b1220" stroke={C.coral} strokeWidth={4} strokeLinejoin="round" />;
        }) : null}
      </g>
      {/* water leaving into the air above the lip (vapour wisps) */}
      {lost > 0 ? new Array(8).fill(0).map((_, i) => {
        const t = ((f * 0.03 + i / 8) % 1);
        return <path key={i} d={`M${la + 60 + i * 50} ${SURF - 20 - t * 160} q 14 -18 0 -36 q -14 -18 0 -36`} stroke={C.water} strokeWidth={5} fill="none" opacity={lost * (1 - t) * 0.8} strokeLinecap="round" />;
      }) : null}
      {/* saliva film on the lip + enzymes + evaporation */}
      {saliva > 0 ? <>
        <rect x={la} y={SURF - 22} width={lb - la} height={24 * (1 - 0.8 * evap)} rx={10} fill={C.sal} opacity={0.85 * saliva} />
        {evap > 0 ? new Array(10).fill(0).map((_, i) => {
          const t = ((f * 0.035 + i / 10) % 1);
          return <circle key={i} cx={la + 30 + i * 44 + Math.sin(f / 6 + i) * 10} cy={SURF - 30 - t * 200} r={8 * (1 - t)} fill={C.sal} opacity={evap * (1 - t)} />;
        }) : null}
        {enz > 0 ? new Array(7).fill(0).map((_, i) => {
          const x = la + 40 + i * 62 + Math.sin(f / 7 + i) * 8;
          const y = SURF - 12 + Math.cos(f / 5 + i) * 3;
          return <g key={i} opacity={enz} transform={`translate(${x} ${y}) rotate(${(f * 3 + i * 50) % 360})`}>
            <path d="M-12 0 L-6 -10 L6 -10 L12 0 L6 10 L-6 10 Z" fill="#ffb347" stroke="#fff3d6" strokeWidth={2.5} />
          </g>;
        }) : null}
      </> : null}
      {/* column headers */}
      <g opacity={labels}>
        <text x={(ca + cb) / 2} y={SURF + 700} textAnchor="middle" fontFamily={sora} fontWeight={900} fontSize={64} fill="#ffffff" stroke="#06121f" strokeWidth={8} paintOrder="stroke">CHEEK</text>
        <text x={(la + lb) / 2} y={SURF + 700} textAnchor="middle" fontFamily={sora} fontWeight={900} fontSize={64} fill="#ffffff" stroke="#06121f" strokeWidth={8} paintOrder="stroke">LIP</text>
      </g>
    </svg>
  );
};
/* small orientation inset: the face with a ring on the spot we are inside */
const Inset: React.FC<{f: number; o: number; spot: 'cheek' | 'lip'; lips: LipS}> = ({f, o, spot, lips}) => (
  <div style={{position: 'absolute', left: 800, top: 300, width: 240, height: 240, borderRadius: 120, overflow: 'hidden', border: `6px solid ${spot === 'cheek' ? C.mint : C.coral}`, opacity: o, background: '#ffcdb4'}}>
    <div style={{position: 'absolute', left: -420, top: -700 + 0, width: W, height: H, transform: 'scale(0.42)', transformOrigin: '540px 860px'}}>
      <Person f={f} expr="worry" lips={lips} rings={spot === 'cheek' ? {cheek: 1} : {lip: 1}} />
    </div>
  </div>
);

/* ===== 1. HOOK — frame 0: winter wind, the lower lip splits, wince; cheek fine ===== */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ck = wf('hook', 'cheeks');
  return (
    <AbsoluteFill>
      <Winter f={f} wind={0.8} />
      <KeyLight cx={540} cy={820} strength={0.35} color="255,236,220" />
      <Focus {...camAt(f, [[0, {fx: 540, fy: 950, s: 1.3}], [d, {fx: 540, fy: 970, s: 1.38}]])} cy={900}>
        <Hit f={f} at={0} amp={12} zoom={0.05}>
          <Hit f={f} at={16} amp={8} zoom={0.02}>
            <Person f={f} expr="calm" to="pain" t={lerp(f, [0, 6], [0.6, 1])} lips={{crack: lerp(f, [0, 18], [0.4, 1]), dry: 1, peel: lerp(f, [6, 30], [0, 1])}} rings={{lip: lerp(f, [0, 6], [0.6, 1]), cheek: lerp(f, [ck - 4, ck + 4], [0, 1])}} gaze={[0, 0.25]} />
          </Hit>
        </Hit>
      </Focus>
      <Flash f={f} at={0} color="#ffd1d1" peak={0.25} dur={5} />
      <HookTitle words={['LIPS', 'CRACK.', 'CHEEKS', "DON'T."]} f={f} at={0} gap={9} y={190} size={118} accentWords={[1]} accent={C.coral} />
    </AbsoluteFill>
  );
};

/* ===== 2. WIND — same face, a gust hits both; "why only the lips?" ===== */
const Wind: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fr = wf('wind', 'freezing');
  const wh = wf('wind', 'why');
  const gust = lerp(f, [fr - 6, fr + 4], [0.3, 1]);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, 1)}}>
        <Winter f={f} wind={gust} />
        <KeyLight cx={540} cy={820} strength={0.3} color="255,236,220" />
        <Focus {...camAt(f, [[0, {fx: 540, fy: 900, s: 0.9}], [wh, {fx: 540, fy: 960, s: 1.0}], [d, {fx: 540, fy: 1000, s: 1.32}]])} cy={920}>
          <Hit f={f} at={fr} amp={8} zoom={0.02}>
            <Person f={f} expr="pain" to="worry" t={lerp(f, [6, 20], [0, 1])} lips={{crack: 1, dry: 1, peel: 1}} rings={{cheek: lerp(f, [4, 12], [0, 1]), lip: lerp(f, [wh - 4, wh + 4], [0, 1])}} gaze={[lerp(f, [wh - 4, wh + 6], [0, -0.3]), 0.45]} />
          </Hit>
        </Focus>
      </div>
      <Stamp f={f} at={wh - 2} text="WHY ONLY LIPS?" color="#ffffff" y={210} size={88} />
    </AbsoluteFill>
  );
};

/* ===== 3. CHEEK — zoom into the cheek ring, an x-ray iris opens into the cheek skin: oil rises and seals it ===== */
const Cheek: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const zm = wf('cheek', 'Zoom');
  const gl = wf('cheek', 'glands');
  const se = wf('cheek', 'sealing');
  const k = FACE.size / 200;
  const cheekPt = {x: FACE.x - 60 * k, y: FACE.y + 20 * k};
  const irisAt = zm + 10;
  const iris = interpolate(f, [irisAt, irisAt + 12], [0, 1300], {...clamp, easing: inOut});
  const oil = interpolate(f, [gl, se + 6], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Winter f={f} wind={0.6} />
      <Focus {...camAt(f, [[0, {fx: 540, fy: 1000, s: 1.32}], [irisAt + 6, {fx: cheekPt.x, fy: cheekPt.y, s: 4.2}]])} cy={920}>
        <Person f={f} expr="worry" lips={{crack: 1, dry: 1, peel: 1}} rings={{cheek: 1}} gaze={[0, 0.3]} />
      </Focus>
      <div style={{position: 'absolute', inset: 0, clipPath: `circle(${iris}px at 540px 920px)`}}>
        <LabBg />
        <Focus {...camAt(f, [[irisAt, {fx: 300, fy: 860, s: 2.0}], [se, {fx: 300, fy: 840, s: 1.7}], [d, {fx: 300, fy: 840, s: 1.55}]])} cy={940}>
          <Section f={f} oil={oil} wind={lerp(f, [se - 4, se + 8], [0, 1])} labels={0} />
        </Focus>
        <Inset f={f} o={lerp(f, [irisAt + 10, irisAt + 18], [0, 1])} spot="cheek" lips={{crack: 1, dry: 1, peel: 1}} />
      </div>
      <Tag y={250} color={C.oil} text="OIL GLAND" o={lerp(f, [gl - 2, gl + 6], [0, 1]) * lerp(f, [se - 6, se], [1, 0])} size={66} />
      <Tag y={250} color={C.oil} text="OIL SEAL" o={lerp(f, [se, se + 6], [0, 1])} size={66} />
    </AbsoluteFill>
  );
};

/* ===== 4. LIPS — pan across to the lip column: no gland, thin layer; pull back into the split comparison ===== */
const Lips: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const no = wf('lips', 'no');
  const th = wf('lips', 'thinner');
  return (
    <AbsoluteFill>
      <LabBg />
      <Focus {...camAt(f, [[0, {fx: 300, fy: 840, s: 1.55}], [12, {fx: 780, fy: 840, s: 1.6}], [th - 8, {fx: 780, fy: 820, s: 1.6}], [th + 6, {fx: 540, fy: 880, s: 1.12}], [d, {fx: 540, fy: 880, s: 1.1}]])} cy={900}>
        <Section f={f} oil={1} labels={lerp(f, [th - 2, th + 6], [0, 1])} />
        {/* thickness brackets */}
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', opacity: lerp(f, [th - 2, th + 6], [0, 1])}}>
          <path d={`M60 ${SURF} L44 ${SURF} L44 ${SURF + 112} L60 ${SURF + 112}`} stroke={C.mint} strokeWidth={7} fill="none" />
          <path d={`M1020 ${SURF} L1036 ${SURF} L1036 ${SURF + 24} L1020 ${SURF + 24}`} stroke={C.coral} strokeWidth={7} fill="none" />
        </svg>
      </Focus>
      <Inset f={f} o={lerp(f, [6, 14], [0, 1]) * lerp(f, [th - 6, th], [1, 0])} spot="lip" lips={{crack: 1, dry: 1, peel: 1}} />
      <Tag y={250} color={C.coral} text="NO OIL GLANDS" o={lerp(f, [no - 2, no + 6], [0, 1]) * lerp(f, [th - 8, th - 2], [1, 0])} size={66} />
      <Tag y={250} color={C.coral} text="THIN SKIN" o={lerp(f, [th - 2, th + 6], [0, 1])} size={66} />
    </AbsoluteFill>
  );
};

/* ===== 5. REVEAL — cold dry air sweeps over: lip water is pulled out, cheek holds ===== */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const co = wf('reveal', 'cold,');
  const pu = wf('reveal', 'pulls');
  const pull = interpolate(f, [pu - 4, d], [0, 0.7], {...clamp, easing: inOut});
  return (
    <AbsoluteFill>
      <LabBg tint="#3a8aa6" />
      <Focus {...camAt(f, [[0, {fx: 540, fy: 880, s: 1.1}], [pu, {fx: 700, fy: 860, s: 1.2}], [d, {fx: 760, fy: 820, s: 1.32}]])} cy={900}>
        <Section f={f} oil={1} wind={lerp(f, [co - 6, co + 4], [0, 1])} pull={pull} labels={lerp(f, [0, 8], [1, 0])} />
      </Focus>
      <Tag y={250} color="#e6f6ff" text="COLD, DRY AIR" o={lerp(f, [co - 2, co + 6], [0, 1]) * lerp(f, [pu, pu + 6], [1, 0])} size={66} />
      <Tag y={250} color={C.water} text="WATER PULLED OUT" o={lerp(f, [pu + 4, pu + 10], [0, 1])} size={62} />
    </AbsoluteFill>
  );
};

/* ===== 6. CRACK — the lip surface dries, peels and splits; then back on the face ===== */
const Crack: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pe = wf('crack', 'peel,');
  const cr = wf('crack', 'crack');
  const toFace = cr + 6;
  return (
    <AbsoluteFill>
      {f < toFace ? (
        <>
          <LabBg tint="#3a8aa6" />
          <Hit f={f} at={cr} amp={12} zoom={0.04}>
            <Focus {...camAt(f, [[0, {fx: 760, fy: 820, s: 1.32}], [cr, {fx: 780, fy: 760, s: 1.7}]])} cy={900}>
              <Section f={f} oil={1} wind={0.6} pull={0.8} labels={0} peel={lerp(f, [pe - 4, pe + 6], [0, 1])} crack={lerp(f, [cr - 2, cr + 8], [0, 1])} />
            </Focus>
          </Hit>
          <Flash f={f} at={cr} color="#ff9a9a" peak={0.25} dur={6} />
          <Stamp f={f} at={pe - 2} text="PEEL" color="#ffe7ec" y={230} size={110} until={cr - 1} />
          <Stamp f={f} at={cr - 1} text="CRACK" color={C.coral} y={230} size={130} />
        </>
      ) : (
        <div style={{position: 'absolute', inset: 0, ...whip(f, toFace, -1)}}>
          <Winter f={f} wind={0.7} />
          <Focus {...camAt(f, [[toFace, {fx: 540, fy: 1060, s: 2.1}], [d, {fx: 540, fy: 1040, s: 1.9}]])} cy={900}>
            <Person f={f} expr="pain" lips={{crack: 1, dry: 1, peel: 1}} rings={{}} gaze={[0, 0.3]} />
          </Focus>
          <Stamp f={f} at={toFace} text="CRACK" color={C.coral} y={120} size={130} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ===== 7. LICK — the reflex fix: tongue sweeps the lips, they shine; BIG MISTAKE ===== */
const Lick: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const li = wf('lick', 'lick');
  const bm = wf('lick', 'Big');
  const lick = interpolate(f, [li - 4, li + 16], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Winter f={f} wind={0.6} />
      <KeyLight cx={540} cy={900} strength={0.3} color="255,236,220" />
      <Focus {...camAt(f, [[0, {fx: 540, fy: 1040, s: 1.9}], [bm, {fx: 540, fy: 1000, s: 1.55}], [d, {fx: 540, fy: 990, s: 1.45}]])} cy={900}>
        <Person f={f} expr="worry" to={f > bm ? 'shock' : 'relief'} t={f > bm ? lerp(f, [bm, bm + 6], [0, 0.8]) : lerp(f, [li, li + 10], [0, 0.7])} lips={{crack: 1, dry: 1, peel: lerp(f, [li, li + 14], [1, 0.2]), lick: lick, wet: lerp(f, [li + 2, li + 12], [0, 1])}} gaze={[0, f > bm ? 0.6 : -0.2]} />
      </Focus>
      <Stamp f={f} at={bm - 1} text="BIG MISTAKE" color={C.coral} y={230} size={108} />
    </AbsoluteFill>
  );
};

/* ===== 8. SALIVA — back in the lip section: a spit film evaporates and drags more water out ===== */
const Saliva: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ev = wf('saliva', 'evaporates');
  const dr = wf('saliva', 'drier');
  const evap = interpolate(f, [ev - 2, dr + 4], [0, 1], {...clamp, easing: inOut});
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, 1)}}>
        <LabBg tint="#3a8aa6" />
        <Focus {...camAt(f, [[0, {fx: 780, fy: 760, s: 1.7}], [d, {fx: 780, fy: 780, s: 1.5}]])} cy={900}>
          <Section f={f} oil={1} wind={0.5} pull={0.8 + 0.2 * evap} crack={1} saliva={1} evap={evap} dimCheek={1} labels={0} />
        </Focus>
        <Inset f={f} o={lerp(f, [2, 10], [0, 1])} spot="lip" lips={{crack: 1, dry: 0, wet: 1 - evap}} />
      </div>
      <Tag y={250} color={C.sal} text="SPIT" o={lerp(f, [2, 8], [0, 1]) * lerp(f, [ev, ev + 4], [1, 0])} size={70} />
      <Tag y={250} color={C.sal} text="EVAPORATES" o={lerp(f, [ev + 4, ev + 10], [0, 1]) * lerp(f, [dr - 6, dr - 1], [1, 0])} size={66} />
      <Stamp f={f} at={dr - 1} text="EVEN DRIER" color={C.coral} y={230} size={100} />
    </AbsoluteFill>
  );
};

/* ===== 9. ENZYME — the film carries digestive enzymes; the thin skin under them flares red ===== */
const Enzyme: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const en = wf('enzyme', 'enzymes');
  const ir = wf('enzyme', 'irritate');
  return (
    <AbsoluteFill>
      <LabBg tint="#3a8aa6" />
      <Focus {...camAt(f, [[0, {fx: 780, fy: 780, s: 1.5}], [en, {fx: 780, fy: 640, s: 2.3}], [d, {fx: 780, fy: 660, s: 2.1}]])} cy={900}>
        <Section f={f} oil={1} wind={0.3} pull={1} crack={1} saliva={0.7} evap={0.5} enz={lerp(f, [en - 6, en + 4], [0, 1])} irrit={lerp(f, [ir - 4, ir + 8], [0, 1])} dimCheek={1} labels={0} />
      </Focus>
      <Tag y={250} color="#ffb347" text="DIGESTIVE ENZYMES" o={lerp(f, [en - 2, en + 6], [0, 1]) * lerp(f, [ir - 6, ir], [1, 0])} size={60} />
      <Tag y={250} color={C.coral} text="IRRITATED" o={lerp(f, [ir, ir + 6], [0, 1])} size={66} />
    </AbsoluteFill>
  );
};

/* ===== 10. PAYOFF — pull back to the split: cheek holds its water, lip keeps losing it to the winter air ===== */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ho = wf('payoff', 'hold');
  const wi = wf('payoff', 'Winter');
  const pull = 0.4 + 0.6 * ((f % 60) / 60);
  return (
    <AbsoluteFill>
      <LabBg tint="#2f7f93" />
      <Focus {...camAt(f, [[0, {fx: 640, fy: 860, s: 1.25}], [ho, {fx: 540, fy: 940, s: 0.98}], [d, {fx: 560, fy: 930, s: 1.02}]])} cy={980}>
        <Section f={f} oil={1} wind={lerp(f, [wi - 6, wi + 4], [0.3, 1])} pull={pull} crack={0.6} />
      </Focus>
      <Doctor o={lerp(f, [0, 10], [0, 1])} />
      <Tag y={290} color={C.water} text="CAN'T HOLD WATER" o={lerp(f, [ho - 2, ho + 6], [0, 1]) * lerp(f, [wi - 4, wi], [1, 0])} size={62} />
      <Stamp f={f} at={wi} text="WINTER STEALS IT" color="#e6f6ff" y={270} size={84} />
    </AbsoluteFill>
  );
};

/* ===== 11. LOOP — frame-0 framing again ===== */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cr = wf('loop', 'crack,');
  const ch = wf('loop', 'cheeks');
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, -1)}}>
        <Winter f={f} wind={0.8} />
        <KeyLight cx={540} cy={820} strength={0.35} color="255,236,220" />
        <Focus {...camAt(f, [[0, {fx: 540, fy: 950, s: 1.3}], [d, {fx: 540, fy: 960, s: 1.34}]])} cy={900}>
          <Hit f={f} at={cr} amp={10} zoom={0.03}>
            <Person f={f} expr="worry" to="pain" t={lerp(f, [cr - 4, cr + 4], [0, 1])} lips={{crack: 1, dry: 1, peel: 1}} rings={{lip: lerp(f, [cr - 4, cr + 4], [0, 1]), cheek: lerp(f, [ch - 4, ch + 4], [0, 1])}} gaze={[0, 0.25]} />
          </Hit>
        </Focus>
      </div>
      <Doctor o={1} />
      <Stamp f={f} at={cr - 2} text="LIPS CRACK." color={C.coral} y={300} size={100} until={ch - 2} />
      <Stamp f={f} at={ch - 2} text="CHEEKS DON'T." color={C.mint} y={300} size={96} />
      <Footer o={lerp(f, [ch, ch + 10], [0, 0.9])} />
    </AbsoluteFill>
  );
};

const TAIL = 0.9;
export const LipsVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + TAIL}} xfade={5} map={{hook: Hook, wind: Wind, cheek: Cheek, lips: Lips, reveal: Reveal, crack: Crack, lick: Lick, saliva: Saliva, enzyme: Enzyme, payoff: Payoff, loop: Loop}} />
    <Captions words={timing.words} top={1590} active="#ffffff" inactive="#e2e8f5" maxWords={3}
      emph={['lips', 'crack.', 'cheeks', 'oil,', 'glands,', 'thinner', 'water', 'crack', 'lick', 'mistake.', 'drier', 'enzymes', 'irritate', 'steals', 'crack,']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 72, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.95), 0 0 4px #000', textTransform: 'uppercase', WebkitTextStroke: '3px #06121f'}} />
    <Grain opacity={0.03} />
    <Vignette strength={0.16} />
  </AbsoluteFill>
);
export const lipsFrames = Math.ceil((timing.duration + TAIL) * FPS);
