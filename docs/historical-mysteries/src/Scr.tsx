import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, Word} from './lib';
import T from '../public/audio/scr_scenes.json';

// hm-scroll — MYSTERY arm (2 Dec 2026). The Herculaneum scroll PHerc. 1667, read in 2026.
// New scenes for this story; Title/Tag/Stamp helpers follow Roa.tsx / Nwt.tsx.
const timing = T as unknown as Timing;
const C = {bg: '#0a0806', amber: '#e0a84a', fire: '#ff9a3c', ice: '#a9d3ea', ivory: '#efe6d2', blood: '#b3261e', fog: '#8a8478', gold: '#d8b25a', ink: '#1a120a', purple: '#8e3fa0', papyrus: '#c9a46a'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const GREEK = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ';
const gline = (seed: string, n: number) => new Array(n).fill(0).map((_, i) => GREEK[Math.floor(random(`${seed}-${i}`) * GREEK.length)]).join('');

// ───────────── helpers ─────────────
const Title: React.FC<{text: string; sub?: string; y: number; f: number; inF?: number; color?: string; size?: number; band?: boolean}> = ({text, sub, y, f, inF = 0, color = C.ivory, size = 92, band = false}) => (
  <div style={{position: 'absolute', top: y, left: band ? 40 : 60, right: band ? 40 : 60, padding: band ? '18px 10px' : 0, background: band ? 'rgba(10,7,4,0.82)' : undefined, textAlign: 'center', opacity: lerp(f, [inF, inF + 8], [0, 1]), letterSpacing: lerp(f, [inF, inF + 30], [14, 4])}}>
    {sub && <div style={{fontFamily: 'Cinzel', fontSize: 34, color: C.amber, letterSpacing: 8, marginBottom: 12, textShadow: '0 3px 12px #000'}}>{sub}</div>}
    <div style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: size, color, lineHeight: 1.05, textShadow: '0 6px 30px rgba(0,0,0,0.95)'}}>{text}</div>
  </div>
);

const Tag: React.FC<{text: string; f: number; inF?: number; x?: number; y?: number; color?: string; right?: boolean}> = ({text, f, inF = 0, x = 70, y = 1150, color = C.ivory, right}) => (
  <div style={{position: 'absolute', left: right ? undefined : x, right: right ? x : undefined, top: y, fontFamily: 'Cinzel', fontSize: 36, letterSpacing: 4, color, background: 'rgba(10,7,4,0.8)', border: `2px solid ${color}66`, padding: '6px 16px', opacity: lerp(f, [inF, inF + 8], [0, 0.96]), whiteSpace: 'nowrap'}}>{text}</div>
);

const Stamp: React.FC<{text: string; f: number; at: number; x: number; y: number; size?: number; rot?: number; color?: string}> = ({text, f, at, x, y, size = 96, rot = -10, color = C.blood}) => {
  const s = lerp(f, [at - 2, at + 4], [0, 1]);
  return (
    <div style={{position: 'absolute', left: x, top: y, border: `9px solid ${color}`, color, fontFamily: 'Cinzel', fontWeight: 900, fontSize: size, padding: '0 24px', rotate: `${rot}deg`, opacity: s * 0.94, scale: String(interpolate(s, [0, 1], [2.1, 1])), background: 'rgba(15,8,4,0.5)', whiteSpace: 'nowrap'}}>{text}</div>
  );
};

/** Museum/vault darkness with a warm key light. */
const Vault: React.FC<{f: number; tone?: string; cx?: number; cy?: number; glow?: number}> = ({f, tone: k = '#7a4a1c', cx = 50, cy = 45, glow = 1}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at ${cx}% ${cy}%, ${k} 0%, #2a1a0c ${28 + 4 * Math.sin(f / 20)}%, #0b0806 ${70 * glow}%)`}} />
);

/** Charred scroll lump: a crushed carbon cylinder. xray 0..1 reveals the rolled spiral inside. */
const Lump: React.FC<{x: number; y: number; s?: number; rot?: number; f: number; xray?: number; seed?: string; rim?: number; crumble?: number}> = ({x, y, s = 1, rot = -8, f, xray = 0, seed = 'l', rim = 1, crumble = 0}) => {
  const bump = (i: number, a: number) => (random(`${seed}-${i}`) - 0.5) * a;
  let top = 'M-330 -95';
  for (let i = 0; i <= 12; i++) top += ` L${-330 + i * 55} ${-110 + bump(i, 34)}`;
  let bot = '';
  for (let i = 12; i >= 0; i--) bot += ` L${-330 + i * 55} ${110 + bump(i + 40, 34)}`;
  const body = `${top} Q360 0 ${330} ${110}${bot} Q-370 0 -330 -95 Z`;
  // spiral cross-section on the right end
  let sp = '';
  for (let t = 0; t < 26 * Math.PI; t += 0.25) {
    const r = 6 + t * 1.05;
    sp += `${sp ? 'L' : 'M'}${330 + Math.cos(t) * r * 0.42} ${Math.sin(t) * r}`;
  }
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <linearGradient id={`lg${seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5b3a1e" />
          <stop offset="22%" stopColor="#1c120a" />
          <stop offset="80%" stopColor="#080504" />
          <stop offset="100%" stopColor="#2c1a0d" />
        </linearGradient>
        <filter id={`lr${seed}`} x="-20%" y="-40%" width="140%" height="180%">
          <feDropShadow dx="0" dy="-6" stdDeviation={8 + rim * 10} floodColor={C.fire} floodOpacity={0.45 * rim} />
        </filter>
      </defs>
      <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} filter={`url(#lr${seed})`}>
        <path d={body} fill={`url(#lg${seed})`} opacity={1 - crumble} />
        {/* cracks */}
        {new Array(9).fill(0).map((_, i) => (
          <path key={i} d={`M${-300 + i * 70} ${-100 + bump(i + 80, 40)} l${bump(i + 90, 50)} ${60 + bump(i + 99, 50)} l${bump(i + 70, 40)} ${70}`} stroke="#000" strokeWidth={4} fill="none" opacity={0.7 * (1 - crumble)} />
        ))}
        {/* glowing ember edges */}
        <path d={top} stroke={C.fire} strokeWidth={3} fill="none" opacity={(0.35 + 0.15 * Math.sin(f / 5)) * rim * (1 - crumble)} />
        <ellipse cx={330} cy={0} rx={50} ry={110} fill="#120b06" stroke="#3a2412" strokeWidth={4} opacity={1 - crumble} />
        {/* x-ray: translucent body + spiral layers */}
        {xray > 0 && (
          <g opacity={xray}>
            <path d={body} fill="#a9d3ea" opacity={0.16} />
            {new Array(14).fill(0).map((_, i) => (
              <path key={i} d={`M-320 ${-96 + i * 14} Q0 ${-90 + i * 14 + Math.sin(i + f / 30) * 6} 320 ${-96 + i * 14}`} stroke={C.ice} strokeWidth={2} fill="none" opacity={0.55} />
            ))}
            <path d={sp} stroke={C.amber} strokeWidth={3} fill="none" opacity={0.95} />
          </g>
        )}
      </g>
    </svg>
  );
};

/** A vertical X-ray scan line sweeping across x0→x1. */
const ScanLine: React.FC<{x: number; o?: number}> = ({x, o = 1}) => (
  <div style={{position: 'absolute', left: x - 60, top: 0, width: 120, height: H, opacity: o, background: 'linear-gradient(90deg, rgba(169,211,234,0) 0%, rgba(169,211,234,0.35) 45%, rgba(240,250,255,0.95) 50%, rgba(169,211,234,0.35) 55%, rgba(169,211,234,0) 100%)'}} />
);

/** Papyrus sheet with Greek columns; ink reveal up to revealX (sheet coords). */
const Papyrus: React.FC<{x: number; y: number; w: number; h: number; cols: number; reveal: number; seed?: string; dark?: number; glow?: number; colW?: number}> = ({x, y, w, h, cols, reveal, seed = 'p', dark = 0.6, glow = 1, colW}) => {
  const cw = colW ?? w / cols;
  const lines = Math.floor((h - 60) / 30);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', background: `linear-gradient(180deg, #3b2a17, #2a1d10 50%, #3b2a17)`, boxShadow: '0 30px 60px rgba(0,0,0,0.8)'}}>
      {/* fibres */}
      <svg width={w} height={h} style={{position: 'absolute'}}>
        {new Array(Math.floor(h / 9)).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 9} x2={w} y2={i * 9 + (random(`${seed}f${i}`) - 0.5) * 6} stroke="#000" strokeWidth={1} opacity={0.25} />)}
        {new Array(Math.floor(w / 40)).fill(0).map((_, i) => <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40 + 6} y2={h} stroke="#5a4020" strokeWidth={1} opacity={0.25} />)}
      </svg>
      <AbsoluteFill style={{background: `rgba(0,0,0,${dark})`}} />
      {new Array(cols).fill(0).map((_, c) => (
        <div key={c} style={{position: 'absolute', left: c * cw + cw * 0.1, top: 30, width: cw * 0.8, fontFamily: 'Garamond', fontSize: 22, lineHeight: '30px', letterSpacing: 2, wordBreak: 'break-all', color: C.amber, textShadow: glow ? `0 0 ${8 * glow}px ${C.fire}` : undefined, clipPath: `inset(0 ${Math.max(0, Math.min(100, ((c * cw + cw) - reveal) / cw * 100))}% 0 0)`}}>
          {new Array(lines).fill(0).map((_, l) => <div key={l}>{gline(`${seed}${c}-${l}`, Math.max(6, Math.floor(cw * 0.8 / 15)))}</div>)}
        </div>
      ))}
    </div>
  );
};

/** Ash/ember particles helpers */
const Ash: React.FC<{n?: number; seed?: string; o?: number}> = ({n = 70, seed = 'ash', o = 0.6}) => <Particles n={n} color="#9a9080" seed={seed} size={[2, 6]} speed={0.7} dir={[0.3, 1]} opacity={o} />;
const Embers: React.FC<{n?: number; seed?: string}> = ({n = 40, seed = 'emb'}) => <Particles n={n} color={C.fire} seed={seed} size={[2, 5]} speed={1} dir={[0.1, -1]} opacity={0.75} />;

// ───────────── scenes ─────────────
// 0.0 "This scroll was declared unreadable." — frame 0: lit charred scroll under a moving X-ray sweep
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const un = wf('hook', 'unreadable.');
  const sx = lerp(f, [0, 60], [140, 980], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.12} to={1.02} rot={[-1.5, 0]}>
        <Vault f={f} tone="#c8843a" cy={50} glow={1.9} />
        <Lump x={540} y={900} s={1.25} f={f} xray={lerp(f, [0, 20, 45, 70], [0.2, 0.6, 0.35, 0.0])} seed="h" rim={1.2} />
      </Cam>
      <ScanLine x={sx} o={lerp(f, [50, 64], [1, 0])} />
      <Ash n={50} seed="h0" o={0.5} />
      <Tag text="PHerc. 1667 · NAPLES" f={f} inF={0} x={70} y={330} color={C.amber} />
      <Stamp text="UNREADABLE" f={f} at={un} x={150} y={1100} size={100} rot={-8} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(255,190,110,0.16) 0%, rgba(0,0,0,0) 60%)'}} />
      <Vignette strength={0.4} />
    </AbsoluteFill>
  );
};

// 2.5 "This year, AI read all of it." — the scroll turns transparent; letters light up along the spiral
const Hook2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const read = wf('hook2', 'read');
  const x = lerp(f, [0, d], [0.2, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.18} origin="70% 48%">
        <Vault f={f} tone="#3a5a6a" cy={48} />
        <Lump x={540} y={900} s={1.25} f={f} xray={x} seed="h" rim={0.4} />
        {/* letters flying out of the spiral */}
        {new Array(22).fill(0).map((_, i) => {
          const t0 = read + i * 1.2;
          const p = lerp(f, [t0, t0 + 24], [0, 1]);
          const a = random(`fl${i}`) * Math.PI * 2;
          return (
            <div key={i} style={{position: 'absolute', left: 540 + (random(`fx${i}`) - 0.5) * 760 + Math.cos(a) * 60 * p - 20, top: 860 - 520 * p, fontFamily: 'Garamond', fontWeight: 700, fontSize: 64, color: C.amber, opacity: p > 0 ? 1 - p * 0.4 : 0, textShadow: `0 0 18px ${C.fire}`}}>{GREEK[i % GREEK.length]}</div>
          );
        })}
      </Cam>
      <Tag text="2026" f={f} inF={0} x={70} y={330} color={C.ice} />
      <Title text="READ IN FULL" y={1110} f={f} inF={read + 2} size={78} color={C.amber} band />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** Vesuvius over the bay, with an eruption column. */
const Volcano: React.FC<{f: number; erupt: number; surge?: number}> = ({f, erupt, surge = 0}) => {
  const colH = interpolate(erupt, [0, 1], [0, 1000], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id="vsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1a0d08" /><stop offset="60%" stopColor="#6a2a10" /><stop offset="100%" stopColor="#c0581c" /></linearGradient>
        <radialGradient id="vglow" cx="50%" cy="100%" r="60%"><stop offset="0%" stopColor="#ffb050" stopOpacity={0.9} /><stop offset="100%" stopColor="#ff6020" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#vsky)" />
      {/* ash column: stacked billows */}
      {new Array(14).fill(0).map((_, i) => {
        const yy = 960 - (i / 14) * colH;
        const r = 90 + i * 22 + Math.sin(f / 12 + i) * 10;
        return <circle key={i} cx={560 + Math.sin(i * 1.7 + f / 25) * 40 + i * 6} cy={yy} r={colH > 10 ? r * Math.min(1, colH / 400) : 0} fill={i % 2 ? '#3a2e28' : '#4a3a32'} opacity={0.92} />;
      })}
      <ellipse cx={560} cy={980} rx={180} ry={140} fill="url(#vglow)" opacity={erupt} />
      {/* mountain */}
      <path d="M-50 1500 L380 1000 Q470 960 520 990 L600 990 Q650 960 720 1010 L1130 1500 Z" fill="#1a100b" />
      <path d="M520 990 L600 990" stroke="#ffb050" strokeWidth={8} opacity={erupt} />
      {/* lava streaks */}
      <path d="M560 995 Q540 1120 500 1260" stroke="#ff7a2a" strokeWidth={6} fill="none" opacity={erupt * 0.8} />
      <path d="M580 995 Q620 1140 680 1240" stroke="#ff7a2a" strokeWidth={5} fill="none" opacity={erupt * 0.7} />
      {/* bay + town */}
      <rect y={1500} width={W} height={420} fill="#0d0a0a" />
      <path d={`M0 1560 Q540 ${1545 + Math.sin(f / 15) * 4} 1080 1560`} stroke="#c0581c" strokeWidth={3} fill="none" opacity={0.5} />
      {new Array(16).fill(0).map((_, i) => <rect key={i} x={60 + i * 62} y={1470 - random(`hs${i}`) * 60} width={50} height={80} fill="#0b0705" />)}
      {/* pyroclastic surge rolling down */}
      {surge > 0 && <path d={`M${-100} 1600 Q${200} ${1500 - surge * 500} ${300 + surge * 700} ${1000 + surge * 450} L1180 1920 L-100 1920 Z`} fill="#5a4a40" opacity={0.95} />}
    </svg>
  );
};

// 4.9 "In the year 79, Vesuvius buried Herculaneum,"
const Burial: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ves = wf('burial', 'Vesuvius');
  const bur = wf('burial', 'buried');
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.05} to={1.15} y={[40, -40]}>
        <Volcano f={f} erupt={lerp(f, [ves - 18, ves + 6], [0.25, 1])} surge={lerp(f, [bur, bur + 50], [0, 1])} />
      </Cam>
      <Ash n={90} seed="b1" o={0.7} />
      <AbsoluteFill style={{background: '#fff2cc', opacity: lerp(f, [ves - 1, ves + 2, ves + 9], [0, 0.35, 0])}} />
      <Tag text="AD 79" f={f} inF={0} x={70} y={330} color={C.amber} />
      <Title text="HERCULANEUM" y={1150} f={f} inF={bur + 6} size={84} band />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

// 7.9 "and baked a Roman library into charcoal." — a villa library shelf blackens as heat sweeps across
const Burial2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ch = wf('burial2', 'charcoal.');
  const heat = lerp(f, [0, ch + 6], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.15} to={1.0} x={[-40, 40]}>
        <AbsoluteFill style={{background: `linear-gradient(180deg, #2a1a0c, #4a2a12 50%, #1a0f07)`}} />
        {/* columns */}
        {[90, 990].map((cx) => <div key={cx} style={{position: 'absolute', left: cx - 60, top: 200, width: 120, height: 1500, background: 'linear-gradient(90deg,#3a2614,#7a5530 40%,#2a1a0c)'}} />)}
        {/* shelves with scrolls */}
        {[0, 1, 2, 3].map((r) => (
          <div key={r} style={{position: 'absolute', left: 170, width: 740, top: 420 + r * 230, height: 200, borderBottom: '18px solid #3a2410'}}>
            {new Array(9).fill(0).map((_, i) => {
              const local = lerp(heat, [i / 12 + r * 0.04, i / 12 + r * 0.04 + 0.35], [0, 1], inOut);
              const col = interpolate(local, [0, 0.5, 1], [0, 1, 2]);
              const bg = col < 1 ? `rgb(${Math.round(201 - col * 40)},${Math.round(164 - col * 90)},${Math.round(106 - col * 80)})` : `rgb(${Math.round(161 - (col - 1) * 150)},${Math.round(74 - (col - 1) * 66)},${Math.round(26 - (col - 1) * 20)})`;
              return <div key={i} style={{position: 'absolute', left: 10 + i * 80, bottom: 0, width: 66, height: 66, borderRadius: '50%', background: bg, boxShadow: local > 0.2 && local < 0.9 ? `0 0 30px ${C.fire}` : 'inset -8px -8px 14px rgba(0,0,0,0.5)', border: '3px solid rgba(0,0,0,0.5)'}} />;
            })}
          </div>
        ))}
      </Cam>
      <AbsoluteFill style={{background: `linear-gradient(90deg, rgba(255,120,40,${0.45 * (1 - Math.abs(heat - 0.5) * 2)}) 0%, rgba(0,0,0,0) 70%)`}} />
      <Embers n={60} seed="b2" />
      <Ash n={50} seed="b2a" o={0.5} />
      <Tag text="VILLA LIBRARY" f={f} inF={2} x={70} y={330} color={C.amber} />
      <Title text="CARBONISED" y={1150} f={f} inF={ch} size={84} color={C.fire} band />
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

// 10.5 "In the 1750s, diggers found hundreds of scrolls." — lantern tunnel, diggers' silhouettes
const Dig: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fd = wf('dig', 'found');
  const hund = wf('dig', 'hundreds');
  const swing = Math.sin(f / 5);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.12} x={[30, -30]}>
        <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 55%, #9a6a2a 0%, #3a2410 35%, #0b0806 70%)`}} />
        {/* tunnel arch */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M0 0 L1080 0 L1080 1920 L0 1920 Z M180 1500 L180 700 Q540 380 900 700 L900 1500 Z" fill="#120c07" fillRule="evenodd" />
          {new Array(18).fill(0).map((_, i) => <circle key={i} cx={160 + random(`r${i}`) * 760} cy={420 + random(`rr${i}`) * 300} r={6 + random(`rs${i}`) * 14} fill="#2a1d10" />)}
          {/* digger 1 with pick */}
          <g transform="translate(330,1500)" fill="#080503">
            <circle cx={0} cy={-330} r={34} />
            <path d="M-50 -300 L50 -300 L60 -120 L40 0 L10 0 L0 -110 L-10 0 L-40 0 L-60 -120 Z" />
            <g transform={`rotate(${-40 + swing * 35} 30 -270)`}><path d="M30 -270 L150 -380" stroke="#080503" strokeWidth={12} /><path d="M110 -420 Q160 -400 190 -340" stroke="#080503" strokeWidth={12} fill="none" /></g>
          </g>
          {/* digger 2 holding up a scroll */}
          <g transform="translate(760,1500)" fill="#080503">
            <circle cx={0} cy={-330} r={34} />
            <path d="M-50 -300 L50 -300 L60 -120 L40 0 L10 0 L0 -110 L-10 0 L-40 0 L-60 -120 Z" />
            <path d="M-40 -290 L-110 -400" stroke="#080503" strokeWidth={22} />
          </g>
        </svg>
        {/* lantern */}
        <div style={{position: 'absolute', left: 520, top: 780, width: 40, height: 60, background: '#ffcf7a', borderRadius: 8, boxShadow: `0 0 ${80 + 10 * Math.sin(f / 3)}px 40px rgba(255,170,80,0.55)`}} />
        {/* scrolls in a pile at the floor appearing on "found"/"hundreds" */}
        {new Array(26).fill(0).map((_, i) => {
          const at = (i < 6 ? fd : hund) + (i % 6) * 2;
          const o = lerp(f, [at, at + 6], [0, 1]);
          return <div key={i} style={{position: 'absolute', left: 260 + (i % 9) * 64 + (Math.floor(i / 9) % 2) * 30, top: 1430 - Math.floor(i / 9) * 46, width: 70, height: 46, borderRadius: 23, background: 'linear-gradient(180deg,#3a2614,#0b0705)', border: '2px solid #5a3a1a', opacity: o, translate: `0 ${(1 - o) * -30}px`}} />;
        })}
      </Cam>
      <Particles n={40} color="#d9b27a" seed="dust" size={[2, 4]} speed={0.4} opacity={0.5} />
      <Tag text="1750s" f={f} inF={0} x={70} y={330} color={C.amber} />
      <Title text="HUNDREDS OF SCROLLS" y={1150} f={f} inF={hund + 4} size={70} band />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

// 14.2 "Trying to open them often destroyed them." — a blade lifts a layer; the scroll flakes apart
const Dig2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const op = wf('dig2', 'open');
  const de = wf('dig2', 'destroyed');
  const cr = lerp(f, [de - 4, de + 20], [0, 1]);
  const bx = lerp(f, [0, op + 10, de], [900, 700, 560], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.2} to={1.05}>
        <Vault f={f} tone="#8a5a22" cy={50} />
        <Lump x={540} y={900} s={1.1} f={f} seed="d" crumble={cr} rot={-4} />
        {/* blade */}
        <div style={{position: 'absolute', left: bx, top: 740, width: 380, height: 26, background: 'linear-gradient(90deg,#d8d4cc,#8a8478)', clipPath: 'polygon(0 50%, 12% 0, 100% 0, 100% 100%, 12% 100%)', rotate: '-14deg', boxShadow: '0 0 16px rgba(255,255,255,0.4)'}} />
        {/* flakes */}
        {new Array(70).fill(0).map((_, i) => {
          const r = (k: string) => random(`fk${i}${k}`);
          const p = cr;
          const x0 = 200 + r('x') * 680, y0 = 790 + r('y') * 220;
          return <div key={i} style={{position: 'absolute', left: x0 + (r('dx') - 0.5) * 300 * p, top: y0 + p * p * (300 + r('dy') * 500), width: 10 + r('w') * 26, height: 6 + r('h') * 14, background: r('c') > 0.5 ? '#1a100a' : '#3a2614', rotate: `${p * 360 * r('rt')}deg`, opacity: p > 0 ? 1 - p * 0.3 : 0}} />;
        })}
      </Cam>
      <Embers n={20} seed="d2" />
      <Stamp text="DESTROYED" f={f} at={de + 2} x={170} y={480} size={104} rot={-9} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

// 16.7 "In the 1980s, someone tried to unroll this one." — 1980s conservation lab, lamp, half-opened scroll
const Zero: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const un = wf('zero', 'unroll');
  const peel = lerp(f, [un - 6, un + 26], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.08} to={1.0} y={[-30, 20]}>
        <AbsoluteFill style={{background: `radial-gradient(ellipse at 45% 38%, #c99a52 0%, #5a3a1a 26%, #120c07 62%)`}} />
        {/* desk */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 1080, bottom: 0, background: 'linear-gradient(180deg,#3a2614,#120c07)'}} />
        {/* lamp */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M880 1080 L880 640 L700 470" stroke="#1a120a" strokeWidth={18} fill="none" />
          <path d="M620 420 L780 420 L740 520 L660 520 Z" fill="#2a2018" transform="rotate(-25 700 470)" />
          <path d="M640 520 L380 1080 L900 1080 Z" fill="#ffe2a0" opacity={0.12 + 0.02 * Math.sin(f / 4)} />
        </svg>
        <Lump x={470} y={1010} s={0.7} f={f} seed="z" rot={0} rim={0.3} />
        {/* peeled fragments lifting, flattening into black flakes on the desk */}
        {new Array(7).fill(0).map((_, i) => {
          const p = lerp(peel, [i * 0.09, i * 0.09 + 0.4], [0, 1]);
          return <div key={i} style={{position: 'absolute', left: 640 + i * 52, top: 1040 - Math.sin(p * Math.PI) * 120, width: 64, height: 120, background: '#140c07', border: '2px solid #4a2e16', rotate: `${(1 - p) * -70 + (random(`zf${i}`) - 0.5) * 16}deg`, opacity: p > 0 ? 1 : 0, transformOrigin: 'bottom left'}} />;
        })}
      </Cam>
      <Tag text="1980s" f={f} inF={0} x={70} y={330} color={C.amber} />
      <Tag text="PHerc. 1667" f={f} inF={un} x={70} y={1150} color={C.ivory} right />
      <Particles n={30} color="#e8d3a6" seed="lab" size={[2, 4]} speed={0.3} opacity={0.4} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

// 19.8 "Its verdict: unreadable." — conservation report card, stamp
const Zero2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const un = wf('zero2', 'unreadable.');
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.15} to={1.05} rot={[2, -1]}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #6a4a26 0%, #1a120a 60%)'}} />
        <div style={{position: 'absolute', left: 150, top: 420, width: 780, height: 700, background: '#d9c9a6', boxShadow: '0 30px 70px rgba(0,0,0,0.8)', rotate: '-3deg', padding: 40, fontFamily: 'Garamond', color: '#2a1d0f'}}>
          <div style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 46, letterSpacing: 3}}>CONSERVATION REPORT</div>
          <div style={{height: 4, background: '#2a1d0f', margin: '16px 0 26px'}} />
          {[['OBJECT', 'PHerc. 1667'], ['METHOD', 'opened by hand'], ['LAYERS', 'fused · overlapping'], ['TEXT', '']].map(([k, v], i) => (
            <div key={k} style={{display: 'flex', fontSize: 44, marginBottom: 22, opacity: lerp(f, [i * 3, i * 3 + 6], [0, 1])}}>
              <div style={{width: 230, fontWeight: 700}}>{k}</div><div>{v}</div>
            </div>
          ))}
        </div>
      </Cam>
      <Stamp text="UNREADABLE" f={f} at={un} x={170} y={850} size={108} rot={-11} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

// 21.5 "Then, in 2023, a student's AI found a single hidden word." — a grey scan slice; ink glows letter by letter
const Purple: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hid = wf('purple', 'hidden');
  const word = wf('purple', 'word.');
  const letters = 'ΠΟΡΦΥΡΑΣ'.split('');
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: '#0d0b09'}} />
      <Cam d={d} from={1.0} to={1.12} origin="50% 52%">
        <Papyrus x={60} y={560} w={960} h={760} cols={3} reveal={0} seed="pp" dark={0.15} glow={0} />
      </Cam>
        {/* AI sweep box */}
        <div style={{position: 'absolute', left: lerp(f, [0, hid], [80, 200], inOut), top: lerp(f, [0, hid], [620, 860], inOut), width: 700, height: 220, border: `4px solid ${C.amber}`, boxShadow: `0 0 30px ${C.amber}88`}} />
        <div style={{position: 'absolute', left: 200, top: 885, width: 700, display: 'flex', justifyContent: 'center', gap: 6}}>
          {letters.map((l, i) => {
            const o = lerp(f, [hid + i * 3, hid + i * 3 + 6], [0, 1]);
            return <span key={i} style={{fontFamily: 'Garamond', fontWeight: 700, fontSize: 120, color: '#f2d08a', opacity: o, textShadow: `0 0 ${20 * o}px ${C.fire}`, scale: String(interpolate(o, [0, 1], [1.6, 1]))}}>{l}</span>;
          })}
        </div>
      <Tag text="2023 · ANOTHER SCROLL" f={f} inF={0} x={70} y={330} color={C.amber} />
      <Tag text="STUDENT'S AI · INK DETECTION" f={f} inF={word - 4} x={70} y={1150} color={C.ice} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

// 25.4 "Purple." — purple dye blooms through the frame
const Purple2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const b = lerp(f, [0, 14], [0, 1]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: '#0d0b09'}} />
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 46%, rgba(142,63,160,${0.95 * b}) 0%, rgba(80,20,90,${0.8 * b}) ${20 + 40 * b}%, rgba(13,11,9,1) ${40 + 50 * b}%)`}} />
      <div style={{position: 'absolute', left: 200, top: 885, width: 700, display: 'flex', justifyContent: 'center', gap: 6}}>{'ΠΟΡΦΥΡΑΣ'.split('').map((l, i) => <span key={i} style={{fontFamily: 'Garamond', fontWeight: 700, fontSize: 120, color: '#f2d08a', textShadow: `0 0 20px ${C.fire}`}}>{l}</span>)}</div>
      <Title text="PURPLE" y={1080} f={f} inF={0} size={110} color="#e7c6f0" />
      <Particles n={40} color="#c58ad6" seed="pu" size={[3, 7]} speed={0.6} opacity={0.6} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 26.1 "So scientists X-rayed the whole scroll, unrolled it virtually," — beam scan, rotating scroll, spiral unspools to a flat sheet
const Scan: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const xr = wf('scan', 'X-rayed');
  const ur = wf('scan', 'unrolled');
  const unroll = lerp(f, [ur - 4, ur + 30], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.06} to={1.0}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #24343e 0%, #0d1418 55%, #070605 100%)'}} />
        {/* synchrotron beam from left */}
        <div style={{position: 'absolute', left: 0, top: 690, width: 1080, height: 22, background: `linear-gradient(90deg, rgba(240,250,255,0.95), rgba(169,211,234,0.5))`, opacity: lerp(f, [xr - 6, xr], [0, 1]) * (1 - unroll), boxShadow: '0 0 40px #a9d3ea'}} />
        <div style={{opacity: 1 - unroll}}>
          <Lump x={540} y={700} s={0.9} f={f} xray={lerp(f, [xr, xr + 12], [0, 1])} seed="s" rot={Math.sin(f / 8) * 4} rim={0.3} />
        </div>
        {/* unspooling: a sheet growing out of the spiral */}
        <div style={{position: 'absolute', left: 540 - 480 * unroll, top: 560, width: Math.max(1, 960 * unroll), height: 520, overflow: 'hidden', opacity: unroll > 0 ? 1 : 0}}>
          <Papyrus x={0} y={0} w={960} h={520} cols={4} reveal={0} seed="sv" dark={0.35} glow={0} />
        </div>
        {/* circular gantry */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <circle cx={540} cy={700} r={470} stroke={C.ice} strokeWidth={3} fill="none" opacity={0.35} strokeDasharray="14 18" transform={`rotate(${f * 1.5} 540 700)`} />
        </svg>
      </Cam>
      <Tag text="SYNCHROTRON X-RAY" f={f} inF={xr - 2} x={70} y={330} color={C.ice} />
      <Title text="UNROLLED · VIRTUALLY" y={1150} f={f} inF={ur + 6} size={64} color={C.ice} band />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

// 29.3 "and trained AI to find the faint carbon ink." — an amber sweep reveals the Greek
const Scan2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ink = wf('scan2', 'ink.');
  const rv = lerp(f, [4, ink + 10], [0, 960], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.12} to={1.02} x={[60, -30]}>
        <AbsoluteFill style={{background: '#0b0907'}} />
        <Papyrus x={60} y={560} w={960} h={520} cols={4} reveal={rv} seed="sv" dark={0.1} glow={1} />
        <div style={{position: 'absolute', left: 60 + rv - 6, top: 540, width: 12, height: 560, background: C.amber, boxShadow: `0 0 40px 10px ${C.fire}`}} />
      </Cam>
      <Tag text="AI · INK DETECTION" f={f} inF={0} x={70} y={330} color={C.amber} />
      <Title text="CARBON INK" y={1150} f={f} inF={ink - 4} size={76} color={C.amber} band />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

// 32.5 "It's not peer-reviewed yet, but 20 columns of Greek appeared." — signature pull-back down the whole roll, counter to 20
const Columns: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tw = wf('columns', 'twenty');
  const n = Math.round(lerp(f, [tw - 4, tw + 26], [1, 20], inOut));
  const s = lerp(f, [0, d], [1.0, 0.26], inOut);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #3a2a16 0%, #0b0806 70%)'}} />
      <div style={{position: 'absolute', left: 540, top: 820, width: 0, height: 0, scale: String(s)}}>
        <div style={{position: 'absolute', left: -1900, top: -300}}>
          <Papyrus x={0} y={0} w={20 * 190} h={600} cols={20} colW={190} reveal={20 * 190} seed="col" dark={0.3} glow={0.8} />
        </div>
      </div>
      <Tag text="PREPRINT · NOT YET PEER-REVIEWED" f={f} inF={0} x={70} y={330} color={C.ivory} />
      <div style={{position: 'absolute', top: 1110, width: '100%', textAlign: 'center', opacity: lerp(f, [tw - 6, tw], [0, 1])}}>
        <span style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 120, color: C.amber, textShadow: '0 0 30px rgba(255,150,60,0.5), 0 6px 20px #000', background: 'rgba(10,7,4,0.82)', padding: '0 30px'}}>{n} COLUMNS</span>
      </div>
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

// 35.8 "Philosophy, probably Stoic, more than 2,000 years old." — a Greek stoa at dusk, a robed figure (illustrative)
const Text: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const st = wf('text', 'Stoic,');
  const tt = wf('text', 'thousand');
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.1} x={[40, -40]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><linearGradient id="dusk2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1a1020" /><stop offset="55%" stopColor="#8a4a1e" /><stop offset="100%" stopColor="#e0a84a" /></linearGradient></defs>
          <rect width={W} height={H} fill="url(#dusk2)" />
          <circle cx={540} cy={900} r={180} fill="#ffd08a" opacity={0.6} />
          {/* stoa: colonnade */}
          <rect x={-20} y={560} width={1120} height={70} fill="#120a06" />
          <path d="M-20 560 L540 430 L1100 560 Z" fill="#120a06" />
          {new Array(8).fill(0).map((_, i) => <rect key={i} x={30 + i * 140} y={630} width={48} height={450} fill="#120a06" />)}
          <rect x={-20} y={1080} width={1120} height={840} fill="#0b0604" />
          {/* robed figure, illustrative */}
          <g transform={`translate(${520 + Math.sin(f / 30) * 6},1080)`} fill="#080403">
            <circle cx={0} cy={-330} r={36} />
            <path d="M-70 -290 Q-20 -310 70 -290 L90 0 L-90 0 Z" />
            <path d="M40 -280 Q120 -200 100 -120" stroke="#080403" strokeWidth={26} fill="none" />
          </g>
        </svg>
      </Cam>
      <Particles n={40} color="#ffd8a0" seed="tx" size={[2, 4]} speed={0.3} opacity={0.5} />
      <Tag text="STOIC? · THEORY" f={f} inF={st - 4} x={70} y={330} color={C.amber} />
      <Title text="2,000+ YEARS OLD" y={1150} f={f} inF={tt - 4} size={76} band />
      <Tag text="ILLUSTRATIVE" f={f} inF={0} x={70} y={420} color={C.fog} right />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

// 39.5 "But nobody knows who wrote it." — the end of the roll: the author line is a blank; the figure turns to a "?"
const Author: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const nb = wf('author', 'nobody');
  const q = lerp(f, [nb, nb + 10], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.12} to={1.0}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #6a4320 0%, #1a110a 60%)'}} />
        <div style={{position: 'absolute', left: 120, top: 430, width: 840, height: 640, background: '#2e2012', boxShadow: '0 30px 60px rgba(0,0,0,0.8)', rotate: '2deg'}}>
          <Papyrus x={0} y={0} w={840} h={380} cols={3} reveal={840} seed="au" dark={0.3} glow={0.6} />
          <div style={{position: 'absolute', top: 420, width: '100%', textAlign: 'center', fontFamily: 'Cinzel', fontWeight: 700, fontSize: 54, color: C.ivory, letterSpacing: 6}}>AUTHOR</div>
          <div style={{position: 'absolute', top: 500, left: 180, right: 180, height: 6, background: C.amber, opacity: 0.6}} />
          <div style={{position: 'absolute', top: 480, width: '100%', textAlign: 'center', fontFamily: 'Cinzel', fontWeight: 900, fontSize: 170, color: C.fire, opacity: q, scale: String(interpolate(q, [0, 1], [2, 1])), textShadow: `0 0 40px ${C.fire}`}}>?</div>
        </div>
      </Cam>
      <Embers n={25} seed="au2" />
      <Title text="UNKNOWN" y={1150} f={f} inF={nb + 4} size={84} color={C.fire} band />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

// 41.6 "And over 600 scrolls are still sealed." — tracking past vault shelves of sealed lumps, counter to 600+
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sx = wf('payoff', 'six');
  const n = Math.round(lerp(f, [sx - 2, sx + 22], [0, 600], inOut));
  const pan = lerp(f, [0, d], [0, -520], inOut);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #5a3a1a 0%, #140d07 65%)'}} />
      <div style={{position: 'absolute', left: pan, top: 0, width: W * 2, height: H}}>
        {new Array(5).fill(0).map((_, r) => (
          <div key={r} style={{position: 'absolute', left: 0, top: 300 + r * 230, width: W * 2, height: 200, borderBottom: '16px solid #2a1a0c'}}>
            {new Array(22).fill(0).map((_, i) => {
              const o = lerp(f, [i * 0.8 + r * 2, i * 0.8 + r * 2 + 8], [0, 1]);
              return <div key={i} style={{position: 'absolute', left: 20 + i * 96, bottom: 6, width: 84, height: 54 + random(`pl${r}${i}`) * 24, borderRadius: 30, background: 'linear-gradient(180deg,#3a2614,#0a0604)', border: '2px solid #4a2e16', opacity: o, boxShadow: `0 -4px 14px rgba(255,140,60,${0.25 * o})`}} />;
            })}
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', top: 1100, width: '100%', textAlign: 'center', opacity: lerp(f, [sx - 4, sx + 2], [0, 1])}}>
        <span style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 118, color: C.amber, background: 'rgba(10,7,4,0.84)', padding: '0 30px', textShadow: '0 0 30px rgba(255,150,60,0.5)'}}>{n}{n >= 600 ? '+' : ''} SEALED</span>
      </div>
      <Particles n={40} color="#d9b27a" seed="py" size={[2, 4]} speed={0.3} opacity={0.5} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

// 44.5 "What's hiding inside them?" — one sealed scroll, the scan line about to cross it (loops to frame 0)
const Payoff2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.12}>
        <Vault f={f} tone="#c8843a" cy={50} glow={1.9} />
        <Lump x={540} y={900} s={1.25} f={f} seed="h" rim={lerp(f, [0, d], [0.6, 1.4])} xray={lerp(f, [d - 18, d], [0, 0.2])} />
      </Cam>
      <ScanLine x={lerp(f, [0, d], [-60, 140])} o={lerp(f, [d - 30, d], [0, 1])} />
      <Ash n={40} seed="h0" o={0.5} />
      <Title text="WHAT'S INSIDE?" y={330} f={f} inF={2} size={96} color={C.amber} band />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

// ───────────── captions: spoken numbers back to digits, "A, I" → "AI" ─────────────
const merge = (ws: Word[]): Word[] => {
  const out: Word[] = [];
  const n = (s: string) => s.toLowerCase().replace(/[^a-z-]/g, '');
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i], nx = ws[i + 1];
    const tail = (s: string) => (s.match(/[.,:?!]+$/) || [''])[0];
    if (n(w.w) === 'a' && nx && n(nx.w) === 'i' && w.w.endsWith(',')) { out.push({...w, w: 'AI' + tail(nx.w), t1: nx.t1}); i++; continue; }
    if (n(w.w) === 'twenty' && nx && n(nx.w) === 'twenty-three') { out.push({...w, w: '2023' + tail(nx.w), t1: nx.t1}); i++; continue; }
    if (n(w.w) === 'two' && nx && n(nx.w) === 'thousand') { out.push({...w, w: '2,000', t1: nx.t1}); i++; continue; }
    if (n(w.w) === 'six' && nx && n(nx.w) === 'hundred') { out.push({...w, w: '600', t1: nx.t1}); i++; continue; }
    const map: Record<string, string> = {'seventy-nine': '79', 'seventeen-fifties': '1750s', 'nineteen-eighties': '1980s', twenty: '20'};
    if (map[n(w.w)]) { out.push({...w, w: map[n(w.w)] + tail(w.w)}); continue; }
    out.push(w);
  }
  return out;
};
const capWords = merge(timing.words);

export const ScrVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.6}} map={{hook: Hook, hook2: Hook2, burial: Burial, burial2: Burial2, dig: Dig, dig2: Dig2, zero: Zero, zero2: Zero2, purple: Purple, purple2: Purple2, scan: Scan, scan2: Scan2, columns: Columns, text: Text, author: Author, payoff: Payoff, payoff2: Payoff2}} xfade={6} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 68%, rgba(10,7,4,0.82) 73%, rgba(10,7,4,0.82) 85%, rgba(0,0,0,0) 92%)'}} />
    <Captions words={capWords} top={1440} active={C.ivory} inactive="#a39a8a" maxWords={4} emph={['unreadable', 'ai', 'vesuvius', 'herculaneum', 'charcoal', 'destroyed', 'purple', 'xrayed', 'ink', 'greek', 'stoic', 'nobody', 'sealed']} emphColor={C.amber}
      style={{fontFamily: 'Garamond', fontWeight: 700, fontSize: 80, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 22px rgba(0,0,0,0.95)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const scrFrames = Math.ceil((timing.duration + 0.6) * FPS);
