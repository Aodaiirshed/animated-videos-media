import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, Word} from './lib';
import T from '../public/audio/vit_scenes.json';

// hm-vitrified — MYSTERY arm (10 Dec 2026). Scotland's vitrified hillforts: stone walls melted into glass.
// New scenes for this story. Title/Tag/Stamp follow Dya.tsx; new helpers: StoneWall, Fire, Hill, ScotMap, Figure.
const timing = T as unknown as Timing;
const C = {bg: '#07060a', amber: '#e0a84a', fire: '#ff8a2a', hot: '#ffd27a', ice: '#a9d3ea', ivory: '#efe6d2', blood: '#b3261e', fog: '#8a94a0', paper: '#e6d8b8', ink: '#22160a', glass: '#1d3a30', stone: '#6e6458', night: '#0b0f18'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));

// ───────────── helpers ─────────────
const Title: React.FC<{text: string; sub?: string; y: number; f: number; inF?: number; color?: string; size?: number; band?: boolean}> = ({text, sub, y, f, inF = 0, color = C.ivory, size = 92, band = false}) => (
  <div style={{position: 'absolute', top: y, left: band ? 40 : 60, right: band ? 40 : 60, padding: band ? '18px 10px' : 0, background: band ? 'rgba(7,6,10,0.8)' : undefined, textAlign: 'center', opacity: lerp(f, [inF, inF + 8], [0, 1]), letterSpacing: lerp(f, [inF, inF + 30], [14, 4])}}>
    {sub && <div style={{fontFamily: 'Cinzel', fontSize: 34, color: C.amber, letterSpacing: 8, marginBottom: 12, textShadow: '0 3px 12px #000'}}>{sub}</div>}
    <div style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: size, color, lineHeight: 1.05, textShadow: '0 6px 30px rgba(0,0,0,0.95)'}}>{text}</div>
  </div>
);

const Tag: React.FC<{text: string; f: number; inF?: number; x?: number; y?: number; color?: string; right?: boolean}> = ({text, f, inF = 0, x = 70, y = 1150, color = C.ivory, right}) => (
  <div style={{position: 'absolute', left: right ? undefined : x, right: right ? x : undefined, top: y, fontFamily: 'Cinzel', fontSize: 36, letterSpacing: 4, color, background: 'rgba(7,6,10,0.82)', border: `2px solid ${color}66`, padding: '6px 16px', opacity: lerp(f, [inF, inF + 8], [0, 0.96]), whiteSpace: 'nowrap'}}>{text}</div>
);

const Stamp: React.FC<{text: string; f: number; at: number; x: number; y: number; size?: number; rot?: number; color?: string}> = ({text, f, at, x, y, size = 96, rot = -10, color = C.blood}) => {
  const s = lerp(f, [at - 2, at + 4], [0, 1]);
  return (
    <div style={{position: 'absolute', left: x, top: y, border: `9px solid ${color}`, color, fontFamily: 'Cinzel', fontWeight: 900, fontSize: size, padding: '0 24px', rotate: `${rot}deg`, opacity: s * 0.94, scale: String(interpolate(s, [0, 1], [2.1, 1])), background: 'rgba(8,6,6,0.55)', whiteSpace: 'nowrap'}}>{text}</div>
  );
};

/** Dry-stone wall face. melt 0..1 turns stones into dark glossy glass with drips, glow 0..1 = heat emission. */
const StoneWall: React.FC<{f: number; melt?: number; glow?: number; seed?: string; y0?: number; y1?: number; rowH?: number}> = ({f, melt = 0, glow = 0, seed = 'w', y0 = 0, y1 = H, rowH = 120}) => {
  const stones: React.ReactNode[] = [];
  let k = 0;
  for (let y = y0; y < y1; y += rowH) {
    let x = -60 - random(`${seed}o${y}`) * 120;
    while (x < W + 40) {
      const w = 150 + random(`${seed}w${k}`) * 130;
      const j = (q: string) => (random(`${seed}${q}${k}`) - 0.5) * 22;
      const p = `M${x + 8 + j('a')} ${y + 6 + j('b')} L${x + w - 8 + j('c')} ${y + 4 + j('d')} L${x + w - 4 + j('e')} ${y + rowH - 8 + j('f')} L${x + 4 + j('g')} ${y + rowH - 6 + j('h')} Z`;
      const m = random(`${seed}m${k}`) < melt ? 1 : 0;
      const shade = 0.75 + random(`${seed}s${k}`) * 0.35;
      stones.push(
        <g key={k}>
          <path d={p} fill={m ? C.glass : `rgb(${Math.round(86 * shade + 60 * glow)},${Math.round(70 * shade + 22 * glow)},${Math.round(58 * shade)})`} stroke={glow > 0 ? `rgb(${200 + 55 * glow},${70 + 60 * glow * (0.7 + 0.3 * Math.sin(f / 5 + k))},20)` : '#140f0a'} strokeWidth={glow > 0 ? 9 : 6} strokeLinejoin="round" />
          {!m && <path d={p} fill="url(#shadeG)" />}
          {m ? <path d={`M${x + 24} ${y + 26} Q${x + w / 2} ${y + 10} ${x + w - 30} ${y + 30}`} stroke="#bfe8d6" strokeWidth={5} opacity={0.55 + 0.25 * Math.sin(f / 9 + k)} fill="none" strokeLinecap="round" /> : null}
          {m && random(`${seed}d${k}`) < 0.5 ? <path d={`M${x + w * 0.4} ${y + rowH - 10} q8 ${30 + 20 * random(`${seed}q${k}`)} 0 ${50 + 40 * random(`${seed}r${k}`)}`} stroke={C.glass} strokeWidth={16} strokeLinecap="round" fill="none" /> : null}
        </g>,
      );
      x += w;
      k++;
    }
  }
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="shadeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#000" stopOpacity={0.45} /><stop offset="100%" stopColor="#ff7a20" stopOpacity={0.25 * glow} /></linearGradient></defs>
        <rect x={0} y={y0} width={W} height={y1 - y0} fill="#120d09" />
        {stones}
      </svg>
      {glow > 0 && <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 70%, rgba(255,150,50,${0.6 * glow}) 0%, rgba(255,90,20,${0.35 * glow}) 40%, rgba(0,0,0,0) 75%)`, mixBlendMode: 'screen'}} />}
    </AbsoluteFill>
  );
};

/** Flickering flame tongues along a base line. */
const Fire: React.FC<{f: number; x0?: number; x1?: number; base?: number; h?: number; n?: number; seed?: string; o?: number}> = ({f, x0 = 0, x1 = W, base = H, h = 420, n = 14, seed = 'fi', o = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', opacity: o, filter: 'blur(3px)'}}>
    <defs>
      <linearGradient id={`fg${seed}`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stopColor="#fff1b0" />
        <stop offset="35%" stopColor="#ffb040" />
        <stop offset="75%" stopColor="#e2461a" stopOpacity={0.8} />
        <stop offset="100%" stopColor="#7a1a08" stopOpacity={0} />
      </linearGradient>
    </defs>
    {new Array(n).fill(0).map((_, i) => {
      const x = x0 + ((i + 0.5) / n) * (x1 - x0) + Math.sin(f / 5 + i) * 10;
      const hh = h * (0.55 + 0.45 * random(`${seed}h${i}`)) * (0.8 + 0.2 * Math.sin(f / 3.3 + i * 1.7));
      const w = ((x1 - x0) / n) * 0.9;
      const sway = Math.sin(f / 4 + i * 2.1) * 26;
      return <path key={i} d={`M${x - w} ${base} Q${x - w * 0.9} ${base - hh * 0.5} ${x + sway} ${base - hh} Q${x + w * 0.9} ${base - hh * 0.5} ${x + w} ${base} Z`} fill={`url(#fg${seed})`} />;
    })}
  </svg>
);

const Embers: React.FC<{n?: number; seed?: string; o?: number; area?: [number, number, number, number]}> = ({n = 40, seed = 'em', o = 0.9, area}) => (
  <Particles n={n} color="#ffb050" seed={seed} size={[3, 7]} speed={1.4} dir={[0.15, -1]} opacity={o} area={area} />
);

/** Hill silhouette with a ring-wall fort on top. burn 0..1 lights the rampart. */
const Hill: React.FC<{f: number; x: number; y: number; s?: number; burn?: number; color?: string}> = ({f, x, y, s = 1, burn = 0, color = '#0a0a0e'}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {burn > 0 && <ellipse cx={0} cy={-260} rx={340} ry={180} fill={`rgba(255,120,40,${0.35 * burn})`} style={{filter: 'blur(30px)'}} />}
      <path d="M-700 400 Q-420 140 -200 -170 Q0 -260 200 -170 Q420 140 700 400 Z" fill={color} />
      {new Array(16).fill(0).map((_, i) => {
        const a = (i / 16) * Math.PI;
        const bx = -190 * Math.cos(a);
        const by = -205 - 30 * Math.sin(a);
        return <rect key={i} x={bx - 18} y={by - 22} width={36} height={26} fill={burn ? `rgb(${120 + 135 * burn},${60 + 80 * burn * (0.6 + 0.4 * Math.sin(f / 4 + i))},30)` : '#1a1612'} />;
      })}
    </g>
  </svg>
);

/** Simple human silhouette (no faces); torch optional. */
const Figure: React.FC<{x: number; y: number; s?: number; ph?: number; torch?: boolean; f: number; arms?: number}> = ({x, y, s = 1, ph = 0, torch, f, arms = 0}) => {
  const st = Math.sin(ph);
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <g transform={`translate(${x},${y}) scale(${s})`} fill="#060508">
        <circle cx={0} cy={-150} r={17} />
        <path d="M-24 -130 L24 -130 L34 -40 L-34 -40 Z" />
        <path d={`M-20 -42 L${-14 + st * 16} 0 L${-2 + st * 16} 0 L0 -42 Z`} />
        <path d={`M20 -42 L${14 - st * 16} 0 L${2 - st * 16} 0 L0 -42 Z`} />
        <path d={`M20 -126 L${44 + arms * 10} ${-190 - arms * 20} L${52 + arms * 10} ${-184 - arms * 20} L28 -116 Z`} />
        {torch && <>
          <rect x={44 + arms * 10} y={-236 - arms * 20} width={8} height={54} fill="#3a2414" />
          <ellipse cx={48 + arms * 10 + Math.sin(f / 3) * 3} cy={-250 - arms * 20} rx={14} ry={26 + 4 * Math.sin(f / 2.5)} fill="#ffb040" />
          <ellipse cx={48 + arms * 10} cy={-244 - arms * 20} rx={7} ry={12} fill="#fff1b0" />
        </>}
      </g>
    </svg>
  );
};

// Approximate Scotland outline (lon, lat) → screen. Illustrative only.
const OUT: [number, number][] = [[-5.0, 54.7], [-4.4, 54.85], [-3.6, 54.95], [-3.0, 54.98], [-2.1, 55.6], [-2.0, 55.85], [-2.6, 56.0], [-3.25, 56.05], [-2.6, 56.25], [-2.6, 56.32], [-2.9, 56.45], [-2.4, 56.7], [-2.1, 57.1], [-1.8, 57.5], [-2.3, 57.68], [-3.2, 57.7], [-4.0, 57.6], [-4.2, 57.5], [-3.9, 57.8], [-3.8, 57.88], [-3.3, 58.25], [-3.05, 58.45], [-3.05, 58.65], [-4.0, 58.58], [-5.0, 58.62], [-5.25, 58.3], [-5.4, 58.0], [-5.8, 57.85], [-5.6, 57.5], [-5.75, 57.1], [-5.6, 56.95], [-6.2, 56.7], [-5.75, 56.6], [-5.45, 56.4], [-5.6, 56.0], [-5.35, 55.75], [-5.75, 55.3], [-5.5, 55.4], [-5.1, 55.95], [-4.85, 55.8], [-4.6, 55.5], [-4.95, 55.1], [-5.15, 54.85]];
const proj = (lon: number, lat: number): [number, number] => [170 + (lon + 6.4) * 140, 330 + (58.8 - lat) * 140 * 1.83];
const inPoly = (px: number, py: number, poly: [number, number][]) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const NAMED: [string, number, number][] = [['Tap o’ Noth', -2.85, 57.37], ['Craig Phadrig', -4.27, 57.48], ['Dun Deardail', -5.07, 56.78], ['Finavon', -2.82, 56.7], ['Dunagoil', -5.07, 55.72]];
const DOTS: [number, number][] = (() => {
  const out: [number, number][] = NAMED.map(([, lo, la]) => [lo, la]);
  let i = 0;
  while (out.length < 70 && i < 2000) {
    const lo = -6.2 + random(`dl${i}`) * 4.3;
    const la = 55.0 + random(`da${i}`) * 3.6;
    if (inPoly(lo, la, OUT)) out.push([lo, la]);
    i++;
  }
  return out;
})();

// ───────────── scenes ─────────────
// 0.15 "Someone melted these stone walls into glass." — frame 0: fire-lit wall close-up, stones already glassing over, glow pulsing, embers
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const gl = wf('hook', 'glass.');
  const melt = lerp(f, [0, gl + 4], [0.35, 0.85], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.18} to={1.0} rot={[1.5, 0]} y={[30, 0]}>
        <StoneWall f={f} melt={melt} glow={0.75 + 0.2 * Math.sin(f / 3)} seed="hk" />
        <Fire f={f} base={1560} h={720} n={12} seed="hk" o={0.9} />
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 40%)'}} />
      </Cam>
      <Embers n={50} seed="h0" />
      <Tag text="SCOTLAND · IRON AGE" f={f} inF={-8} x={70} y={290} color={C.amber} />
      <Stamp text="STONE → GLASS" f={f} at={gl} x={130} y={520} size={88} rot={-7} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

// 3.01 "Across Scotland, around seventy ancient hillforts look like this." — parchment map; Scotland outline draws, dots pop to ~70, named forts tagged
const Spread: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const draw = lerp(f, [0, 18], [0, 1], inOut);
  const sev = wf('spread', 'seventy');
  const nDots = Math.round(lerp(f, [sev - 8, sev + 30], [0, DOTS.length]));
  const pts = OUT.map(([lo, la]) => proj(lo, la));
  const path = 'M' + pts.map((p) => p.join(' ')).join(' L') + ' Z';
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.12} x={[0, 20]} y={[0, -30]}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #e8d9b4 0%, #b99d6a 60%, #4a3820 100%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d={path} fill="rgba(120,95,55,0.25)" stroke="#3a2a14" strokeWidth={5} strokeDasharray="5000" strokeDashoffset={5000 * (1 - draw)} strokeLinejoin="round" />
          {DOTS.slice(0, nDots).map(([lo, la], i) => {
            const [x, y] = proj(lo, la);
            const age = f - (sev - 8 + (i / DOTS.length) * 38);
            return <g key={i}>
              <circle cx={x} cy={y} r={11} fill={C.fire} opacity={0.95} />
              <circle cx={x} cy={y} r={11 + Math.max(0, 20 - age) * 1.2} fill="none" stroke={C.fire} strokeWidth={3} opacity={Math.max(0, Math.min(1, (20 - age) / 20))} />
            </g>;
          })}
          {NAMED.map(([n, lo, la], i) => {
            const [x, y] = proj(lo, la);
            const o = lerp(f, [sev + 10 + i * 5, sev + 18 + i * 5], [0, 1]);
            const right = n === 'Tap o\u2019 Noth' || n === 'Finavon' ? true : n === 'Craig Phadrig' ? false : x < 500;
            return <text key={n} x={right ? x + 22 : x - 22} y={y + 12} textAnchor={right ? 'start' : 'end'} fontFamily="Garamond" fontStyle="italic" fontWeight={700} fontSize={36} fill="#2a1a08" opacity={o}>{n}</text>;
          })}
        </svg>
      </Cam>
      <div style={{position: 'absolute', right: 60, top: 280, padding: '10px 22px', background: 'rgba(7,6,10,0.85)', border: `2px solid ${C.amber}88`, opacity: lerp(f, [sev - 6, sev + 2], [0, 1])}}>
        <div style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: 70, color: C.amber}}>~{nDots}</div>
        <div style={{fontFamily: 'Cinzel', fontSize: 30, color: C.ivory, letterSpacing: 4}}>VITRIFIED FORTS</div>
      </div>
      <div style={{position: 'absolute', right: 60, top: 1330, fontFamily: 'Garamond', fontStyle: 'italic', fontSize: 30, color: '#2a1a08'}}>map illustrative</div>
      <Vignette strength={0.4} />
    </AbsoluteFill>
  );
};

// 6.79 "Melting rock takes over a thousand degrees Celsius," — macro of one stone heating; thermometer counter climbs to 1,000+ °C as the stone goes red then glassy
const Heat: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const th = wf('heat', 'thousand');
  const t = lerp(f, [0, th + 10], [0, 1], inOut);
  const temp = Math.round(lerp(f, [0, th + 10], [20, 1100], inOut) / 10) * 10;
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.05} to={1.15}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, #2a140a 0%, #0a0604 70%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <radialGradient id="hs" cx="50%" cy="55%" r="60%">
              <stop offset="0%" stopColor={`rgb(${110 + 145 * t},${100 + 110 * t * t},${88 - 40 * t})`} />
              <stop offset="100%" stopColor={`rgb(${70 + 120 * t},${60 + 20 * t},${50})`} />
            </radialGradient>
          </defs>
          <path d="M260 760 Q400 640 640 690 Q860 740 860 980 Q880 1230 640 1290 Q380 1330 260 1160 Q170 960 260 760 Z" fill="url(#hs)" stroke="#140f0a" strokeWidth={8} />
          <path d="M300 900 L480 760 L700 800 M480 760 L520 1000 L300 1100 M520 1000 L780 1060 L700 1250 M520 1000 L460 1270" stroke={`rgba(${40 + 200 * t},${20 + 60 * t},10,0.8)`} strokeWidth={6} fill="none" />
          {t > 0.6 && <path d="M330 830 Q520 740 760 820" stroke="#fff3c8" strokeWidth={8} opacity={(t - 0.6) * 2} fill="none" strokeLinecap="round" />}
          {t > 0.75 && <path d="M560 1290 q10 50 0 110" stroke="#ff9a40" strokeWidth={22} strokeLinecap="round" opacity={(t - 0.75) * 4} fill="none" />}
        </svg>
        <Fire f={f} base={1420} h={380} n={10} seed="ht" x0={150} x1={930} o={0.9} />
      </Cam>
      <Embers n={30} seed="ht" />
      {/* thermometer */}
      <div style={{position: 'absolute', left: 70, top: 290, padding: '10px 22px', background: 'rgba(7,6,10,0.85)', border: `2px solid ${C.fire}88`}}>
        <div style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: 84, color: temp >= 1000 ? C.hot : C.ivory}}>{temp.toLocaleString('en-US')}°C{temp >= 1000 ? '+' : ''}</div>
      </div>
      <div style={{position: 'absolute', right: 80, top: 300, width: 34, height: 360, borderRadius: 17, background: '#1a1410', border: '3px solid #8a7a60', overflow: 'hidden'}}>
        <div style={{position: 'absolute', bottom: 0, width: '100%', height: `${8 + 92 * t}%`, background: 'linear-gradient(0deg,#ff4a1a,#ffd27a)'}} />
      </div>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 9.61 "held for hours." — night fire on the rampart; an hour dial spins through the night, sky shifts
const HeatB: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hrs = lerp(f, [0, d], [0, 10]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.1} to={1.0}>
        <AbsoluteFill style={{background: `linear-gradient(180deg, #05060c 0%, ${f % 2 ? '#1a1018' : '#1a1018'} 55%, #2a1208 100%)`}} />
        <StoneWall f={f} melt={0.5} glow={0.9} seed="hb" y0={1000} y1={1500} rowH={100} />
        <Fire f={f} base={1060} h={560} n={11} seed="hb" o={0.95} />
      </Cam>
      <Embers n={45} seed="hb" />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <circle cx={540} cy={560} r={170} fill="rgba(7,6,10,0.8)" stroke={C.amber} strokeWidth={6} />
        {new Array(12).fill(0).map((_, i) => <line key={i} x1={540 + 140 * Math.sin((i / 12) * 2 * Math.PI)} y1={560 - 140 * Math.cos((i / 12) * 2 * Math.PI)} x2={540 + 158 * Math.sin((i / 12) * 2 * Math.PI)} y2={560 - 158 * Math.cos((i / 12) * 2 * Math.PI)} stroke={C.ivory} strokeWidth={5} />)}
        <line x1={540} y1={560} x2={540 + 125 * Math.sin(hrs * 2 * Math.PI)} y2={560 - 125 * Math.cos(hrs * 2 * Math.PI)} stroke={C.hot} strokeWidth={8} strokeLinecap="round" />
        <line x1={540} y1={560} x2={540 + 80 * Math.sin((hrs / 12) * 2 * Math.PI)} y2={560 - 80 * Math.cos((hrs / 12) * 2 * Math.PI)} stroke={C.ivory} strokeWidth={12} strokeLinecap="round" />
      </svg>
      <Title text="FOR HOURS" y={780} f={f} inF={2} size={80} color={C.amber} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 11.02 "Scholars first described them in seventeen seventy-seven." — antiquarian book page: engraved hillfort sketch, 1777 date stamp
const DateS: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const yr = wf('date', 'seventeen');
  const ink = lerp(f, [0, yr], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.1} rot={[-2, -0.5]} x={[0, -20]}>
        <AbsoluteFill style={{background: '#120c07'}} />
        <div style={{position: 'absolute', left: 110, top: 360, width: 860, height: 1000, background: `linear-gradient(135deg, ${C.paper}, #c9b48a)`, boxShadow: '0 40px 80px #000', padding: 50}}>
          <div style={{fontFamily: 'Garamond', fontSize: 34, color: '#4a3820', letterSpacing: 3, textAlign: 'center'}}>THE NATURAL HISTORY OF THE</div>
          <div style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: 52, color: C.ink, textAlign: 'center', marginTop: 6}}>Mineral Kingdom</div>
          <div style={{fontFamily: 'Garamond', fontStyle: 'italic', fontSize: 32, color: '#4a3820', textAlign: 'center', marginTop: 6}}>John Williams</div>
          <svg width={760} height={520} style={{marginTop: 30}}>
            {/* engraved hill + vitrified rampart, drawn as hatching */}
            <path d="M0 470 Q200 300 330 170 Q380 140 430 170 Q560 300 760 470" stroke={C.ink} strokeWidth={4} fill="none" strokeDasharray="1600" strokeDashoffset={1600 * (1 - ink)} />
            {new Array(30).fill(0).map((_, i) => <line key={i} x1={60 + i * 22} y1={470} x2={80 + i * 22} y2={420 - Math.abs(15 - i) * -3} stroke={C.ink} strokeWidth={2} opacity={0.5 * ink} />)}
            {new Array(9).fill(0).map((_, i) => <rect key={`r${i}`} x={290 + i * 20} y={150 - (i % 2) * 6} width={16} height={14} fill={C.ink} opacity={ink} />)}
            <text x={380} y={110} textAnchor="middle" fontFamily="Garamond" fontStyle="italic" fontSize={30} fill={C.ink} opacity={ink}>a vitrified rampart</text>
          </svg>
          <div style={{fontFamily: 'Garamond', fontStyle: 'italic', fontSize: 26, color: '#6a5634', textAlign: 'center'}}>sketch illustrative</div>
        </div>
      </Cam>
      <Stamp text="1777" f={f} at={yr + 3} x={590} y={1160} size={110} rot={-9} color={C.blood} />
      <Tag text="FIRST DESCRIBED" f={f} inF={0} x={70} y={270} color={C.amber} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** 1937 test wall: brick faces with timber beam ends showing; fire 0..1; fall 0..1 collapses the faces. */
const TestWall: React.FC<{f: number; fire: number; fall: number; core: number; sepia?: boolean}> = ({f, fire, fall, core}) => {
  const rows = 9, cols = 7, bw = 110, bh = 62, x0 = 155, y0 = 620;
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <rect x={0} y={y0 + rows * bh} width={W} height={400} fill="#2a2018" />
      {new Array(rows).fill(0).map((_, r) => new Array(cols).fill(0).map((__, c) => {
        const k = r * cols + c;
        const off = r % 2 ? bw / 2 : 0;
        const x = x0 + c * bw + off - (r % 2 ? bw / 2 : 0) * 0;
        const dropT = Math.max(0, fall * 1.6 - random(`tf${k}`) * 0.6);
        const ground = y0 + rows * bh - bh - random(`tp${k}`) * 70 * Math.min(1, dropT);
        const fallY = Math.min(dropT * dropT * (rows - r) * bh * 1.2, Math.max(0, ground - (y0 + r * bh)));
        const fallX = (random(`tx${k}`) - 0.5) * 160 * dropT;
        const rot = (random(`tr${k}`) - 0.5) * 70 * dropT;
        const beam = r % 3 === 1 && c % 2 === 0;
        return (
          <g key={k} transform={`translate(${fallX},${fallY}) rotate(${rot} ${x + bw / 2} ${y0 + r * bh + bh / 2})`}>
            <rect x={x + 3} y={y0 + r * bh + 3} width={bw - 6} height={bh - 6} fill={beam ? (fire > 0.3 ? `rgb(${120 + 120 * fire},${50 + 40 * fire},20)` : '#5a3a1c') : '#8a6a52'} stroke="#2a1c12" strokeWidth={4} />
            {beam && <circle cx={x + bw / 2} cy={y0 + r * bh + bh / 2} r={18} fill="none" stroke="#3a2410" strokeWidth={4} />}
          </g>
        );
      }))}
      {/* glowing glassy core showing through gaps */}
      <ellipse cx={x0 + (cols * bw) / 2} cy={y0 + (rows * bh) / 2 + 60} rx={300} ry={170} fill={`rgba(255,${110 + 40 * core},40,${0.4 * core * Math.max(fall, 0.25)})`} style={{filter: 'blur(50px)'}} />
    </svg>
  );
};

// 14.04 "In nineteen thirty-seven, archaeologists built a timber-laced test wall and set it alight." — sepia site: the model wall builds row by row; timber ends marked; torch → fire on "alight"
const Test: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const al = wf('test', 'alight.');
  const tl = wf('test', 'timber-laced');
  const fire = lerp(f, [al - 4, al + 10], [0, 1]);
  const build = lerp(f, [0, tl + 6], [0.15, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.08} to={1.0} y={[20, 0]}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg,#3a3226 0%,#5a4c38 55%,#2a2018 100%)', filter: 'sepia(0.6)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 620 + 9 * 62 * (1 - build), background: 'linear-gradient(180deg,#3a3226,#4a3e2e)'}} />
        <div style={{clipPath: `inset(${(1 - build) * 100}% 0 0 0)`, position: 'absolute', inset: 0}}>
          <TestWall f={f} fire={fire} fall={0} core={0} />
        </div>
        <Fire f={f} base={1210} h={500 * fire} n={12} seed="ts" x0={120} x1={960} o={fire} />
        <Figure x={1000} y={1200} s={1.1} f={f} torch arms={0.4} ph={0} />
      </Cam>
      {fire > 0 && <Embers n={30} seed="ts" o={0.8 * fire} />}
      <Tag text="1937 · EXPERIMENT" f={f} inF={0} x={70} y={290} color={C.amber} />
      <Tag text="TIMBER-LACED WALL" f={f} inF={tl} x={70} y={370} color={C.ivory} />
      <div style={{position: 'absolute', left: 70, top: 1320, fontFamily: 'Garamond', fontStyle: 'italic', fontSize: 34, color: C.ivory, opacity: 0.8}}>Childe &amp; Thorneycroft · reconstruction illustrative</div>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 18.99 "The stone did melt." — macro cutaway into the burning core: rubble fuses into glowing glass
const TestB: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const me = wf('test_b', 'melt.');
  const m = lerp(f, [0, me + 6], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.12}>
        <AbsoluteFill style={{background: '#1a0a04'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {new Array(60).fill(0).map((_, i) => {
            const x = 120 + random(`gx${i}`) * 840, y = 500 + random(`gy${i}`) * 900, r = 30 + random(`gr${i}`) * 40;
            const rr = r * (1 + 0.5 * m);
            return <ellipse key={i} cx={x} cy={y + 30 * m} rx={rr} ry={rr * (1 - 0.35 * m)} fill={`rgb(${120 + 135 * m},${70 + 120 * m * m},${40})`} stroke="#2a1208" strokeWidth={6 * (1 - m)} opacity={0.95} />;
          })}
        </svg>
        <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 60%, rgba(255,220,140,${0.45 * m}) 0%, rgba(255,120,30,${0.25 * m}) 45%, rgba(0,0,0,0) 75%)`, mixBlendMode: 'screen'}} />
      </Cam>
      <Embers n={40} seed="tb" />
      <Stamp text="IT MELTED" f={f} at={me} x={150} y={330} size={96} rot={-6} color={C.hot} />
      <Tag text="CORE · 950–1,200°C" f={f} inF={4} x={70} y={1300} color={C.amber} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 20.45 "Then the wall collapsed." — signature: the faces of the burning test wall fall apart, shake, dust
const TestC: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const co = wf('test_c', 'collapsed.');
  const fall = lerp(f, [co - 10, co + 18], [0, 1], (x) => x);
  const shake = f > co - 4 && f < co + 14 ? Math.sin(f * 2.3) * 14 * (1 - (f - co + 4) / 18) : 0;
  return (
    <AbsoluteFill style={{translate: `${shake}px ${shake * 0.6}px`}}>
      <Cam d={d} from={1.0} to={1.06}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg,#2a1e16 0%,#4a3426 55%,#1a120c 100%)'}} />
        <TestWall f={f} fire={1} fall={fall} core={1} />
        <Fire f={f} base={1210} h={420 * (1 - 0.5 * fall)} n={12} seed="tc" x0={120} x1={960} o={0.9} />
        <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 70%, rgba(150,130,110,${0.5 * fall}) 0%, rgba(0,0,0,0) 60%)`, filter: 'blur(20px)'}} />
      </Cam>
      <Embers n={50} seed="tc" />
      <Stamp text="COLLAPSED" f={f} at={co + 2} x={180} y={330} size={100} rot={-8} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 21.82 "So who lit these fires, and why?" — night wide: a hilltop fort burning above fog; WHO? then WHY? lands on the words
const Why: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const wh = wf('why', 'who');
  const wy = wf('why', 'why?');
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.12} to={1.0} y={[-30, 0]}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg,#05060c 0%,#141828 50%,#2a1a14 100%)'}} />
        {new Array(40).fill(0).map((_, i) => <div key={i} style={{position: 'absolute', left: random(`ws${i}`) * W, top: random(`wy${i}`) * 600, width: 3, height: 3, borderRadius: '50%', background: '#dfe8f4', opacity: 0.3 + 0.5 * Math.abs(Math.sin(f / 15 + i))}} />)}
        <Hill f={f} x={540} y={1250} s={1.1} burn={0.8 + 0.2 * Math.sin(f / 3)} />
        <Fire f={f} base={1035} h={200} n={9} seed="wh" x0={350} x1={730} o={0.95} />
        <div style={{position: 'absolute', left: -200, top: 1250, width: W + 400, height: 300, background: 'radial-gradient(ellipse, rgba(190,200,215,0.5), rgba(0,0,0,0) 70%)', filter: 'blur(12px)', translate: `${Math.sin(f / 30) * 60}px 0`}} />
      </Cam>
      <Embers n={25} seed="wh" area={[300, 600, 480, 500]} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', gap: 60}}>
        <span style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 120, color: C.ivory, opacity: lerp(f, [wh - 2, wh + 4], [0, 1]), textShadow: '0 6px 30px #000'}}>WHO?</span>
        <span style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 120, color: C.amber, opacity: lerp(f, [wy - 2, wy + 4], [0, 1]), textShadow: '0 6px 30px #000'}}>WHY?</span>
      </div>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 24.43 "Maybe attackers burned captured forts as a warning." — torch-bearers climb toward the fort; ramparts catch fire on "burned"
const T1: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bu = wf('t1', 'burned');
  const burn = lerp(f, [bu - 2, bu + 12], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.1} x={[0, -30]}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg,#06070e 0%,#1a1626 55%,#24140e 100%)'}} />
        <Hill f={f} x={620} y={1050} s={0.9} burn={burn} />
        {burn > 0 && <Fire f={f} base={865} h={170 * burn} n={8} seed="t1" x0={470} x1={790} o={burn} />}

        {new Array(6).fill(0).map((_, i) => {
          const p = lerp(f, [0, d], [0, 1]);
          const x = 80 + i * 70 + p * 140;
          const y = 1560 - i * 28 - p * 120;
          return <Figure key={i} x={x} y={y} s={0.9 - i * 0.06} f={f + i * 7} ph={f / 4 + i} torch arms={0.2} />;
        })}
      </Cam>
      <Embers n={25} seed="t1" area={[400, 500, 500, 500]} o={burn} />
      <Tag text="THEORY 1" f={f} inF={0} x={70} y={290} color={C.amber} />
      <Title text="ATTACK" y={360} f={f} inF={2} size={100} color={C.ivory} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 27.59 "Maybe it was a ritual, ending a fort's life with fire." — ring of silhouettes around the rampart fire, slow orbit
const T2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fi = wf('t2', 'fire.');
  const flare = lerp(f, [fi - 4, fi + 6], [0.7, 1.15]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.08} to={1.0} rot={[1, -1]}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 62%, #4a2210 0%, #140a08 45%, #05040a 80%)'}} />
        <StoneWall f={f} melt={0.3} glow={0.6} seed="t2" y0={1060} y1={1330} rowH={90} />
        <Fire f={f} base={1080} h={480 * flare} n={10} seed="t2" x0={300} x1={780} o={1} />
        {new Array(9).fill(0).map((_, i) => {
          const a = (i / 9) * 2 * Math.PI + f / 80;
          const x = 540 + Math.cos(a) * 420;
          const depth = Math.sin(a);
          const y = 1250 + depth * 90;
          return depth < 0.15 ? <Figure key={i} x={x} y={y} s={0.8 + depth * 0.15} f={f} arms={1} /> : null;
        })}
        {new Array(9).fill(0).map((_, i) => {
          const a = (i / 9) * 2 * Math.PI + f / 80;
          const depth = Math.sin(a);
          return depth >= 0.15 ? <Figure key={`b${i}`} x={540 + Math.cos(a) * 420} y={1250 + depth * 90} s={0.8 + depth * 0.15} f={f} arms={1} /> : null;
        })}
      </Cam>
      <Embers n={40} seed="t2" />
      <Tag text="THEORY 2" f={f} inF={0} x={70} y={290} color={C.amber} />
      <Title text="RITUAL" y={360} f={f} inF={2} size={100} color={C.ivory} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

// 30.67 "Or maybe it was engineering." — blueprint cross-section of a wall: big blocks + rubble core, dimension lines draw
const T3: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const dr = lerp(f, [0, d - 6], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.1}>
        <AbsoluteFill style={{background: '#0e2236'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {new Array(20).fill(0).map((_, i) => <line key={i} x1={i * 60} y1={0} x2={i * 60} y2={H} stroke="#2a4a6a" strokeWidth={1} />)}
          {new Array(34).fill(0).map((_, i) => <line key={`h${i}`} x1={0} y1={i * 60} x2={W} y2={i * 60} stroke="#2a4a6a" strokeWidth={1} />)}
          {[0, 1, 2, 3, 4].map((r) => [0, 1].map((side) => (
            <rect key={`${r}${side}`} x={side ? 720 : 200} y={620 + r * 130} width={160} height={120} fill="none" stroke="#d8ecff" strokeWidth={5} strokeDasharray="600" strokeDashoffset={600 * (1 - Math.min(1, dr * 1.6 - r * 0.1))} />
          )))}
          {new Array(40).fill(0).map((_, i) => <circle key={i} cx={390 + random(`bx${i}`) * 300} cy={640 + random(`by${i}`) * 600} r={8 + random(`br${i}`) * 14} fill="none" stroke="#9cc4ea" strokeWidth={3} opacity={lerp(dr, [0.4, 0.8], [0, 1])} />)}
          <line x1={200} y1={1330} x2={880} y2={1330} stroke={C.amber} strokeWidth={4} opacity={dr} />
          <text x={540} y={1300} textAnchor="middle" fontFamily="Cinzel" fontSize={34} fill={C.amber} opacity={dr}>FACE · RUBBLE CORE · FACE</text>
        </svg>
      </Cam>
      <Tag text="THEORY 3" f={f} inF={0} x={70} y={290} color={C.amber} />
      <Title text="ENGINEERING" y={360} f={f} inF={2} size={92} color={C.ivory} />
      <Vignette strength={0.4} />
    </AbsoluteFill>
  );
};

// 32.91 "A twenty sixteen study found the heat weakens big stones," — lab furnace sample: a block heats, micro-cracks spread
const T3B: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const wk = wf('t3_b', 'weakens');
  const cr = lerp(f, [wk - 4, wk + 24], [0, 1], inOut);
  const heat = lerp(f, [0, wk], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.06} to={1.0}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #3a1a0a 0%, #0c0806 70%)'}} />
        {/* furnace mouth */}
        <div style={{position: 'absolute', left: 140, top: 560, width: 800, height: 760, borderRadius: 30, border: '26px solid #2a2a2e', background: `radial-gradient(ellipse at 50% 60%, rgba(255,${150 + 60 * heat},60,${0.6 + 0.3 * heat}), #3a1206 80%)`}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect x={330} y={760} width={420} height={360} rx={18} fill={`rgb(${150 + 90 * heat},${110 + 50 * heat},${80})`} stroke="#2a1a10" strokeWidth={8} />
          {new Array(14).fill(0).map((_, i) => {
            const x = 340 + random(`cx${i}`) * 400, y = 770 + random(`cy${i}`) * 340;
            const a = random(`ca${i}`) * Math.PI * 2, L = 140 * cr;
            return <path key={i} d={`M${x} ${y} l${Math.cos(a) * L * 0.5} ${Math.sin(a) * L * 0.5} l${Math.cos(a + 0.6) * L * 0.5} ${Math.sin(a + 0.6) * L * 0.5}`} stroke="#1a0c06" strokeWidth={5} fill="none" opacity={cr} />;
          })}
        </svg>
      </Cam>
      <Tag text="2016 STUDY · LAB TEST" f={f} inF={0} x={70} y={290} color={C.amber} />
      <Stamp text="BLOCKS CRACK" f={f} at={wk + 6} x={180} y={1170} size={78} rot={-5} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 36.08 "but fuses the rubble between them into dense glass." — rubble between two blocks melts into one glossy glass mortar
const T3C: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fu = wf('t3_c', 'fuses');
  const gl = wf('t3_c', 'glass.');
  const m = lerp(f, [fu, gl + 4], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.12}>
        <AbsoluteFill style={{background: '#0c0a08'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect x={60} y={560} width={300} height={760} rx={14} fill="#7a6a58" stroke="#1a120a" strokeWidth={8} />
          <rect x={720} y={560} width={300} height={760} rx={14} fill="#7a6a58" stroke="#1a120a" strokeWidth={8} />
          {new Array(36).fill(0).map((_, i) => {
            const x = 380 + random(`rx${i}`) * 320, y = 580 + random(`ry${i}`) * 720, r = 18 + random(`rr${i}`) * 20;
            return <circle key={i} cx={x} cy={y} r={r * (1 - 0.6 * m)} fill="#8a7a66" stroke="#1a120a" strokeWidth={4} opacity={1 - m * 0.9} />;
          })}
          <rect x={370} y={570} width={340} height={740} rx={30} fill={C.glass} opacity={m} />
          <path d="M410 620 Q540 600 660 650" stroke="#bfe8d6" strokeWidth={8} opacity={m * (0.6 + 0.3 * Math.sin(f / 6))} fill="none" strokeLinecap="round" />
          <path d="M430 1000 Q520 980 640 1020" stroke="#bfe8d6" strokeWidth={6} opacity={m * 0.5} fill="none" strokeLinecap="round" />
        </svg>
        <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(255,160,60,${0.35 * (1 - m)}) 0%, rgba(0,0,0,0) 60%)`}} />
      </Cam>
      <Tag text="RUBBLE → GLASS" f={f} inF={fu} x={70} y={290} color={C.amber} />
      <Tag text="STRONGER JOINTS?" f={f} inF={gl} x={70} y={370} color={C.ivory} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

// 39.19 "Every theory fits some forts, and none fits them all." — evidence board: three theory cards, red strings to fort pins; none links every pin
const Doubt: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const no = wf('doubt', 'none');
  const cards = ['ATTACK', 'RITUAL', 'ENGINEERING'];
  const pins: [number, number][] = [[180, 1150], [380, 1240], [560, 1130], [740, 1250], [900, 1140], [300, 1320]];
  const links = [[0, 2, 4], [1, 3], [2, 5]];
  const s = lerp(f, [0, no], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.08} rot={[-1, 0]}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg,#3a2a1c,#22180f)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {cards.map((c, i) => links[i].map((p, j) => {
            const x1 = 190 + i * 350, y1 = 840;
            const [x2, y2] = pins[p];
            const t = Math.min(1, Math.max(0, s * 3 - i * 0.5 - j * 0.2));
            return <line key={`${i}${j}`} x1={x1} y1={y1} x2={x1 + (x2 - x1) * t} y2={y1 + (y2 - y1) * t} stroke={C.blood} strokeWidth={5} />;
          }))}
          {pins.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={20} fill={C.fire} stroke="#2a1208" strokeWidth={4} /><text x={x} y={y + 62} textAnchor="middle" fontFamily="Garamond" fontSize={34} fill={C.ivory} opacity={0.85}>fort</text></g>)}
        </svg>
        {cards.map((c, i) => (
          <div key={c} style={{position: 'absolute', left: 60 + i * 350, top: 640, width: 260, height: 200, background: C.paper, boxShadow: '0 16px 30px rgba(0,0,0,0.6)', rotate: `${(i - 1) * 3}deg`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Cinzel', fontWeight: 700, fontSize: c.length > 8 ? 30 : 40, color: C.ink, opacity: lerp(f, [i * 4, i * 4 + 6], [0, 1])}}>{c}</div>
        ))}
      </Cam>
      <Title text="NONE FITS ALL" y={300} f={f} inF={no} size={84} color={C.amber} band />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

// 43.30 "So who set Scotland's hills on fire?" — dusk panorama: hilltops ignite one after another in the fog; loops back to the glass wall
const Question: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hills: [number, number, number][] = [[200, 1250, 0.55], [560, 1180, 0.7], [900, 1260, 0.5], [380, 1420, 0.85], [820, 1460, 0.8]];
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.12} y={[0, 30]}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg,#0a0c18 0%,#2a1e2a 45%,#5a2a14 70%,#140a08 100%)'}} />
        {hills.map(([x, y, s], i) => {
          const b = lerp(f, [i * 7, i * 7 + 10], [0, 1]);
          return <React.Fragment key={i}>
            <Hill f={f} x={x} y={y} s={s} burn={b} color={i > 2 ? '#060508' : '#120e14'} />
            {b > 0 && <Fire f={f + i * 9} base={y - 205 * s + 10} h={150 * s * b} n={6} seed={`q${i}`} x0={x - 170 * s} x1={x + 170 * s} o={b} />}
          </React.Fragment>;
        })}
        <div style={{position: 'absolute', left: -200, top: 1200, width: W + 400, height: 340, background: 'radial-gradient(ellipse, rgba(190,190,205,0.45), rgba(0,0,0,0) 70%)', filter: 'blur(14px)', translate: `${Math.sin(f / 25) * 60}px 0`}} />
      </Cam>
      <Embers n={40} seed="qq" area={[0, 500, W, 900]} />
      <Title text="WHO SET THEM ON FIRE?" y={290} f={f} inF={2} size={58} color={C.ivory} band />
      <Tag text="STILL DEBATED" f={f} inF={10} x={70} y={470} color={C.amber} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// ───────────── captions: spoken numbers back to digits ─────────────
const merge = (ws: Word[]): Word[] => {
  const out: Word[] = [];
  const n = (s: string) => s.toLowerCase().replace(/[^a-z-]/g, '');
  const tail = (s: string) => (s.match(/[.,:?!']+$/) || [''])[0];
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i], nx = ws[i + 1];
    if (n(w.w) === 'seventeen' && nx && n(nx.w) === 'seventy-seven') { out.push({...w, w: '1777' + tail(nx.w), t1: nx.t1}); i++; continue; }
    if (n(w.w) === 'nineteen' && nx && n(nx.w) === 'thirty-seven') { out.push({...w, w: '1937' + tail(nx.w), t1: nx.t1}); i++; continue; }
    if (n(w.w) === 'twenty' && nx && n(nx.w) === 'sixteen') { out.push({...w, w: '2016' + tail(nx.w), t1: nx.t1}); i++; continue; }
    if (n(w.w) === 'seventy') { out.push({...w, w: '70' + tail(w.w)}); continue; }
    out.push(w);
  }
  return out;
};
const capWords = merge(timing.words);

export const VitVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.6}} map={{hook: Hook, spread: Spread, heat: Heat, heat_b: HeatB, date: DateS, test: Test, test_b: TestB, test_c: TestC, why: Why, t1: T1, t2: T2, t3: T3, t3_b: T3B, t3_c: T3C, doubt: Doubt, question: Question}} xfade={6} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 68%, rgba(7,6,10,0.82) 73%, rgba(7,6,10,0.82) 85%, rgba(0,0,0,0) 92%)'}} />
    <Captions words={capWords} top={1440} active={C.ivory} inactive="#9aa2ac" maxWords={4} emph={['melted', 'glass', 'seventy', '70', 'thousand', 'hours', '1777', '1937', 'melt', 'collapsed', 'who', 'why', 'attackers', 'ritual', 'engineering', 'weakens', 'fuses', 'none', 'fire']} emphColor={C.amber}
      style={{fontFamily: 'Garamond', fontWeight: 700, fontSize: 80, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 22px rgba(0,0,0,0.95)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const vitFrames = Math.ceil((timing.duration + 0.6) * FPS);
