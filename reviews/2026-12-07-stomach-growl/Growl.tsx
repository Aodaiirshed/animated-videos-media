import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Captions, FontFaces, Grain, inOut, lerp, localF, sceneFrom, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/growl_scenes.json';

/* WonderSynapse 7 Dec 2026 — "Why your stomach growls" (migrating motor complex).
   Front-view abdominal cutaway: stomach on the person's LEFT (viewer's right), duodenum C-loop,
   coiled small intestine, colon framing it (ascending = viewer's left). Focus camera adapted from BrainFreeze.tsx. */

const timing = T as unknown as Timing;
const C = {bg: '#040a18', ink: '#0b1730', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', ice: '#bff6ff', warm: '#ffb36b', limb: '#0d2238', gut: '#ff9f8f'};
const wt = (scene: string, word: string, nth = 0) => wordTime(timing, scene, word, nth);
const sc = (id: string) => timing.scenes.find((s) => s.id === id)!;
const sora = 'Sora';

/* ---------- shared pieces ---------- */
const Bg: React.FC<{tint?: string; f: number}> = ({tint = C.cyan, f}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, #0b2a3a 0%, ${C.ink} 40%, ${C.bg} 80%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.12}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.6) % 72)} x2={W} y2={i * 72 + ((f * 0.6) % 72)} stroke={tint} strokeWidth={1} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={tint} strokeWidth={1} />)}
    </svg>
  </AbsoluteFill>
);

const Hud: React.FC<{label: string; value: string; x: number; y: number; color?: string; delay?: number; size?: number; align?: 'left' | 'right'; out?: number}> = ({label, value, x, y, color = C.cyan, delay = 0, size = 56, align = 'left', out = 1e9}) => {
  const f = useCurrentFrame();
  const o = lerp(f, [delay, delay + 8], [0, 1]) * lerp(f, [out, out + 6], [1, 0]);
  return (
    <div style={{position: 'absolute', [align === 'left' ? 'left' : 'right']: x, top: y, textAlign: align, fontFamily: sora, color, opacity: o, translate: `${(1 - o) * (align === 'left' ? -30 : 30)}px 0px`}}>
      <div style={{fontSize: 34, letterSpacing: 5, opacity: 0.85, fontWeight: 600}}>{label}</div>
      <div style={{fontSize: size, fontWeight: 800, textShadow: `0 0 24px ${color}`, lineHeight: 1.05}}>{value}</div>
    </div>
  );
};

/* Callout label with a thin line to a screen point */
const Tag: React.FC<{text: string; x: number; y: number; px: number; py: number; color: string; at: number; out?: number; size?: number}> = ({text, x, y, px, py, color, at, out = 1e9, size = 40}) => {
  const f = useCurrentFrame();
  const o = lerp(f, [at, at + 7], [0, 1]) * lerp(f, [out, out + 6], [1, 0]);
  if (o <= 0) return null;
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
        <line x1={x} y1={y + size * 0.6} x2={px} y2={py} stroke={color} strokeWidth={3} />
        <circle cx={px} cy={py} r={9} fill={color} />
      </svg>
      <div style={{position: 'absolute', left: x - 260, width: 520, top: y - size * 0.15, textAlign: 'center', fontFamily: sora, fontWeight: 800, fontSize: size, color, letterSpacing: 2, opacity: o, textShadow: '0 2px 0 #000, 0 0 16px rgba(0,0,0,0.9)'}}>
        <span style={{background: 'rgba(4,10,24,0.72)', padding: '4px 14px', borderRadius: 10, border: `2px solid ${color}`}}>{text}</span>
      </div>
    </>
  );
};

const Stamp: React.FC<{text: string; at: number; x: number; y: number; color: string; rot?: number; size?: number}> = ({text, at, x, y, color, rot = -6, size = 60}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: sora, fontWeight: 800, fontSize: size, color, border: `6px solid ${color}`, padding: '6px 20px', borderRadius: 14, rotate: `${rot}deg`, background: 'rgba(4,10,24,0.8)', boxShadow: `0 0 30px ${color}`, opacity: lerp(f, [at, at + 4], [0, 1]), scale: String(lerp(f, [at, at + 7], [1.7, 1])), whiteSpace: 'nowrap'}}>{text}</div>
  );
};

type CamT = {fx: number; fy: number; s: number; cx?: number; cy?: number};
const Focus: React.FC<CamT & {children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 820, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 2000, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
);
const toS = (c: CamT, x: number, y: number) => [(c.cx ?? 540) + (x - c.fx) * c.s, (c.cy ?? 820) + (y - c.fy) * c.s];
const mix = (a: CamT, b: CamT, t: number): CamT => ({fx: a.fx + (b.fx - a.fx) * t, fy: a.fy + (b.fy - a.fy) * t, s: a.s + (b.s - a.s) * t, cx: (a.cx ?? 540) + ((b.cx ?? 540) - (a.cx ?? 540)) * t, cy: (a.cy ?? 820) + ((b.cy ?? 820) - (a.cy ?? 820)) * t});

/* ---------- geometry: smooth paths + sampling ---------- */
type P = [number, number];
const crPoint = (p0: P, p1: P, p2: P, p3: P, t: number): P => {
  const t2 = t * t, t3 = t2 * t;
  const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
  return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])];
};
const dense = (pts: P[], per = 14): P[] => {
  const out: P[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < per; k++) out.push(crPoint(p0, p1, p2, p3, k / per));
  }
  out.push(pts[pts.length - 1]);
  return out;
};
const toD = (d: P[]) => 'M' + d.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L');
const mkTrack = (pts: P[]) => {
  const d = dense(pts);
  const cum = [0];
  for (let i = 1; i < d.length; i++) cum.push(cum[i - 1] + Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]));
  const L = cum[cum.length - 1];
  const at = (u: number): P => {
    const s = Math.max(0, Math.min(1, u)) * L;
    let i = 1;
    while (i < cum.length - 1 && cum[i] < s) i++;
    const t = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
    return [d[i - 1][0] + (d[i][0] - d[i - 1][0]) * t, d[i - 1][1] + (d[i][1] - d[i - 1][1]) * t];
  };
  return {d: toD(d), at, L};
};

/* stomach → duodenum → small-intestine coil → ileum into the cecum */
const SI_PTS: P[] = (() => {
  const p: P[] = [[540, 842], [600, 872], [642, 935], [636, 1005], [585, 1045], [515, 1042], [462, 1030],
    [418, 1052], [393, 1105], [405, 1160], [460, 1182], [535, 1172], [592, 1180], [628, 1212]];
  const rows = [1228, 1283, 1338, 1393, 1448];
  rows.forEach((y, i) => {
    const l2r = i % 2 === 1;
    const xs = l2r ? [395, 470, 545, 620] : [620, 545, 470, 395];
    xs.forEach((x) => p.push([x, y + (x === 470 || x === 545 ? (i % 2 ? 6 : -6) : 0)]));
    if (i < rows.length - 1) p.push([l2r ? 650 : 365, y + 27]);
  });
  p.push([352, 1482], [326, 1508]);
  return p;
})();
const TRACT = mkTrack(SI_PTS);
const STOM_END = 0.135, DUO_END = 0.27; // fractions of TRACT length (approx.)
const COLON = mkTrack([[318, 1520], [296, 1440], [290, 1300], [296, 1160], [330, 1098], [420, 1096], [520, 1108], [620, 1096], [705, 1092], [736, 1140], [738, 1300], [732, 1450], [704, 1545], [628, 1590], [560, 1575], [522, 1650]]);
const STOMACH = 'M528 836 C548 792 654 798 676 872 C702 944 690 1022 640 1052 C590 1082 502 1074 456 1046 L466 1012 C514 1034 578 1032 602 992 C622 952 598 886 548 868 Z';
const TORSO = 'M180 600 Q500 540 820 600 Q800 900 752 1160 Q736 1260 760 1460 Q790 1640 770 1760 L230 1760 Q210 1640 240 1460 Q264 1260 248 1160 Q200 900 180 600 Z';

const HOOKF: CamT = {fx: 500, fy: 1040, s: 0.95, cy: 930};
const ABD: CamT = {fx: 512, fy: 1240, s: 1.45, cy: 800};

type WP = {t: number; f: number; body?: number; gutGlow?: number; wave?: number; waveO?: number; band?: number; ripple?: number; rippleAt?: P; scraps?: number; colon?: number; colonGlow?: number; empty?: number; hormone?: number; food?: number; stomGlow?: number; stomCol?: string};
const World: React.FC<WP> = ({t, f, body = 1, gutGlow = 0.35, wave = -1, waveO = 1, band = 0.075, ripple = 0, rippleAt = [520, 1300], scraps = 0, colon = 0, colonGlow = 0, empty = 0, hormone = -1, food = -1, stomGlow = 0, stomCol = C.mint}) => {
  const head = Math.max(0, Math.min(1, wave));
  const bandStart = Math.max(0, head - band);
  return (
    <svg width={1000} height={2000} viewBox="0 0 1000 2000" style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id="glow"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <filter id="bigglow"><feGaussianBlur stdDeviation="14" /></filter>
        <radialGradient id="skin" cx="50%" cy="40%"><stop offset="0%" stopColor={C.cyan} stopOpacity={0.12} /><stop offset="100%" stopColor={C.cyan} stopOpacity={0.03} /></radialGradient>
      </defs>
      {/* person: head, neck, torso, arms (front view) */}
      <g opacity={body}>
        <path d="M240 640 Q150 900 160 1260 Q165 1420 190 1520" stroke={C.cyan} strokeOpacity={0.5} strokeWidth={70} fill="none" strokeLinecap="round" />
        <path d="M240 640 Q150 900 160 1260 Q165 1420 190 1520" stroke={C.limb} strokeWidth={60} fill="none" strokeLinecap="round" />
        <path d="M760 640 Q850 900 840 1260 Q835 1420 810 1520" stroke={C.cyan} strokeOpacity={0.5} strokeWidth={70} fill="none" strokeLinecap="round" />
        <path d="M760 640 Q850 900 840 1260 Q835 1420 810 1520" stroke={C.limb} strokeWidth={60} fill="none" strokeLinecap="round" />
        <path d={TORSO} fill="url(#skin)" stroke={C.cyan} strokeOpacity={0.6} strokeWidth={4} />
        <rect x={445} y={450} width={110} height={130} rx={30} fill={C.limb} stroke={C.cyan} strokeOpacity={0.5} strokeWidth={4} />
        <ellipse cx={500} cy={330} rx={125} ry={150} fill={C.limb} stroke={C.cyan} strokeOpacity={0.7} strokeWidth={5} />
        {/* face: eyes glancing down at the belly, small "uh-oh" mouth */}
        <ellipse cx={455} cy={330} rx={20} ry={13} fill="#cfe8ff" opacity={0.85} />
        <ellipse cx={545} cy={330} rx={20} ry={13} fill="#cfe8ff" opacity={0.85} />
        <circle cx={457} cy={337 + Math.sin(f / 9) * 1.5} r={8} fill={C.bg} />
        <circle cx={547} cy={337 + Math.sin(f / 9) * 1.5} r={8} fill={C.bg} />
        <path d="M430 298 Q455 286 478 296 M522 296 Q545 286 570 298" stroke="#cfe8ff" strokeOpacity={0.7} strokeWidth={5} fill="none" strokeLinecap="round" />
        <ellipse cx={500} cy={412} rx={16} ry={10 + Math.abs(Math.sin(f / 7)) * 3} fill="none" stroke="#cfe8ff" strokeOpacity={0.75} strokeWidth={5} />
        {/* ribs + diaphragm hint */}
        {[700, 760, 820].map((y, i) => <path key={i} d={`M${290 + i * 6} ${y} Q500 ${y - 70} ${710 - i * 6} ${y}`} stroke="#cfe8ff" strokeOpacity={0.12} strokeWidth={12} fill="none" strokeLinecap="round" />)}
        <path d="M300 860 Q500 760 700 860" stroke={C.cyan} strokeOpacity={0.25} strokeWidth={4} fill="none" strokeDasharray="10 10" />
        <path d="M500 580 L520 760 L536 842" stroke={C.gut} strokeOpacity={0.35} strokeWidth={16} fill="none" strokeLinecap="round" />
      </g>
      {/* colon (behind) */}
      <path d={COLON.d} stroke="#ffcf9a" strokeOpacity={0.18 + colonGlow * 0.3} strokeWidth={46} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={COLON.d} stroke="#ffcf9a" strokeOpacity={0.35 + colonGlow * 0.4} strokeWidth={3} fill="none" strokeDasharray="6 22" />
      {colon > 0 && <path d={COLON.d} stroke={C.mint} strokeWidth={30} fill="none" strokeLinecap="round" pathLength={1000} strokeDasharray={`${colon * 1000} 1000`} opacity={0.45} filter="url(#glow)" />}
      {/* small intestine + stomach */}
      <path d={TRACT.d} stroke={C.gut} strokeOpacity={0.2 + gutGlow * 0.35} strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={TRACT.d} stroke={C.gut} strokeOpacity={0.5 + gutGlow * 0.4} strokeWidth={4} fill="none" strokeLinejoin="round" />
      <path d={STOMACH} fill={stomGlow > 0 ? stomCol : C.gut} fillOpacity={0.12 + stomGlow * 0.3} stroke={stomGlow > 0 ? stomCol : C.gut} strokeOpacity={0.6 + stomGlow * 0.4} strokeWidth={5} filter={stomGlow > 0.2 ? 'url(#glow)' : undefined} />
      {/* rugae inside stomach */}
      {[0, 1, 2].map((i) => <path key={i} d={`M${560 + i * 20} ${880 + i * 40} Q${620 - i * 6} ${940 + i * 20} ${600 - i * 30} ${1000 + i * 8}`} stroke={C.gut} strokeOpacity={0.3} strokeWidth={3} fill="none" />)}
      {/* empty-gut marker */}
      {empty > 0 && <path d={TRACT.d} stroke="#8fb4d6" strokeOpacity={0.35 * empty} strokeWidth={10} fill="none" strokeDasharray="2 30" strokeLinecap="round" />}
      {/* the cleaning wave (strong contraction band) */}
      {wave > 0 && wave < 1.12 && (
        <g opacity={waveO * lerp(wave, [1.0, 1.12], [1, 0])}>
          <path d={TRACT.d} stroke={C.mint} strokeWidth={70} fill="none" strokeLinecap="round" pathLength={1000} strokeDasharray={`${(head - bandStart) * 1000} 2000`} strokeDashoffset={-bandStart * 1000} opacity={0.35} filter="url(#bigglow)" />
          <path d={TRACT.d} stroke={C.mint} strokeWidth={26} fill="none" strokeLinecap="round" pathLength={1000} strokeDasharray={`${(head - bandStart) * 1000} 2000`} strokeDashoffset={-bandStart * 1000} filter="url(#glow)" />
          <path d={TRACT.d} stroke={C.mint} strokeWidth={8} fill="none" pathLength={1000} strokeDasharray={`${Math.max(0, head - 0.002) * 1000} 2000`} opacity={0.35} />
          {(() => {const [x, y] = TRACT.at(head); return <circle cx={x} cy={y} r={30 + Math.sin(f / 3) * 5} fill="none" stroke="#fff" strokeWidth={5} opacity={0.85} />;})()}
        </g>
      )}
      {/* scraps (coral) + bacteria (mint capsules) pushed ahead of the wave */}
      {scraps > 0 && new Array(12).fill(0).map((_, i) => {
        const inColon = colon > 0;
        const u = inColon ? Math.min(colon * 0.95, 0.02 + ((i * 0.37) % 1) * colon * 0.9) : head + 0.006 + (i % 6) * 0.006;
        const [x, y] = inColon ? COLON.at(u) : TRACT.at(Math.min(1, u));
        const j = Math.sin(i * 7.1 + f / 5) * 9;
        return i % 3 === 0
          ? <rect key={i} x={x - 12 + j} y={y - 6 - j * 0.6} width={24} height={12} rx={6} fill={C.mint} opacity={scraps} transform={`rotate(${i * 40 + f * 3} ${x + j} ${y - j * 0.6})`} />
          : <polygon key={i} points={`${x + j},${y - 10} ${x + 10 + j},${y + 6} ${x - 9 + j},${y + 7}`} fill={C.coral} opacity={scraps} />;
      })}
      {/* motilin: hormone dots leaving the duodenal wall, carried to the stomach */}
      {hormone >= 0 && new Array(14).fill(0).map((_, i) => {
        const ph = Math.max(0, Math.min(1, hormone * 1.6 - (i % 7) * 0.09));
        if (ph <= 0) return null;
        const [sx, sy] = TRACT.at(0.17 + (i % 5) * 0.02);
        const tx = 610 + (i % 4) * 14, ty = 930 + (i % 3) * 30;
        const mx = 330 + (i % 3) * 20, my = 960 - (i % 4) * 20;
        const x = (1 - ph) ** 2 * sx + 2 * (1 - ph) * ph * mx + ph ** 2 * tx;
        const y = (1 - ph) ** 2 * sy + 2 * (1 - ph) * ph * my + ph ** 2 * ty;
        return <circle key={i} cx={x} cy={y} r={11} fill={C.cyan} opacity={ph < 1 ? 0.95 : 0.4} filter="url(#glow)" />;
      })}
      {/* food bolus */}
      {food >= 0 && (() => {
        const p = Math.min(1, food);
        const x = p < 0.6 ? 500 + (536 - 500) * (p / 0.6) : 536 + (600 - 536) * ((p - 0.6) / 0.4);
        const y = p < 0.6 ? 560 + (842 - 560) * (p / 0.6) : 842 + (960 - 842) * ((p - 0.6) / 0.4);
        return <g><circle cx={x} cy={y} r={30 + p * 16} fill={C.warm} opacity={0.9} filter="url(#glow)" />{p >= 1 && [0, 1, 2].map((k) => <circle key={k} cx={590 + k * 26} cy={985 + (k % 2) * 20} r={16} fill={C.warm} opacity={0.7} />)}</g>;
      })()}
      {/* rumble ripples */}
      {ripple > 0 && [0, 1, 2].map((i) => {const ph = ((f / 12 + i / 3) % 1); return <circle key={i} cx={rippleAt[0]} cy={rippleAt[1]} r={40 + ph * 260} fill="none" stroke={C.coral} strokeWidth={8} opacity={ripple * (1 - ph) * 0.75} />;})}
    </svg>
  );
};

/* rumble waveform (drawn, not a measurement: decorative sound glyph) */
const Rumble: React.FC<{x: number; y: number; w: number; f: number; o: number; color?: string}> = ({x, y, w, f, o, color = C.coral}) => {
  if (o <= 0) return null;
  const pts = new Array(60).fill(0).map((_, i) => {
    const u = i / 59;
    const a = Math.sin(u * Math.PI) * (30 + 26 * Math.sin(f / 2 + i * 0.9)) * Math.sin(i * 1.7 + f / 1.5);
    return `${x + u * w},${y + a}`;
  }).join(' ');
  return <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: o}}><polyline points={pts} fill="none" stroke={color} strokeWidth={7} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 10px ${color})`}} /></svg>;
};

const absT = (id: string, f: number) => sceneFrom(timing, id) + f / FPS;
const lf = (id: string, sec: number) => localF(timing, id, sec);

/* global wave timeline (absolute seconds) */
const W1a = wt('reveal', 'starts'), W1b = sc('clean').start + 2.7;
const wave1 = (T: number) => (T < W1a ? -1 : lerp(T, [W1a, W1b], [0, 1], inOut));
const colon1 = (T: number) => lerp(T, [W1b - 0.1, W1b + 1.6], [0, 0.32], inOut);

/* ---------- scenes ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const crew = lf('hook', wt('hook', 'crew')), clean = lf('hook', wt('hook', 'cleaning'));
  const cam = mix(HOOKF, {...HOOKF, s: 1.02, fy: 1070}, lerp(f, [0, d], [0, 1], inOut));
  const w = lerp(f, [clean - 4, crew + 14], [0, 1.1], inOut);
  const [bx, by] = toS(cam, 520, 1300);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam}><World t={absT('hook', f)} f={f} ripple={lerp(f, [crew, crew + 10], [1, 0.45])} rippleAt={[520, 1300]} gutGlow={0.55} wave={f >= clean - 4 ? w : -1} waveO={0.9} band={0.18} /></Focus>
      <Rumble x={bx - 260} y={by - 190} w={520} f={f} o={lerp(f, [crew, crew + 10], [1, 0.5])} />
      <Hud label="SOUND SOURCE" value="ABDOMEN" x={60} y={150} color={C.coral} delay={0} size={60} />
      <Hud label="WHAT IT IS" value="CLEANING CREW" x={60} y={150} color={C.mint} delay={crew} size={60} align="right" />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Where: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const st = lf('where', wt('where', 'stomach')), si = lf('where', wt('where', 'intestine')), of = lf('where', wt('where', 'often'));
  const cam = mix({...HOOKF, s: 1.02, fy: 1070}, ABD, lerp(f, [0, 30], [0, 1], inOut));
  const [sx, sy] = toS(cam, 650, 960), [ix, iy] = toS(cam, 520, 1340);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><World t={absT('where', f)} f={f} body={lerp(f, [0, 30], [1, 0.45])} gutGlow={lerp(f, [si, si + 8], [0.3, 1])} stomGlow={lerp(f, [st, st + 6], [0, 0.6]) * lerp(f, [si, si + 8], [1, 0.3])} stomCol={C.coral} ripple={f > si ? 0.9 : f > st ? 0.6 : 0} rippleAt={f > si ? [520, 1330] : [620, 950]} /></Focus>
      <Tag text="STOMACH" x={790} y={sy - 190} px={sx} py={sy} color={C.coral} at={st} out={si - 6} size={42} />
      <Tag text="SMALL INTESTINE" x={540} y={170} px={ix} py={iy - 150} color={C.coral} at={si} size={44} />
      <Stamp text="JUST AS LOUD" at={of} x={300} y={1250} color={C.coral} size={46} rot={-4} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/* tissue-level: a segment of gut wall squeezing, shoving gas + liquid */
const Mech: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sq = lf('mech', wt('mech', 'squeeze')), gas = lf('mech', wt('mech', 'gas')), liq = lf('mech', wt('mech', 'liquid')), noise = lf('mech', wt('mech', 'noise'));
  const zoom = lerp(f, [0, 10], [0.55, 1]);
  const cxw = lerp(f, [sq - 4, d], [80, 1000], inOut);
  const xs = new Array(55).fill(0).map((_, i) => i * 20 + 0);
  const yc = (x: number) => 820 + 40 * Math.sin(x / 210 + 0.6);
  const r = (x: number) => 150 - 105 * Math.exp(-(((x - cxw) / 95) ** 2)) * lerp(f, [sq - 4, sq + 4], [0, 1]);
  const top = xs.map((x) => `${x},${yc(x) - r(x)}`).join(' ');
  const bot = xs.slice().reverse().map((x) => `${x},${yc(x) + r(x)}`).join(' ');
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <AbsoluteFill style={{scale: String(zoom), opacity: lerp(f, [0, 6], [0, 1])}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><filter id="g2"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
          <polygon points={`${top} ${bot}`} fill={C.gut} fillOpacity={0.14} stroke={C.gut} strokeWidth={6} filter="url(#g2)" />
          {/* circular muscle rings: bunch up at the squeeze */}
          {xs.filter((_, i) => i % 2 === 0).map((x) => {
            const k = Math.exp(-(((x - cxw) / 95) ** 2));
            return <line key={x} x1={x} y1={yc(x) - r(x)} x2={x} y2={yc(x) + r(x)} stroke={k > 0.3 ? C.coral : C.gut} strokeOpacity={0.25 + k * 0.7} strokeWidth={4 + k * 6} />;
          })}
          {/* liquid at the bottom, gas pockets on top, pushed ahead of the squeeze */}
          {new Array(7).fill(0).map((_, i) => {
            const x = Math.min(1060, cxw + 110 + i * 60 + Math.sin(f / 4 + i) * 10);
            return <ellipse key={'l' + i} cx={x} cy={yc(x) + r(x) - 40} rx={44} ry={20} fill="#3fd1c4" opacity={lerp(f, [liq, liq + 6], [0.45, 0.9])} />;
          })}
          {new Array(6).fill(0).map((_, i) => {
            const x = Math.min(1060, cxw + 140 + i * 75 + Math.sin(f / 3 + i * 2) * 14);
            return <circle key={'g' + i} cx={x} cy={yc(x) - r(x) * 0.35 + Math.sin(f / 5 + i) * 10} r={26 + (i % 3) * 8} fill="none" stroke={C.ice} strokeWidth={5} opacity={lerp(f, [gas, gas + 6], [0.45, 1])} />;
          })}
          {/* sound */}
          {f > noise - 2 && [0, 1, 2].map((i) => {const ph = ((f / 10 + i / 3) % 1); return <circle key={i} cx={cxw + 200} cy={yc(cxw + 200)} r={150 + ph * 330} fill="none" stroke={C.coral} strokeWidth={8} opacity={(1 - ph) * 0.7} />;})}
        </svg>
      </AbsoluteFill>
      <Hud label="ZOOM" value="GUT WALL" x={60} y={150} color={C.cyan} delay={2} size={52} />
      <Tag text="MUSCLE SQUEEZE" x={540} y={430} px={Math.max(120, Math.min(960, cxw))} py={yc(cxw) - r(cxw) - 10} color={C.coral} at={sq} size={44} />
      <Tag text="GAS" x={300} y={1180} px={Math.min(1000, cxw + 220)} py={yc(cxw + 220) - 40} color={C.ice} at={gas} size={42} />
      <Tag text="LIQUID" x={760} y={1180} px={Math.min(1000, cxw + 250)} py={yc(cxw + 250) + 100} color="#3fd1c4" at={liq} size={42} />
      <Stamp text="= THE RUMBLE" at={noise} x={330} y={1260} color={C.coral} size={50} rot={-4} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Gap: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const eaten = lf('gap', wt('gap', 'eaten'));
  const cam = mix({...ABD, s: 1.25, cy: 760}, ABD, lerp(f, [0, d], [0, 1], inOut));
  const [sx, sy] = toS(cam, 600, 960);
  return (
    <AbsoluteFill>
      <Bg f={f} tint="#8fb4d6" />
      <Focus {...cam}><World t={absT('gap', f)} f={f} body={0.45} gutGlow={0.15} empty={1} ripple={0.35} rippleAt={[520, 1330]} /></Focus>
      <Tag text="EMPTY" x={830} y={sy - 230} px={sx} py={sy} color="#cfe8ff" at={0} size={44} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 160, textAlign: 'left', paddingLeft: 110, fontFamily: sora, fontWeight: 800, fontSize: 200, color: C.cyan, opacity: lerp(f, [eaten - 4, eaten + 4], [0, 1]), scale: String(lerp(f, [eaten - 4, eaten + 6], [1.6, 1])), textShadow: `0 0 40px ${C.cyan}`}}>?</div>
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/* signature: the strong wave travels stomach → whole small intestine, camera rides the wave head */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const T0 = absT('reveal', f);
  const w = wave1(T0);
  const st = lf('reveal', wt('reveal', 'starts')), sw = lf('reveal', wt('reveal', 'sweeps')), meal = lf('reveal', wt('reveal', 'meal'));
  const [hx, hy] = TRACT.at(Math.max(0, w));
  const ride: CamT = {fx: hx * 0.5 + 512 * 0.5, fy: hy * 0.5 + 1240 * 0.5, s: 1.75, cy: 780};
  const cam = mix(ABD, ride, lerp(f, [st - 6, st + 12], [0, 1], inOut));
  const [ax, ay] = toS(cam, hx, hy);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam}><World t={T0} f={f} body={0.4} gutGlow={0.3} wave={w} stomGlow={lerp(f, [st - 2, st + 6], [0, 1]) * lerp(f, [st + 20, st + 40], [1, 0.25])} /></Focus>
      <Hud label="HOURS AFTER" value="A MEAL" x={60} y={150} color="#cfe8ff" delay={meal - 4} size={56} out={st + 6} />
      <Hud label="STRONG" value="WAVE" x={60} y={150} color={C.mint} delay={st + 4} size={64} />
      {w > 0 && <Tag text={w < STOM_END ? 'STOMACH' : w < DUO_END ? 'SMALL INTESTINE' : 'WHOLE SMALL INTESTINE'} x={540} y={1240} px={ax} py={ay} color={C.mint} at={sw - 4} size={40} />}
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Clean: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const T0 = absT('clean', f);
  const w = wave1(T0);
  const cl = colon1(T0);
  const sc_ = lf('clean', wt('clean', 'scraps')), bac = lf('clean', wt('clean', 'bacteria')), lg = lf('clean', wt('clean', 'large'));
  const [hx, hy] = TRACT.at(Math.max(0, Math.min(1, w)));
  const ride: CamT = {fx: hx * 0.5 + 512 * 0.5, fy: hy * 0.5 + 1240 * 0.5, s: 1.75, cy: 780};
  const cam = mix(ride, {...ABD, s: 1.5}, lerp(f, [lg - 10, lg + 14], [0, 1], inOut));
  const [ax, ay] = toS(cam, hx, hy);
  const [cx, cy] = toS(cam, 300, 1380);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam}><World t={T0} f={f} body={0.4} gutGlow={0.3} wave={w} scraps={lerp(f, [sc_ - 6, sc_], [0, 1])} colon={cl} colonGlow={lerp(f, [lg, lg + 8], [0, 1])} /></Focus>
      <Tag text="LEFTOVERS" x={330} y={170} px={ax} py={ay} color={C.coral} at={sc_} out={bac - 2} size={42} />
      <Tag text="+ BACTERIA" x={330} y={170} px={ax} py={ay} color={C.mint} at={bac} out={lg - 4} size={42} />
      <Tag text="LARGE INTESTINE" x={540} y={170} px={cx} py={cy} color="#ffcf9a" at={lg} size={42} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const CTA_ON = {a: sc('name').start + 0.1, b: sc('name').start + 1.6};
const Name: React.FC<{d: number; cta?: boolean}> = ({d}) => {
  const f = useCurrentFrame();
  const hk = lf('name', wt('name', 'housekeeping')), mg = lf('name', wt('name', 'migrating'));
  const cam = mix({...ABD, s: 1.5}, {...ABD, s: 1.3, cy: 960}, lerp(f, [0, 24], [0, 1], inOut));
  const trail = lerp(f, [0, 20], [1, 0.4]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam}><World t={absT('name', f)} f={f} body={0.45} gutGlow={0.3 + trail * 0.6} colon={0.32} colonGlow={0.5} /></Focus>
      <svg width={W} height={H} style={{position: 'absolute'}} />
      <Hud label="SCIENTISTS THINK" value="HOUSEKEEPING" x={60} y={300} color={C.mint} delay={hk - 8} size={66} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 1170, fontFamily: sora, textAlign: 'center', opacity: lerp(f, [mg - 3, mg + 5], [0, 1]), scale: String(lerp(f, [mg - 3, mg + 8], [1.25, 1]))}}>
        <div style={{display: 'inline-block', background: 'rgba(4,10,24,0.82)', border: `4px solid ${C.cyan}`, borderRadius: 18, padding: '12px 26px', boxShadow: `0 0 30px ${C.cyan}`}}>
          <div style={{fontSize: 34, letterSpacing: 5, color: C.cyan, fontWeight: 600}}>ITS NAME</div>
          <div style={{fontSize: 56, fontWeight: 800, color: '#fff', lineHeight: 1.1}}>MIGRATING MOTOR COMPLEX</div>
        </div>
      </div>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Repeat: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const T0 = absT('repeat', f);
  const ev = lf('repeat', wt('repeat', 'every')), runs = lf('repeat', wt('repeat', 'runs')), eat = lf('repeat', wt('repeat', 'eat'));
  const w = f < runs - 3 ? -1 : lerp(f, [runs - 3, eat + 2], [0, 1.08], inOut);
  const cam = {...ABD, s: 1.3, cy: 960};
  const hand = lerp(f, [ev, d], [0, 720], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.cyan} />
      <Focus {...cam}><World t={T0} f={f} body={0.45} gutGlow={0.3} wave={w} band={0.1} stomGlow={lerp(f, [runs - 4, runs + 4], [0, 0.8]) * lerp(f, [runs + 12, runs + 30], [1, 0])} /></Focus>
      <div style={{position: 'absolute', left: 60, top: 150, display: 'flex', alignItems: 'center', gap: 26, opacity: lerp(f, [ev - 4, ev + 4], [0, 1])}}>
        <svg width={150} height={150}><circle cx={75} cy={75} r={64} fill="rgba(4,10,24,0.7)" stroke={C.cyan} strokeWidth={6} />{new Array(12).fill(0).map((_, i) => <line key={i} x1={75 + 52 * Math.sin(i * Math.PI / 6)} y1={75 - 52 * Math.cos(i * Math.PI / 6)} x2={75 + 60 * Math.sin(i * Math.PI / 6)} y2={75 - 60 * Math.cos(i * Math.PI / 6)} stroke={C.cyan} strokeWidth={4} />)}<line x1={75} y1={75} x2={75 + 46 * Math.sin(hand * Math.PI / 180)} y2={75 - 46 * Math.cos(hand * Math.PI / 180)} stroke={C.mint} strokeWidth={8} strokeLinecap="round" /></svg>
        <div style={{fontFamily: sora}}>
          <div style={{fontSize: 34, letterSpacing: 5, color: C.cyan, fontWeight: 600}}>REPEATS EVERY</div>
          <div style={{fontSize: 70, fontWeight: 800, color: '#fff', textShadow: `0 0 24px ${C.cyan}`}}>1.5–2 HOURS</div>
        </div>
      </div>
      <Stamp text="↻ AGAIN" at={runs} x={640} y={420} color={C.mint} size={52} rot={-5} />
      <Stamp text="…UNTIL YOU EAT" at={eat - 2} x={250} y={1260} color={C.warm} size={50} rot={-3} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Motilin: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hor = lf('motilin', wt('motilin', 'hormone')), mo = lf('motilin', wt('motilin', 'motilin')), sw = lf('motilin', wt('motilin', 'switch'));
  const cam = mix({...ABD, s: 1.3, cy: 960}, {fx: 520, fy: 1010, s: 2.0, cy: 760}, lerp(f, [0, 20], [0, 1], inOut));
  const h = lerp(f, [hor - 6, sw + 4], [0, 1], inOut);
  const w = f < sw ? -1 : lerp(f, [sw, d + 30], [0, 0.35]);
  const [dx, dy] = toS(cam, 400, 1110);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.cyan} />
      <Focus {...cam}><World t={absT('motilin', f)} f={f} body={0.4} gutGlow={0.35} hormone={h} wave={w} band={0.08} stomGlow={lerp(f, [sw - 6, sw + 2], [0, 1])} stomCol={C.cyan} /></Focus>
      <Hud label="GUT HORMONE" value="MOTILIN" x={60} y={150} color={C.cyan} delay={mo - 4} size={76} />
      <Tag text="RELEASED HERE" x={330} y={1250} px={dx} py={dy} color={C.cyan} at={hor} size={40} />
      <Stamp text="WAVE: ON" at={sw} x={640} y={330} color={C.mint} size={50} rot={-5} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Doctor: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 96, opacity: lerp(f, [at, at + 8], [0, 1]), fontFamily: sora, background: 'rgba(4,10,24,0.85)', border: `3px solid ${C.warm}`, borderRadius: 18, padding: '12px 22px', textAlign: 'center'}}>
      <div style={{fontSize: 36, fontWeight: 700, color: '#fff', lineHeight: 1.2}}>Gut noises with pain, vomiting or diarrhea?</div>
      <div style={{fontSize: 40, fontWeight: 800, color: C.warm}}>Talk to a doctor.</div>
    </div>
  );
};

const Stop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bite = lf('stop', wt('stop', 'bite')), out = lf('stop', wt('stop', 'clocks'));
  const cam = mix({fx: 520, fy: 1010, s: 2.0, cy: 760}, {fx: 520, fy: 1160, s: 1.35, cy: 900}, lerp(f, [0, 16], [0, 1], inOut));
  const w = 0.35 + lerp(f, [0, bite + 6], [0, 0.12]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.warm} />
      <Focus {...cam}><World t={absT('stop', f)} f={f} body={lerp(f, [0, 20], [0.4, 0.6])} gutGlow={0.3} wave={w} waveO={lerp(f, [out - 2, out + 8], [1, 0])} food={lerp(f, [bite - 8, bite + 10], [0, 1])} stomGlow={lerp(f, [bite + 6, bite + 14], [0, 0.8])} stomCol={C.warm} /></Focus>
      <Stamp text="WAVE: OFF" at={out} x={600} y={1230} color={C.warm} size={50} rot={-4} />
      <Doctor at={0} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const End: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hung = lf('end', wt('end', 'hunger')), sw = lf('end', wt('end', 'sweeping'));
  const cam = mix({fx: 520, fy: 1160, s: 1.35, cy: 900}, HOOKF, lerp(f, [0, 30], [0, 1], inOut));
  const w = f < sw - 4 ? -1 : lerp(f, [sw - 4, sw + 26], [0, 1.1], inOut);
  const [bx, by] = toS(cam, 520, 1300);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam}><World t={absT('end', f)} f={f} body={lerp(f, [0, 30], [0.6, 1])} gutGlow={0.55} ripple={lerp(f, [10, 30], [0, 1])} rippleAt={[520, 1300]} wave={w} waveO={0.9} band={0.18} /></Focus>
      <Rumble x={bx - 260} y={by - 190} w={520} f={f} o={lerp(f, [14, 30], [0, 1])} />
      <Stamp text="NOT ALWAYS HUNGER" at={hung - 3} x={150} y={1240} color={C.cyan} size={52} rot={-3} />
      <Doctor at={-20} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/* Optional YouTube-only CTA test overlay (GPT review 6 Dec): static fade, ~1.5 s right after the payoff */
const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const a = CTA_ON.a * FPS, b = CTA_ON.b * FPS;
  const o = lerp(f, [a, a + 6], [0, 1]) * lerp(f, [b - 6, b], [1, 0]);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', opacity: o, fontFamily: sora}}>
      <span style={{display: 'inline-block', fontSize: 42, fontWeight: 700, color: '#fff', background: 'rgba(4,10,24,0.82)', border: `2px solid ${C.mint}`, borderRadius: 40, padding: '10px 30px'}}>Subscribe for more body mysteries</span>
    </div>
  );
};

export const GrowlVideo: React.FC<{cta?: boolean}> = ({cta = false}) => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={timing} xfade={6} map={{hook: Hook, where: Where, mech: Mech, gap: Gap, reveal: Reveal, clean: Clean, name: Name, repeat: Repeat, motilin: Motilin, stop: Stop, end: End}} />
    <Captions words={timing.words} top={1420} active="#ffffff" inactive="#9fb3d1" maxWords={3}
      emph={['growl', 'cleaning', 'crew', 'stomach', 'intestine', 'squeeze', 'gas', 'liquid', 'noise', 'wave', 'scraps', 'bacteria', 'housekeeping', 'migrating', 'motor', 'complex', 'motilin', 'bite', 'hunger']} emphColor={C.mint}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    {cta && <Cta />}
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
export const growlFrames = Math.ceil(timing.duration * FPS);
