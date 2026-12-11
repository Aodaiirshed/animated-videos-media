import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/WonderTears_scenes.json';

const timing = T as unknown as Timing;
const C = {bg: '#06121f', ink: '#0b2a3a', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', tear: '#9ef0ff', pink: '#ffc2cf', skin: '#123a4c'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';
type P = [number, number];

/* ---------- helpers reused from BrainFreeze / Voice (Bg, Hud, Stamp, Focus) ---------- */
const Bg: React.FC<{tint?: string; f: number}> = ({tint = C.cyan, f}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, #0f3346 0%, ${C.ink} 36%, ${C.bg} 78%)`}}>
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
      <div style={{fontSize: size, fontWeight: 800, textShadow: `0 0 24px ${color}`}}>{value}</div>
    </div>
  );
};

const Stamp: React.FC<{text: string; at: number; color: string; x: number; y: number; rot?: number; size?: number; out?: number}> = ({text, at, color, x, y, rot = -6, size = 56, out = 1e9}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: sora, fontWeight: 800, fontSize: size, color, border: `6px solid ${color}`, padding: '4px 18px', borderRadius: 12, rotate: `${rot}deg`, background: 'rgba(6,18,31,0.75)', opacity: lerp(f, [at, at + 4], [0, 1]) * lerp(f, [out, out + 5], [1, 0]), scale: String(lerp(f, [at, at + 7], [1.6, 1])), boxShadow: `0 0 30px ${color}55`, whiteSpace: 'nowrap'}}>{text}</div>
  );
};

const Focus: React.FC<{fx: number; fy: number; s: number; cx?: number; cy?: number; children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 800, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 1000, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
);

/* ---------- geometry: front view face, 1000x1000, subject's right eye on screen-left ---------- */
const sample = (pts: P[]) => pts;
const qb = (a: P, b: P, c: P, n = 14): P[] => new Array(n + 1).fill(0).map((_, i) => {
  const t = i / n; const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]] as P;
});
const cb = (a: P, b: P, c: P, d: P, n = 24): P[] => new Array(n + 1).fill(0).map((_, i) => {
  const t = i / n; const u = 1 - t;
  return [u ** 3 * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t ** 3 * d[0], u ** 3 * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t ** 3 * d[1]] as P;
});
/** route with arc-length lookup */
const mkRoute = (pts: P[]) => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = cum[cum.length - 1];
  const at = (p: number): P => {
    const d = Math.max(0, Math.min(1, p)) * L;
    let i = 1; while (i < cum.length - 1 && cum[i] < d) i++;
    const k = (d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
  };
  const d = 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L');
  return {at, d, L};
};
const EYE: P = [360, 432];
const OUT: P = [288, 434];
const INN: P = [430, 434];
const GLAND: P = [292, 384];
const PU: P = [423, 424]; // upper punctum
const PL: P = [423, 444]; // lower punctum
const NOSTRIL: P = [468, 652];
const CAN_U = qb(PU, [432, 412], [452, 420], 8);
const CAN_L = qb(PL, [432, 456], [452, 446], 8);
const DUCT = sample([...cb([461, 458], [459, 512], [442, 560], [437, 600]), [446, 612]] as P[]);
const DRAIN_L = mkRoute([...CAN_L, [461, 446], [461, 458], ...DUCT.slice(1), [462, 628], [470, 640], NOSTRIL]);
const DRAIN_U = mkRoute([...CAN_U, [461, 424], [461, 458], ...DUCT.slice(1), [462, 628], [470, 640], NOSTRIL]);
const DUCT_R = mkRoute(DUCT);
const CANU_R = mkRoute(CAN_U);
const CANL_R = mkRoute(CAN_L);
const CHEEK = mkRoute([...cb([372, 468], [376, 540], [352, 620], [350, 700]), [346, 790]]);
const FILM = mkRoute(qb(OUT, [360, 470], INN, 20)); // along the lower lid margin (outer → inner)

type FaceP = {
  f: number; skin?: number; cut?: number; gland?: number; film?: number; blink?: number; puncta?: number;
  drain?: number; flow?: number; flood?: number; cheek?: number; drip?: number; sob?: number; sad?: number; floodGland?: number;
};

const Eye: React.FC<{f: number; blink: number; red: number; film: number; flood: number}> = ({blink, red, film, flood, f}) => {
  const up = lerp(blink, [0, 1], [386, 470], (x) => x);
  const almond = `M${OUT[0]} ${OUT[1]} Q${EYE[0]} ${up} ${INN[0]} ${INN[1]} Q${EYE[0]} 470 ${OUT[0]} ${OUT[1]} Z`;
  return (
    <g>
      <clipPath id={`eyeclip${Math.round(up)}`}><path d={almond} /></clipPath>
      <path d={almond} fill={`rgba(255,${Math.round(235 - red * 60)},${Math.round(235 - red * 60)},0.85)`} />
      <g clipPath={`url(#eyeclip${Math.round(up)})`}>
        <circle cx={EYE[0]} cy={EYE[1] - 2} r={27} fill="#2b7ea1" />
        <circle cx={EYE[0]} cy={EYE[1] - 2} r={12} fill="#04121c" />
        <circle cx={EYE[0] + 8} cy={EYE[1] - 10} r={5} fill="#fff" opacity={0.9} />
        {/* tear film sweeping outer → inner */}
        {film > 0 && <rect x={OUT[0] - 40 + film * 180} y={380} width={70} height={100} fill={C.tear} opacity={0.45 * Math.sin(Math.PI * Math.min(1, film))} style={{filter: 'blur(8px)'}} />}
      </g>
      {/* lids */}
      <path d={`M${OUT[0]} ${OUT[1]} Q${EYE[0]} ${up} ${INN[0]} ${INN[1]}`} stroke={C.cyan} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M${OUT[0]} ${OUT[1]} Q${EYE[0]} 470 ${INN[0]} ${INN[1]}`} stroke={C.cyan} strokeWidth={3} fill="none" opacity={0.7} />
      {/* pooled tears on the lower lid */}
      {flood > 0 && <path d={`M${OUT[0] + 8} ${OUT[1] + 2} Q${EYE[0]} ${470 + flood * 14} ${INN[0] - 6} ${INN[1] + 2}`} stroke={C.tear} strokeWidth={4 + flood * 9} fill="none" strokeLinecap="round" opacity={0.8} style={{filter: `drop-shadow(0 0 8px ${C.tear})`}} />}
      {/* eyebrow */}
    </g>
  );
};

const Drop: React.FC<{p: P; r: number; o?: number; color?: string}> = ({p, r, o = 1, color = C.tear}) => (
  <path d={`M${p[0]} ${p[1] - r * 1.7} Q${p[0] + r} ${p[1] - r * 0.2} ${p[0]} ${p[1] + r} Q${p[0] - r} ${p[1] - r * 0.2} ${p[0]} ${p[1] - r * 1.7} Z`} fill={color} opacity={o} style={{filter: `drop-shadow(0 0 ${r}px ${color})`}} />
);

/** one side of the anatomy (screen-left); mirrored for the other side */
const Side: React.FC<FaceP & {mirror?: boolean}> = ({f, cut = 0, gland = 0, film = 0, blink = 0, puncta = 0, drain = 0, flow = 0, flood = 0, cheek = 0, drip = 0, sad = 0, floodGland = 0, skin = 1}) => {
  const red = Math.max(flood, sad * 0.6);
  const canP = lerp(drain, [0, 0.3], [0, 1], (x) => x);
  const sacP = lerp(drain, [0.25, 0.45], [0, 1], (x) => x);
  const ductP = lerp(drain, [0.42, 1], [0, 1], (x) => x);
  const gPulse = gland * (0.75 + 0.25 * Math.sin(f / 4)) + floodGland * 0.3 * Math.abs(Math.sin(f / 2.5));
  return (
    <g>
      {/* nasal cavity (cutaway) */}
      <g opacity={cut}>
        <path d="M496 446 L496 640 L440 640 Q426 560 440 470 Q466 448 496 446 Z" fill="rgba(255,194,207,0.07)" stroke={C.pink} strokeWidth={3} strokeOpacity={0.6} />
        <ellipse cx={452} cy={530} rx={16} ry={10} fill="rgba(255,194,207,0.16)" stroke={C.pink} strokeWidth={3} strokeOpacity={0.6} />
        <ellipse cx={454} cy={588} rx={18} ry={11} fill="rgba(255,194,207,0.16)" stroke={C.pink} strokeWidth={3} strokeOpacity={0.6} />
      </g>
      {/* lacrimal gland, upper outer */}
      <g opacity={Math.max(cut * 0.55, Math.min(1, gland + floodGland))}>
        <ellipse cx={GLAND[0] + 14 * gPulse * 0} cy={GLAND[1]} rx={40 + gPulse * 8} ry={20 + gPulse * 5} transform={`rotate(-18 ${GLAND[0]} ${GLAND[1]})`} fill={C.coral} opacity={0.22 + gPulse * 0.35} style={{filter: 'blur(6px)'}} />
        {[[-16, -2], [0, 2], [16, 4], [-6, -8], [10, -6]].map(([dx, dy], i) => (
          <circle key={i} cx={GLAND[0] + dx} cy={GLAND[1] + dy} r={10} fill="rgba(255,107,107,0.35)" stroke={C.coral} strokeWidth={2.5} />
        ))}
        <path d={`M${GLAND[0] + 8} ${GLAND[1] + 14} L${GLAND[0] + 16} ${GLAND[1] + 30} M${GLAND[0] + 22} ${GLAND[1] + 10} L${GLAND[0] + 30} ${GLAND[1] + 28}`} stroke={C.coral} strokeWidth={2.5} opacity={0.8} />
      </g>
      <Eye f={f} blink={blink} red={red} film={film} flood={flood} />
      {/* new tears leaving the gland toward the eye */}
      {(gland > 0.2 || floodGland > 0) && new Array(floodGland > 0 ? 7 : 3).fill(0).map((_, i) => {
        const n = floodGland > 0 ? 7 : 3;
        const ph = ((f / (floodGland > 0 ? 9 : 16)) + i / n) % 1;
        const p: P = [GLAND[0] + 16 + ph * 40, GLAND[1] + 26 + ph * 26];
        return <Drop key={i} p={p} r={4.5} o={Math.max(gland, floodGland) * Math.sin(Math.PI * ph)} />;
      })}
      {/* drainage system */}
      <g opacity={Math.max(cut, puncta)}>
        {canP > 0 && <>
          <path d={CANU_R.d} stroke={C.mint} strokeWidth={7} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - canP} />
          <path d={CANL_R.d} stroke={C.mint} strokeWidth={7} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - canP} />
        </>}
        {sacP > 0 && <rect x={451} y={lerp(sacP, [0, 1], [430, 398], (x) => x)} width={20} height={lerp(sacP, [0, 1], [10, 62], (x) => x)} rx={10} fill="rgba(92,242,181,0.18)" stroke={C.mint} strokeWidth={4} />}
        {ductP > 0 && <>
          <path d={DUCT_R.d} stroke={C.mint} strokeWidth={20} fill="none" strokeLinecap="round" opacity={0.25} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ductP} style={{filter: 'blur(5px)'}} />
          <path d={DUCT_R.d} stroke={C.mint} strokeWidth={9} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ductP} />
        </>}
        {/* puncta */}
        {[PU, PL].map((p, i) => (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r={5 + puncta * 5 * (0.8 + 0.2 * Math.sin(f / 3))} fill="#04121c" stroke={C.mint} strokeWidth={2 + puncta * 2} />
            {puncta > 0.1 && <circle cx={p[0]} cy={p[1]} r={14 + 6 * Math.sin(f / 4 + i)} fill="none" stroke={C.mint} strokeWidth={2} opacity={puncta * 0.7} />}
          </g>
        ))}
      </g>
      {/* tears flowing through the drain */}
      {flow > 0 && new Array(8).fill(0).map((_, i) => {
        const R = i % 2 ? DRAIN_U : DRAIN_L;
        const ph = (f / (95 / (0.6 + flow)) + i / 8) % 1;
        if (ph > drain + 0.02) return null;
        return <Drop key={i} p={R.at(ph)} r={5.5} o={flow * Math.min(1, (1 - ph) * 8)} />;
      })}
      {/* spill down the cheek */}
      {cheek > 0 && new Array(5).fill(0).map((_, i) => {
        const ph = (f / 40 + i / 5) % 1;
        return <Drop key={i} p={CHEEK.at(ph)} r={11} o={cheek * Math.min(1, (1 - ph) * 5)} />;
      })}
      {cheek > 0 && <path d={CHEEK.d} stroke={C.tear} strokeWidth={9} fill="none" opacity={cheek * 0.5} strokeLinecap="round" />}
      {/* nose drip */}
      {drip > 0 && (() => {
        const ph = (f / 34) % 1;
        const hang = Math.min(1, ph / 0.7);
        const fall = Math.max(0, (ph - 0.7) / 0.3);
        return (
          <g>
            <Drop p={[NOSTRIL[0], NOSTRIL[1] + 8 + hang * 10]} r={7 + hang * 6} o={drip * (1 - fall)} />
            {fall > 0 && <Drop p={[NOSTRIL[0], NOSTRIL[1] + 30 + fall * 100]} r={11} o={drip * (1 - fall)} />}
          </g>
        );
      })()}
      {/* brow */}
      <path d={`M272 ${352 - sad * 4} Q340 ${334 - sad * 6} ${420} ${350 - sad * 22}`} stroke={C.cyan} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />
    </g>
  );
};

const HEAD = 'M500 70 C700 70 800 230 800 440 C800 600 760 720 680 810 C620 878 560 905 500 905 C440 905 380 878 320 810 C240 720 200 600 200 440 C200 230 300 70 500 70 Z';
const Face: React.FC<FaceP> = (p) => {
  const {f, skin = 1, cut = 0, sob = 0, sad = 0} = p;
  const shake = sob * Math.sin(f * 0.9) * 3;
  const mirror = (el: React.ReactNode) => <g transform="translate(1000 0) scale(-1 1)">{el}</g>;
  return (
    <svg width={1000} height={1000} viewBox="0 0 1000 1000" style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <radialGradient id="skin" cx="50%" cy="42%"><stop offset="0%" stopColor="#1b5068" /><stop offset="100%" stopColor={C.skin} /></radialGradient>
      </defs>
      <g transform={`translate(0 ${shake})`}>
        {/* neck + shoulders */}
        <path d="M400 880 L400 1000 M600 880 L600 1000 M400 1000 Q200 1010 60 1120 M600 1000 Q800 1010 940 1120" stroke={C.cyan} strokeWidth={5} fill="none" opacity={0.6} />
        {/* ears */}
        <path d="M205 400 Q160 400 168 470 Q176 540 214 548" stroke={C.cyan} strokeWidth={5} fill="rgba(56,225,255,0.06)" />
        <path d="M795 400 Q840 400 832 470 Q824 540 786 548" stroke={C.cyan} strokeWidth={5} fill="rgba(56,225,255,0.06)" />
        {/* skin (opaque) fades to transparent for the cutaway */}
        <path d={HEAD} fill="url(#skin)" opacity={0.25 + 0.75 * skin * (1 - cut * 0.85)} />
        <path d={HEAD} fill="none" stroke={C.cyan} strokeWidth={5} opacity={0.85} />
        {/* hair */}
        <path d="M210 380 C200 170 330 60 500 64 C680 60 810 170 790 380 C760 260 700 190 600 170 C520 220 380 210 300 200 C240 240 220 300 210 380 Z" fill="#0a2230" stroke={C.cyan} strokeWidth={4} opacity={0.95} />
        {/* cut window glow */}
        {cut > 0 && <ellipse cx={500} cy={500} rx={300} ry={220} fill={C.cyan} opacity={cut * 0.05} />}
        <Side {...p} />
        {mirror(<Side {...p} />)}
        {/* nose outline */}
        <path d="M478 400 Q474 520 448 612 Q436 650 470 660 M522 400 Q526 520 552 612 Q564 650 530 660 M470 660 Q500 672 530 660" stroke={C.cyan} strokeWidth={4.5} fill="none" opacity={0.8} />
        <ellipse cx={NOSTRIL[0]} cy={NOSTRIL[1]} rx={12} ry={6} fill="#04121c" opacity={0.8} />
        <ellipse cx={1000 - NOSTRIL[0]} cy={NOSTRIL[1]} rx={12} ry={6} fill="#04121c" opacity={0.8} />
        {/* mouth */}
        <path d={`M440 ${760 + sad * 6} Q500 ${742 - sad * 8} 560 ${760 + sad * 6}`} stroke={C.coral} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.85} />
      </g>
    </svg>
  );
};

/* camera presets (fx, fy, s, cx, cy) */
type Cm = [number, number, number, number, number];
const FULL: Cm = [500, 480, 1.08, 540, 770];
const GL: Cm = [300, 400, 2.8, 560, 820];
const EYEC: Cm = [358, 430, 2.5, 540, 820];
const INNC: Cm = [440, 434, 3.8, 540, 820];
const DUCTC: Cm = [452, 540, 2.2, 540, 840];
const mixCam = (f: number, keys: number[], cams: Cm[]) => {
  const g = (k: number) => lerp(f, keys, cams.map((c) => c[k]), inOut);
  return {fx: g(0), fy: g(1), s: g(2), cx: g(3), cy: g(4)};
};
const blinkAt = (f: number, ts: number[]) => Math.max(0, ...ts.map((t) => Math.max(0, 1 - Math.abs(f - t) / 4)));

/* ---------- scenes ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cry = wf('hook', 'crying');
  const cam = mixCam(f, [0, d], [[500, 500, 1.22, 540, 800], [490, 560, 1.36, 540, 800]]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}>
        <Face f={f + 20} sob={1} sad={1} flood={0.8} cheek={1} drip={1} blink={blinkAt(f, [44])} />
      </Focus>
      <Stamp text="RUNNING?" at={2} color={C.cyan} x={90} y={230} rot={-5} size={58} out={cry - 6} />
      <Stamp text="IT'S CRYING" at={cry - 2} color={C.coral} x={430} y={230} rot={4} size={62} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Gap: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fl = wf('gap', 'floods');
  const where = wf('gap', "where's");
  const cut = lerp(f, [where - 6, where + 18], [0, 1], inOut);
  const cam = mixCam(f, [0, fl, where, d], [[490, 560, 1.36, 540, 800], [480, 600, 1.6, 540, 800], [500, 500, 1.1, 540, 780], [500, 490, 1.1, 540, 780]]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={f > where ? C.mint : C.cyan} />
      <Focus {...cam}>
        <Face f={f} sob={1 - cut * 0.7} sad={1} flood={1} cheek={1} drip={1} cut={cut} skin={1} floodGland={cut} />
      </Focus>
      <Stamp text="FLOOD" at={fl - 2} color={C.tear} x={90} y={230} rot={-4} size={58} out={where - 6} />
      <Hud label="SOURCE" value="?" x={90} y={210} color={C.mint} delay={where} size={80} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Gland: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const g = wf('gland', 'gland');
  const outer = wf('gland', 'outer');
  const cam = mixCam(f, [0, g, d], [FULL, GL, [296, 396, 3.0, 560, 820]]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam}>
        <Face f={f} cut={1} gland={lerp(f, [g - 8, g + 4], [0.2, 1])} sad={0.3} flood={0.15} />
      </Focus>
      <Hud label="TEAR FACTORY" value="LACRIMAL GLAND" x={70} y={220} color={C.coral} delay={g - 4} size={60} />
      <Hud label="POSITION" value="UPPER · OUTER" x={70} y={1220} color="#cfe8ff" delay={outer - 2} size={50} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Blink: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const b = wf('blink', 'blink');
  const cam = mixCam(f, [0, d], [[300, 400, 3.0, 560, 820], EYEC]);
  const film = lerp(f, [b + 2, b + 26], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}>
        <Face f={f} cut={1} gland={0.6} blink={blinkAt(f, [b, b + 34])} film={film} flood={0.15} />
      </Focus>
      <Hud label="EVERY BLINK" value="TEAR FILM →" x={70} y={220} color={C.tear} delay={b - 2} size={60} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Puncta: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const way = wf('puncta', 'way');
  const inner = wf('puncta', 'inner');
  const two = wf('puncta', 'two');
  const each = wf('puncta', 'each');
  const cam = mixCam(f, [0, inner, d], [EYEC, INNC, [440, 434, 4.1, 540, 820]]);
  const pu = lerp(f, [two - 4, two + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam}>
        <Face f={f} cut={1} gland={0.4} film={(f % 40) / 40} puncta={pu} flood={0.15} blink={blinkAt(f, [way])} />
      </Focus>
      <Hud label="EXIT?" value="INNER CORNER" x={70} y={220} color="#cfe8ff" delay={way} size={56} out={two - 6} />
      <Hud label="2 TINY HOLES" value="PUNCTA" x={70} y={220} color={C.mint} delay={two - 2} size={64} />
      <Stamp text="UPPER LID" at={each} color={C.mint} x={640} y={470} rot={-3} size={40} />
      <Stamp text="LOWER LID" at={each + 6} color={C.mint} x={640} y={1150} rot={3} size={40} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tubes = wf('reveal', 'tubes');
  const sac = wf('reveal', 'sac');
  const duct = wf('reveal', 'duct');
  const nose = wf('reveal', 'nose');
  const drain = lerp(f, [0, tubes + 4, sac + 4, nose + 2], [0, 0.3, 0.45, 1], inOut);
  const cam = mixCam(f, [0, sac, nose + 4, d], [[440, 434, 4.1, 540, 820], [455, 450, 3.0, 540, 760], DUCTC, [470, 560, 1.9, 540, 830]]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam}>
        <Face f={f} cut={1} puncta={1} drain={drain} flow={lerp(f, [tubes, tubes + 10], [0, 1])} gland={0.3} />
      </Focus>
      <Hud label="STEP 1" value="CANALICULI" x={70} y={220} color={C.mint} delay={tubes - 2} out={sac - 4} size={58} />
      <Hud label="STEP 2" value="LACRIMAL SAC" x={70} y={220} color={C.mint} delay={sac - 2} out={duct - 4} size={58} />
      <Hud label="STEP 3" value="NASOLACRIMAL DUCT" x={70} y={220} color={C.mint} delay={duct - 2} size={54} />
      <Stamp text="EYE → NOSE" at={nose} color={C.cyan} x={300} y={1210} rot={-3} size={64} />
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

const AllDay: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const day = wf('allday', 'day');
  const blink = wf('allday', 'blink');
  const never = wf('allday', 'never');
  const cam = mixCam(f, [0, 18, d], [[470, 560, 1.9, 540, 830], FULL, [500, 490, 1.14, 540, 770]]);
  const skin = lerp(f, [never - 6, never + 10], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}>
        <Face f={f} cut={1 - skin * 0.85} drain={1} flow={1 - skin * 0.5} gland={0.3} blink={blinkAt(f, [blink, blink + 40, blink + 80])} film={((f - blink) % 40) / 40} />
      </Focus>
      <Hud label="THE DRAIN RUNS" value="ALL DAY" x={70} y={220} color={C.mint} delay={day - 4} size={64} out={never - 8} />
      <Stamp text="EVERY BLINK → NOSE" at={blink - 2} color={C.tear} x={70} y={1230} rot={-3} size={50} out={never - 6} />
      <Stamp text="UNNOTICED" at={never} color="#cfe8ff" x={360} y={230} rot={-4} size={58} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Flood: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cry = wf('flood', 'cry');
  const fl = wf('flood', 'floods');
  const keep = wf('flood', 'keep');
  const cam = mixCam(f, [0, fl, d], [[500, 490, 1.14, 540, 770], [380, 440, 2.4, 540, 820], [400, 450, 2.6, 540, 820]]);
  const flood = lerp(f, [fl - 4, keep], [0.2, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam}>
        <Face f={f} cut={lerp(f, [cry - 4, fl], [0.2, 1])} sad={lerp(f, [cry - 4, cry + 6], [0, 1])} sob={lerp(f, [cry, cry + 8], [0, 1])} floodGland={lerp(f, [fl - 6, fl + 2], [0, 1])} flood={flood} drain={1} flow={1} puncta={lerp(f, [keep - 8, keep], [0, 1])} />
      </Focus>
      <Hud label="CRYING" value="GLAND FLOODS" x={70} y={220} color={C.coral} delay={fl - 4} size={60} out={keep - 6} />
      <Stamp text="DRAINS OVERLOADED" at={keep - 2} color={C.coral} x={70} y={230} rot={-3} size={54} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const two = wf('payoff', 'two');
  const cheeks = wf('payoff', 'cheeks');
  const duct = wf('payoff', 'duct');
  const cam = mixCam(f, [0, 16, d], [[400, 450, 2.6, 540, 820], [430, 560, 1.45, 540, 760], [440, 570, 1.5, 540, 760]]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.tear} />
      <Focus {...cam}>
        <Face f={f} cut={1} sad={1} flood={1} floodGland={1} drain={1} flow={lerp(f, [duct - 6, duct + 4], [0.5, 1.4])} cheek={lerp(f, [cheeks - 6, cheeks + 2], [0, 1])} drip={lerp(f, [duct, duct + 10], [0, 1])} puncta={1} />
      </Focus>
      <Hud label="TEARS SPILL" value="TWO WAYS" x={70} y={210} color="#fff" delay={two - 4} size={60} out={cheeks - 6} />
      <Stamp text="① CHEEKS" at={cheeks - 2} color={C.tear} x={70} y={220} rot={-3} size={52} />
      <Stamp text="② INTO THE NOSE" at={duct - 2} color={C.mint} x={330} y={330} rot={3} size={52} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Answer: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const runny = wf('answer', 'runny');
  const tears = wf('answer', 'tears');
  const back = wf('answer', 'back');
  const cam = mixCam(f, [0, runny + 4, d], [[440, 570, 1.5, 540, 760], [470, 600, 2.0, 540, 1000], [470, 605, 2.1, 540, 1000]]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam}>
        <Face f={f} cut={1} sad={1} flood={0.8} drain={1} flow={1.4} drip={1} cheek={0.6} />
      </Focus>
      <Stamp text="RUNNY NOSE?" at={runny - 2} color={C.cyan} x={70} y={220} rot={-4} size={56} out={tears - 4} />
      <Hud label="IT'S" value="YOUR TEARS" x={70} y={210} color={C.tear} delay={tears - 2} size={70} />
      <Stamp text="BACK EXIT" at={back - 2} color={C.mint} x={590} y={330} rot={4} size={48} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 1300, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 40, color: '#e8fbff', opacity: lerp(f, [0, 10], [0, 1]), textShadow: '0 2px 8px #000'}}>Watery eyes all the time? Talk to a doctor.</div>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cry = wf('loop', 'crying');
  const skin = lerp(f, [0, 16], [0, 1], inOut);
  const cam = mixCam(f, [0, 16, d], [[470, 620, 2.6, 540, 720], [500, 510, 1.24, 540, 800], [500, 500, 1.22, 540, 800]]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}>
        <Face f={f} sob={skin} sad={1} flood={0.8} cheek={1} drip={1} cut={1 - skin} drain={1 - skin} flow={1 - skin} />
      </Focus>
      <Stamp text="RUNNING?" at={6} color={C.cyan} x={90} y={230} rot={-5} size={58} out={cry - 6} />
      <Stamp text="IT'S CRYING" at={cry - 2} color={C.coral} x={430} y={230} rot={4} size={62} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

export const TearsVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={timing} xfade={6} map={{hook: Hook, gap: Gap, gland: Gland, blink: Blink, puncta: Puncta, reveal: Reveal, allday: AllDay, flood: Flood, payoff: Payoff, answer: Answer, loop: Loop}} />
    <Captions words={timing.words} top={1420} active="#ffffff" inactive="#9fb3d1" maxWords={3}
      emph={['nose', 'crying', 'floods', 'gland', 'outer', 'blink', 'inner', 'holes', 'tubes', 'sac', 'duct', 'day', 'never', 'cry', 'cheeks', 'tears', 'back', 'exit']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
export const tearsFrames = Math.ceil(timing.duration * FPS);
