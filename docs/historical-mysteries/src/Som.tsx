import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, Word} from './lib';
import T from '../public/audio/som_scenes.json';

// hm-somerton — MYSTERY arm (4 Dec 2026). The Somerton Man / "Tamam Shud" case, Adelaide 1948.
// New scenes for this story; Title/Tag/Stamp helpers follow Scr.tsx / Roa.tsx.
const timing = T as unknown as Timing;
const C = {bg: '#0a0806', amber: '#e0a84a', fire: '#ff9a3c', ice: '#a9d3ea', ivory: '#efe6d2', blood: '#b3261e', fog: '#8a8478', gold: '#d8b25a', ink: '#1a120a', paper: '#e8dcc0', sea: '#2c4a5a', sand: '#b89466'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const code = (seed: string, n: number) => new Array(n).fill(0).map((_, i) => ABC[Math.floor(random(`${seed}-${i}`) * 26)]).join('');
// Illustrative five lines (not the real letters): lengths only echo the original's look.
const LINES = [code('a', 9), code('b', 6), code('c', 11), code('d', 11), code('e', 13)];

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

/** Dawn beach: sky, sea with moving waves, sand, sea wall. */
const Beach: React.FC<{f: number; dusk?: number}> = ({f, dusk = 0}) => {
  const sky = dusk ? 'linear-gradient(180deg,#1a2230 0%,#3a3442 35%,#7a4e3a 52%,#2a2520 60%)' : 'linear-gradient(180deg,#3d4a5c 0%,#9a7a62 32%,#f0b070 50%,#c89060 56%)';
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: sky}} />
      {/* sun glow */}
      <div style={{position: 'absolute', left: 700, top: 760, width: 260, height: 260, borderRadius: '50%', background: `radial-gradient(circle, ${dusk ? 'rgba(255,140,80,0.35)' : 'rgba(255,220,150,0.95)'} 0%, rgba(255,170,90,0) 70%)`}} />
      {/* sea */}
      <div style={{position: 'absolute', left: 0, top: 1040, width: W, height: 300, background: `linear-gradient(180deg, ${dusk ? '#2a3a48' : '#5a7a88'} 0%, #2c4a5a 100%)`}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {new Array(7).fill(0).map((_, i) => {
          const y = 1060 + i * 38;
          const ph = f / (14 - i) + i;
          let d = `M0 ${y}`;
          for (let x = 0; x <= W; x += 40) d += ` L${x} ${y + Math.sin(x / 70 + ph) * (3 + i)}`;
          return <path key={i} d={d} stroke={dusk ? '#8aa0b0' : '#ffe0b0'} strokeWidth={2 + i * 0.4} fill="none" opacity={0.35 + i * 0.06} />;
        })}
        {/* surf line */}
        <path d={`M0 ${1330 + Math.sin(f / 12) * 14} Q540 ${1300 + Math.sin(f / 12 + 1) * 18} ${W} ${1335 + Math.sin(f / 12 + 2) * 14} L${W} 1350 L0 1350 Z`} fill="#f5ead8" opacity={0.75} />
      </svg>
      {/* sand */}
      <div style={{position: 'absolute', left: 0, top: 1340, width: W, height: H - 1340, background: `linear-gradient(180deg, ${dusk ? '#6a5640' : C.sand} 0%, #5a4530 100%)`}} />
    </AbsoluteFill>
  );
};

/** A man's silhouette reclining against the sea wall, legs out, ankles crossed (no face, no gore). */
const Figure: React.FC<{x: number; y: number; s?: number; o?: number; color?: string}> = ({x, y, s = 1, o = 1, color = '#140d08'}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: o, overflow: 'visible'}}>
    <g transform={`translate(${x},${y}) scale(${s})`} fill={color} stroke="#e0a84a" strokeOpacity={0.35} strokeWidth={2}>
      <path d="M-10 6 L290 22 Q300 30 292 40 L-12 34 Z" />
      <path d="M0 18 L280 6 Q292 12 286 22 L4 40 Z" />
      <ellipse cx={300} cy={10} rx={22} ry={11} />
      <ellipse cx={298} cy={34} rx={22} ry={11} />
      <path d="M-30 30 C-50 -30 -80 -100 -98 -150 C-80 -176 -30 -178 -8 -160 C8 -100 26 -40 40 30 Z" />
      <path d="M-58 -160 L-46 -184 L-30 -182 L-36 -158 Z" />
      <circle cx={-48} cy={-206} r={27} />
      <path d="M-30 -150 C-10 -110 20 -60 60 -20 L48 -8 C10 -44 -22 -96 -44 -140 Z" />
    </g>
  </svg>
);

const SeaWall: React.FC = () => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="sw" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8a7458" /><stop offset="100%" stopColor="#3a2e24" /></linearGradient>
    </defs>
    <path d="M0 1120 L640 1250 L640 1420 L0 1420 Z" fill="url(#sw)" />
    {new Array(6).fill(0).map((_, r) => <path key={r} d={`M0 ${1150 + r * 45} L640 ${1270 + r * 28}`} stroke="#2a2018" strokeWidth={3} opacity={0.6} />)}
    {new Array(14).fill(0).map((_, i) => <line key={`v${i}`} x1={i * 48 + (i % 2) * 20} y1={1140 + i * 9} x2={i * 48 + (i % 2) * 20} y2={1420} stroke="#2a2018" strokeWidth={2} opacity={0.35} />)}
  </svg>
);

const Birds: React.FC<{f: number}> = ({f}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    {new Array(4).fill(0).map((_, i) => {
      const x = ((f * (2.2 + i * 0.4) + i * 260) % 1300) - 100;
      const y = 520 + i * 70 + Math.sin(f / 9 + i) * 12;
      const w = Math.sin(f / 3 + i) * 10;
      return <path key={i} d={`M${x - 26} ${y - w} Q${x - 12} ${y - 8} ${x} ${y} Q${x + 12} ${y - 8} ${x + 26} ${y - w}`} stroke="#2a2420" strokeWidth={4} fill="none" />;
    })}
  </svg>
);

/** Paper document card. */
const Card: React.FC<{x: number; y: number; w: number; h: number; rot?: number; children?: React.ReactNode; tone?: string}> = ({x, y, w, h, rot = 0, children, tone = C.paper}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, rotate: `${rot}deg`, background: `linear-gradient(160deg, ${tone}, #c9b894)`, boxShadow: '0 30px 70px rgba(0,0,0,0.85)', overflow: 'hidden'}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.15), rgba(80,50,20,0.25) 80%)'}} />
    {children}
  </div>
);

const Lamp: React.FC<{f: number; cx?: number; cy?: number; tone?: string}> = ({f, cx = 50, cy = 40, tone = '#8a5a26'}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at ${cx}% ${cy}%, ${tone} 0%, #2a1a0c ${34 + 3 * Math.sin(f / 18)}%, #0b0806 78%)`}} />
);

const Dust: React.FC<{n?: number; seed?: string}> = ({n = 40, seed = 'd'}) => <Particles n={n} color="#e8cfa0" seed={seed} size={[2, 4]} speed={0.3} opacity={0.45} />;

// ───────────── scenes ─────────────
// 0.15 "A dead man on an Australian beach." — frame 0: dawn beach already lit, waves moving, torch beam sweeping over a figure by the sea wall
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const beam = lerp(f, [0, d], [-30, 12], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.14} to={1.04} x={[30, -10]}>
        <Beach f={f} />
        <Birds f={f} />
        <SeaWall />
        <Figure x={210} y={1330} s={0.95} />
        {/* torch beam */}
        <div style={{position: 'absolute', left: 820, top: 1500, width: 900, height: 160, transformOrigin: '0% 50%', rotate: `${200 + beam}deg`, background: 'linear-gradient(90deg, rgba(255,240,200,0.55), rgba(255,240,200,0))', filter: 'blur(8px)'}} />
      </Cam>
      <Particles n={30} color="#fff2d8" seed="h0" size={[2, 4]} speed={0.4} dir={[1, -0.2]} opacity={0.45} />
      <Tag text="ADELAIDE · 1948" f={f} inF={0} x={70} y={330} color={C.amber} />
      <Vignette strength={0.35} />
    </AbsoluteFill>
  );
};

// 2.55 "Every label was cut from his clothes." — jacket collar close-up, scissors snip the maker's label, blank stitch marks
const Hook2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cut = wf('hook2', 'cut');
  const fall = lerp(f, [cut, cut + 20], [0, 1]);
  const snip = Math.abs(Math.sin(f / 3)) * lerp(f, [0, cut], [1, 0]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.1} to={1.0} rot={[1.5, 0]}>
        <Lamp f={f} cy={45} tone="#7a5030" />
        {/* jacket lining */}
        <div style={{position: 'absolute', left: 120, top: 380, width: 840, height: 900, borderRadius: 30, background: 'repeating-linear-gradient(45deg,#3b2a20 0 14px,#33241b 14px 28px)', boxShadow: '0 40px 80px #000'}} />
        <div style={{position: 'absolute', left: 120, top: 380, width: 840, height: 140, borderRadius: '30px 30px 0 0', background: '#1f1712'}} />
        {/* stitch rectangle where the label was */}
        <div style={{position: 'absolute', left: 340, top: 640, width: 400, height: 150, border: '4px dashed #a08a6a', opacity: 0.9}} />
        {/* the label falling away */}
        <div style={{position: 'absolute', left: 340, top: 640, width: 400, height: 150, background: C.paper, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Cinzel', fontWeight: 700, fontSize: 40, color: '#5a3a1a', translate: `${fall * 180}px ${fall * 900}px`, rotate: `${fall * 60}deg`, opacity: 1 - fall * 0.6}}>TAILOR · SIZE</div>
        {/* scissors */}
        <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [cut + 4, cut + 14], [1, 0])}}>
          <g transform={`translate(${760 - lerp(f, [0, cut], [0, 40])},700)`} stroke="#d0d6dc" strokeWidth={10} fill="none" strokeLinecap="round">
            <line x1={0} y1={0} x2={-260} y2={-30 - snip * 40} />
            <line x1={0} y1={0} x2={-260} y2={30 + snip * 40} />
            <circle cx={50} cy={-30} r={30} />
            <circle cx={50} cy={30} r={30} />
          </g>
        </svg>
      </Cam>
      <Stamp text="LABELS: REMOVED" f={f} at={cut + 4} x={110} y={1100} size={70} rot={-6} />
      <Dust seed="h2" />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

// 5.04 "December first, 1948. Adelaide." — map of southern Australia, pin drops on Adelaide, date ticks
const DateS: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ad = wf('date', 'Adelaide.');
  const pin = lerp(f, [ad - 6, ad + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.18} x={[0, -60]} y={[0, -40]}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #d9c49a 0%, #a88a5c 55%, #4a3520 100%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {/* stylised south coast */}
          <path d="M-20 520 C120 540 200 640 300 700 C360 740 380 820 470 860 C520 880 540 960 600 980 C660 1000 700 940 760 960 C840 990 900 1080 1100 1100 L1100 1920 L-20 1920 Z" fill="none" stroke="#5a3a1a" strokeWidth={5} />
          <path d="M-20 520 C120 540 200 640 300 700 C360 740 380 820 470 860 C520 880 540 960 600 980 C660 1000 700 940 760 960 C840 990 900 1080 1100 1100 L1100 -20 L-20 -20 Z" fill="#c8ad78" opacity={0.6} />
          {new Array(9).fill(0).map((_, i) => <line key={i} x1={i * 130} y1={0} x2={i * 130} y2={H} stroke="#6a4a2a" strokeWidth={1} opacity={0.25} />)}
          {new Array(15).fill(0).map((_, i) => <line key={`h${i}`} x1={0} y1={i * 130} x2={W} y2={i * 130} stroke="#6a4a2a" strokeWidth={1} opacity={0.25} />)}
          <text x={620} y={1250} fontFamily="Garamond" fontStyle="italic" fontSize={46} fill="#5a3a1a" opacity={0.8}>Southern Ocean</text>
          <text x={160} y={600} fontFamily="Cinzel" fontSize={40} fill="#5a3a1a" opacity={0.7}>SOUTH AUSTRALIA</text>
          {/* pin */}
          <g transform={`translate(560,${960 - (1 - pin) * 200})`} opacity={pin}>
            <circle r={18 + Math.sin(f / 4) * 3} fill={C.blood} />
            <circle r={50 * pin + (f % 20) * 2} fill="none" stroke={C.blood} strokeWidth={4} opacity={1 - (f % 20) / 20} />
          </g>
          <text x={600} y={930} fontFamily="Cinzel" fontWeight={700} fontSize={52} fill="#2a1a0c" opacity={pin}>ADELAIDE</text>
        </svg>
      </Cam>
      <Title text="1 DEC 1948" y={330} f={f} inF={0} size={96} band color={C.amber} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 7.75 "No I, D, and no name." — police record card: NAME blank, then UNKNOWN stamp
const NoId: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const nm = wf('noid', 'name.');
  const type = (s: string, at: number) => s.slice(0, Math.max(0, Math.floor((f - at) / 1.2)));
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.08} to={1.0} rot={[-1, 0]}>
        <Lamp f={f} tone="#7a5030" />
        <Card x={130} y={420} w={820} h={680} rot={-2}>
          <div style={{position: 'absolute', top: 40, width: '100%', textAlign: 'center', fontFamily: 'Cinzel', fontWeight: 700, fontSize: 44, color: '#3a2412', letterSpacing: 4}}>S.A. POLICE · 1948</div>
          {[['NAME', '__________'], ['ADDRESS', '__________'], ['I.D.', type('NONE FOUND', 4)], ['LABELS', type('REMOVED', 10)]].map(([k, v], i) => (
            <div key={k} style={{position: 'absolute', left: 60, top: 150 + i * 120, fontFamily: 'monospace', fontSize: 46, color: '#2a1a0c'}}><span style={{fontWeight: 700}}>{k}:</span> {v}</div>
          ))}
        </Card>
      </Cam>
      <Stamp text="UNKNOWN" f={f} at={nm} x={260} y={760} size={110} rot={-10} />
      <Dust seed="n1" />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 9.62 "Doctors suspected poison, but found none." — test tubes; drops fall, liquids stay clear; NO POISON FOUND
const Poison: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const none = wf('poison', 'none.');
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.1} x={[20, -20]}>
        <Lamp f={f} cx={50} cy={35} tone="#6a5a3a" />
        <div style={{position: 'absolute', left: 0, top: 1160, width: W, height: 40, background: '#2a1a0c', boxShadow: '0 -10px 30px #000'}} />
        {new Array(5).fill(0).map((_, i) => {
          const x = 150 + i * 170;
          const drop = (f + i * 9) % 30;
          const lit = lerp(f, [8 + i * 6, 14 + i * 6], [0, 1]);
          return (
            <div key={i}>
              <div style={{position: 'absolute', left: x, top: 760, width: 90, height: 400, borderRadius: '0 0 45px 45px', border: '5px solid rgba(220,235,240,0.8)', borderTop: 'none', background: 'linear-gradient(180deg, rgba(200,230,240,0.08), rgba(200,230,240,0.25))'}} />
              <div style={{position: 'absolute', left: x + 5, top: 960, width: 80, height: 195, borderRadius: '0 0 40px 40px', background: `rgba(180,220,235,${0.35 + 0.1 * lit})`}} />
              <div style={{position: 'absolute', left: x + 38, top: 600 + drop * 12, width: 14, height: 20, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: C.amber, opacity: drop < 28 ? 0.9 : 0}} />
              <div style={{position: 'absolute', left: x + 20, top: 1080, fontFamily: 'Cinzel', fontSize: 34, color: '#e8f4f8', opacity: lit}}>–</div>
            </div>
          );
        })}
      </Cam>
      <Tag text="DEATH 'NOT NATURAL'" f={f} inF={0} x={70} y={330} color={C.amber} />
      <Stamp text="NO POISON FOUND" f={f} at={none} x={80} y={500} size={74} rot={-5} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

// 12.22 "Then, in a tiny pocket sewn inside his trousers," — torch on trouser waistband, hidden fob pocket opens, tweezers go in
const Pocket: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sw = wf('pocket', 'sewn');
  const open = lerp(f, [sw - 6, sw + 10], [0, 1]);
  const tw = lerp(f, [sw + 6, d], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.22} y={[0, -60]}>
        <AbsoluteFill style={{background: 'repeating-linear-gradient(90deg,#3a3530 0 6px,#34302b 6px 12px)'}} />
        <AbsoluteFill style={{background: `radial-gradient(circle at ${48 + Math.sin(f / 15) * 4}% 46%, rgba(255,230,170,0.5) 0%, rgba(0,0,0,0.75) 40%)`}} />
        {/* waistband + main pocket */}
        <div style={{position: 'absolute', left: 0, top: 520, width: W, height: 120, background: '#2a2622', boxShadow: '0 10px 20px #000'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M200 640 Q540 980 880 640" stroke="#1a1714" strokeWidth={14} fill="none" />
          <path d="M200 640 Q540 980 880 640" stroke="#c8b898" strokeWidth={3} strokeDasharray="14 10" fill="none" />
          {/* the small fob pocket inside */}
          <g transform="translate(540,840)">
            <rect x={-120} y={-30} width={240} height={190} rx={14} fill="#26221e" stroke="#c8b898" strokeWidth={3} strokeDasharray="10 8" />
            <rect x={-120} y={-30} width={240} height={40 + open * 30} rx={10} fill="#0e0c0a" />
          </g>
        </svg>
        {/* tweezers */}
        <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [sw + 4, sw + 10], [0, 1])}}>
          <g transform={`translate(${900 - tw * 340},${300 + tw * 520}) rotate(-50)`} stroke="#d8dde2" strokeWidth={9} strokeLinecap="round">
            <line x1={0} y1={0} x2={0} y2={-420} />
            <line x1={18} y1={0} x2={30} y2={-420} />
          </g>
        </svg>
      </Cam>
      <Tag text="HIDDEN POCKET" f={f} inF={sw} x={70} y={330} color={C.amber} />
      <Dust seed="p1" />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 15.12 "a rolled scrap with two printed words." — the tiny roll comes out and unrolls in the lamp light
const Scrap: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tw = wf('scrap', 'two');
  const un = lerp(f, [4, tw + 6], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.15} to={1.0}>
        <Lamp f={f} tone="#9a6a34" cy={48} />
        <div style={{position: 'absolute', left: 540 - 380 * un - 30, top: 860, width: 60 + 760 * un, height: 170, background: `linear-gradient(180deg, ${C.paper}, #cdbb94)`, borderRadius: 10, boxShadow: '0 20px 50px rgba(0,0,0,0.8)', overflow: 'hidden'}}>
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Garamond', fontWeight: 700, fontSize: 96, color: '#1a120a', opacity: lerp(f, [tw - 2, tw + 8], [0, 1]), whiteSpace: 'nowrap'}}>Tamám Shud</div>
        </div>
        {/* roll end */}
        <div style={{position: 'absolute', left: 540 + 380 * un - 30, top: 850, width: 60, height: 190, borderRadius: 30, background: 'radial-gradient(ellipse at 40% 50%, #f0e4c8, #a89470)', boxShadow: '0 10px 30px #000'}} />
      </Cam>
      <Particles n={30} color="#ffe2b0" seed="s1" size={[2, 4]} speed={0.3} opacity={0.5} />
      <Tag text="FOUND 1949" f={f} inF={0} x={70} y={330} color={C.amber} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

// 17.8 "Tamam Shud. Persian for 'it is finished.'" — the two words fill the frame, translation stamps in
const Words: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fin = wf('words', 'finished.');
  const per = wf('words', 'Persian');
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.25} to={1.05} rot={[-2, 0]}>
        <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, #f2e6cc 0%, #cbb68c 45%, #3a2a18 100%)`}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {new Array(60).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 32} x2={W} y2={i * 32 + (random(`w${i}`) - 0.5) * 8} stroke="#8a7050" strokeWidth={1} opacity={0.18} />)}
        </svg>
        <div style={{position: 'absolute', top: 700, width: '100%', textAlign: 'center', fontFamily: 'Garamond', fontWeight: 700, fontSize: 190, color: '#140c06', letterSpacing: lerp(f, [0, 30], [30, 4])}}>Tamám</div>
        <div style={{position: 'absolute', top: 900, width: '100%', textAlign: 'center', fontFamily: 'Garamond', fontWeight: 700, fontSize: 190, color: '#140c06', opacity: lerp(f, [6, 14], [0, 1])}}>Shud</div>
      </Cam>
      <Tag text="PERSIAN" f={f} inF={per - 2} x={70} y={330} color={C.amber} />
      <Stamp text="IT IS FINISHED" f={f} at={fin} x={120} y={1150} size={80} rot={-4} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

// 21.85 "Torn from the last page of a book of poems: the Rubaiyat." — book pages flip to the last page; the scrap flies into the torn gap (signature match)
const Book: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ru = wf('book', 'Rubaiyat.');
  const flip = lerp(f, [0, 34], [0, 1], inOut);
  const fit = lerp(f, [ru - 14, ru + 2], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.12}>
        <Lamp f={f} tone="#8a5a2a" cy={45} />
        {/* open book */}
        <div style={{position: 'absolute', left: 90, top: 520, width: 900, height: 700, background: '#3a1a12', borderRadius: 14, boxShadow: '0 40px 80px #000'}} />
        <div style={{position: 'absolute', left: 120, top: 540, width: 420, height: 660, background: C.paper, boxShadow: 'inset -20px 0 30px rgba(0,0,0,0.3)'}}>
          {new Array(10).fill(0).map((_, i) => <div key={i} style={{margin: '0 40px', marginTop: i ? 22 : 60, height: 10, background: '#6a5a40', opacity: 0.35, width: `${60 + random(`l${i}`) * 30}%`}} />)}
        </div>
        <div style={{position: 'absolute', left: 540, top: 540, width: 420, height: 660, background: C.paper, clipPath: 'polygon(0 0,100% 0,100% 78%,82% 80%,70% 86%,58% 82%,44% 88%,0 87%)'}}>
          <div style={{position: 'absolute', top: 60, width: '100%', textAlign: 'center', fontFamily: 'Garamond', fontStyle: 'italic', fontSize: 34, color: '#3a2a18'}}>— last page —</div>
          {new Array(7).fill(0).map((_, i) => <div key={i} style={{margin: '0 40px', marginTop: i ? 22 : 40, height: 10, background: '#6a5a40', opacity: 0.35, width: `${50 + random(`r${i}`) * 40}%`}} />)}
        </div>
        {/* flipping page */}
        <div style={{position: 'absolute', left: 540, top: 540, width: 420, height: 660, background: '#efe4c8', transformOrigin: '0% 50%', transform: `perspective(1600px) rotateY(${-flip * 180}deg)`, opacity: flip < 1 ? 1 : 0, boxShadow: '0 0 30px rgba(0,0,0,0.4)'}} />
        {/* the scrap flying into the gap */}
        <div style={{position: 'absolute', left: interpolate(fit, [0, 1], [300, 800]), top: interpolate(fit, [0, 1], [1500, 1102]), width: 160, height: 46, background: C.paper, rotate: `${(1 - fit) * -30}deg`, boxShadow: `0 0 ${30 * fit}px ${C.amber}`, fontFamily: 'Garamond', fontWeight: 700, fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1a120a', opacity: fit > 0 ? 1 : 0}}>Tamám Shud</div>
      </Cam>
      <Title text="THE RUBAIYAT" sub="BOOK OF POEMS" y={300} f={f} inF={ru - 4} size={84} color={C.amber} band />
      <Stamp text="IT FITS" f={f} at={ru + 4} x={560} y={1260} size={60} rot={-8} color={C.amber} />
      <Dust seed="b1" />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 25.42 "Then the ripped copy turned up in a man's car." — night street, open-top car under a street lamp, book on the back seat
const Car: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sweep = lerp(f, [0, d], [-300, 1300]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.1} to={1.0} x={[-40, 20]}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg,#131a24 0%,#2a2430 50%,#1a1510 70%)'}} />
        <div style={{position: 'absolute', left: 700, top: 300, width: 14, height: 900, background: '#1a1612'}} />
        <div style={{position: 'absolute', left: 520, top: 240, width: 380, height: 900, background: 'radial-gradient(ellipse at 50% 10%, rgba(255,200,120,0.6) 0%, rgba(255,200,120,0) 60%)'}} />
        <div style={{position: 'absolute', left: 0, top: 1240, width: W, height: 700, background: 'linear-gradient(180deg,#2a2622,#141210)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {/* 1940s open-top car */}
          <path d="M120 1240 C140 1130 220 1100 330 1095 L420 1010 L560 1010 L620 1090 L880 1100 C950 1110 980 1160 980 1240 Z" fill="#2a1e18" stroke="#c89a60" strokeWidth={3} />
          <circle cx={290} cy={1245} r={70} fill="#0c0a08" stroke="#6a5a48" strokeWidth={8} />
          <circle cx={820} cy={1245} r={70} fill="#0c0a08" stroke="#6a5a48" strokeWidth={8} />
          <ellipse cx={960} cy={1170} rx={22} ry={16} fill="#ffe2a0" />
          {/* book on the back seat */}
          <g transform={`translate(560,${1070 + Math.sin(f / 8) * 2}) rotate(-12)`}>
            <rect x={-60} y={-30} width={120} height={60} rx={4} fill="#5a1e14" stroke={C.amber} strokeWidth={3} />
            <rect x={-56} y={-26} width={10} height={52} fill="#e8dcc0" />
          </g>
        </svg>
        <div style={{position: 'absolute', left: sweep, top: 980, width: 300, height: 320, background: 'radial-gradient(ellipse, rgba(255,240,200,0.35), rgba(255,240,200,0) 70%)'}} />
      </Cam>
      <Tag text="GLENELG · 1949" f={f} inF={0} x={70} y={330} color={C.amber} />
      <Particles n={25} color="#ffd8a0" seed="c1" size={[2, 3]} speed={0.2} opacity={0.4} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 27.52 "In the back: a nurse's phone number," — back cover under a torch: pencil indentations; a phone number (redacted) and a nurse silhouette
const Code: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const nu = wf('code', "nurse's");
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.06} to={1.0}>
        <AbsoluteFill style={{background: '#4a2a1a'}} />
        <Card x={110} y={420} w={860} h={760} rot={1.5} tone="#e6d6b0">
          <div style={{position: 'absolute', top: 40, left: 50, fontFamily: 'Cinzel', fontSize: 34, color: '#6a4a2a'}}>BACK COVER</div>
          <div style={{position: 'absolute', top: 130, left: 60, fontFamily: 'monospace', fontSize: 58, color: '#3a2a18', opacity: lerp(f, [nu - 6, nu + 4], [0, 1])}}>TEL. ▇▇▇▇▇▇</div>
        </Card>
        {/* nurse silhouette (illustrative) */}
        <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [nu, nu + 8], [0, 0.9])}}>
          <g transform="translate(760,1020)" fill="#2a1a10">
            <circle cx={0} cy={-150} r={46} />
            <path d="M-46 -180 L46 -180 L36 -206 L-36 -206 Z" fill="#f2ece0" />
            <path d="M-80 -90 C-70 -110 70 -110 80 -90 L110 120 L-110 120 Z" />
          </g>
        </svg>
      </Cam>
      <AbsoluteFill style={{background: `radial-gradient(circle at ${lerp(f, [0, d], [30, 55])}% 40%, rgba(255,235,180,0) 0%, rgba(0,0,0,0.6) 45%)`}} />
      <Tag text="A NURSE" f={f} inF={nu} x={70} y={330} color={C.amber} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

// 29.66 "and five lines of strange letters." — five lines rake in under raking light; the second is struck out
const Code1: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fv = wf('code1', 'five');
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.08} rot={[0, -1]}>
        <AbsoluteFill style={{background: 'linear-gradient(110deg,#e9dcbc 0%,#cdb88e 60%,#8a7050 100%)'}} />
        {LINES.map((l, i) => {
          const o = lerp(f, [fv - 6 + i * 4, fv + i * 4], [0, 1]);
          return (
            <div key={i} style={{position: 'absolute', left: 110, top: 520 + i * 125, fontFamily: 'monospace', fontWeight: 700, fontSize: 70, letterSpacing: 10, color: '#2a1a0c', opacity: o, textShadow: '2px 2px 0 rgba(255,255,255,0.5), -1px -1px 0 rgba(0,0,0,0.3)'}}>
              {l}
              {i === 1 && <div style={{position: 'absolute', left: -10, top: 40, height: 6, background: '#2a1a0c', width: lerp(f, [fv + 12, fv + 20], [0, 1]) * (l.length * 52 + 20)}} />}
            </div>
          );
        })}
      </Cam>
      <AbsoluteFill style={{background: `linear-gradient(90deg, rgba(0,0,0,0) ${lerp(f, [0, d], [0, 60])}%, rgba(255,240,200,0.25) ${lerp(f, [0, d], [10, 70])}%, rgba(0,0,0,0) ${lerp(f, [0, d], [20, 80])}%)`}} />
      <Tag text="5 LINES · ILLUSTRATIVE" f={f} inF={fv - 4} x={70} y={330} color={C.amber} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 31.98 "Nobody has ever decoded them." — cipher attempts flicker over the lines and fail; UNSOLVED
const Code2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const nb = wf('code2', 'decoded');
  const rot = f * 6;
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.1} to={1.0}>
        <Lamp f={f} tone="#5a3a20" />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform={`translate(540,860) rotate(${rot})`}>
            <circle r={330} fill="none" stroke={C.amber} strokeWidth={4} opacity={0.8} />
            <circle r={250} fill="none" stroke={C.amber} strokeWidth={2} opacity={0.6} />
            {ABC.split('').map((ch, i) => (
              <text key={i} x={0} y={-280} transform={`rotate(${i * 360 / 26})`} textAnchor="middle" fontFamily="Cinzel" fontSize={40} fill={C.ivory}>{ch}</text>
            ))}
          </g>
          <g transform={`translate(540,860) rotate(${-rot * 1.4})`}>
            {ABC.split('').map((ch, i) => (
              <text key={i} x={0} y={-200} transform={`rotate(${i * 360 / 26})`} textAnchor="middle" fontFamily="Cinzel" fontSize={34} fill={C.amber}>{ch}</text>
            ))}
          </g>
        </svg>
        <div style={{position: 'absolute', top: 820, width: '100%', textAlign: 'center', fontFamily: 'monospace', fontSize: 60, color: C.ivory, letterSpacing: 6}}>{code(`x${Math.floor(f / 3)}`, 9)}</div>
      </Cam>
      <Stamp text="UNSOLVED" f={f} at={nb} x={190} y={1130} size={96} rot={-8} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

// 33.89 "In 2022, DNA researchers concluded" — a single hair under a lens; a DNA helix spins up out of it
const Dna: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const g = lerp(f, [4, d], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.12}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #2a3a44 0%, #10161a 70%)'}} />
        <div style={{position: 'absolute', left: 140, top: 460, width: 800, height: 800, borderRadius: '50%', border: '14px solid #3a4a52', background: 'radial-gradient(circle, rgba(169,211,234,0.25), rgba(10,20,26,0.6))', boxShadow: '0 0 60px rgba(169,211,234,0.3)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d={`M200 1180 C400 ${1000 + Math.sin(f / 10) * 20} 600 ${900} 900 600`} stroke="#3a2a1a" strokeWidth={8} fill="none" opacity={1 - g * 0.5} />
          {new Array(22).fill(0).map((_, i) => {
            const y = 500 + i * 36;
            const ph = i * 0.55 + f / 7;
            const a = Math.sin(ph) * 150 * g;
            return (
              <g key={i} opacity={lerp(g, [i / 30, i / 30 + 0.2], [0, 1])}>
                <line x1={540 - a} y1={y} x2={540 + a} y2={y} stroke={C.ice} strokeWidth={3} opacity={0.6} />
                <circle cx={540 - a} cy={y} r={11} fill={Math.cos(ph) > 0 ? C.amber : C.ice} />
                <circle cx={540 + a} cy={y} r={11} fill={Math.cos(ph) > 0 ? C.ice : C.amber} />
              </g>
            );
          })}
        </svg>
      </Cam>
      <Title text="2022 · DNA" y={300} f={f} inF={0} size={92} color={C.ice} band />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 36.3 "he was Carl Webb, an engineer from Melbourne." — case card fills: name, job, a route Melbourne → Adelaide
const Dna2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cw = wf('dna2', 'Carl');
  const mel = wf('dna2', 'Melbourne.');
  const route = lerp(f, [mel - 4, mel + 22], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.06} to={1.0}>
        <Lamp f={f} tone="#7a5030" cy={40} />
        <Card x={110} y={400} w={860} h={560} rot={-1.5}>
          <div style={{position: 'absolute', top: 36, left: 50, fontFamily: 'Cinzel', fontSize: 34, color: '#6a4a2a'}}>DNA IDENTIFICATION · 2022</div>
          {/* silhouette, no portrait */}
          <svg width={240} height={300} style={{position: 'absolute', left: 50, top: 110}}>
            <rect width={240} height={300} fill="#b8a684" />
            <circle cx={120} cy={110} r={58} fill="#3a2a1a" />
            <path d="M20 300 C30 200 210 200 220 300 Z" fill="#3a2a1a" />
            <text x={120} y={130} textAnchor="middle" fontFamily="Cinzel" fontWeight={900} fontSize={70} fill={C.paper}>?</text>
          </svg>
          <div style={{position: 'absolute', left: 330, top: 140, fontFamily: 'Cinzel', fontWeight: 700, fontSize: 58, color: '#1a120a', opacity: lerp(f, [cw - 2, cw + 6], [0, 1])}}>CARL WEBB</div>
          <div style={{position: 'absolute', left: 330, top: 230, fontFamily: 'Garamond', fontSize: 44, color: '#3a2a18', opacity: lerp(f, [cw + 8, cw + 14], [0, 1])}}>engineer · b. 1905</div>
          <div style={{position: 'absolute', left: 330, top: 300, fontFamily: 'Garamond', fontSize: 44, color: '#3a2a18', opacity: lerp(f, [mel - 2, mel + 6], [0, 1])}}>from Melbourne</div>
        </Card>
        {/* mini route */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M840 1180 C700 1120 480 1080 260 1080" stroke={C.amber} strokeWidth={6} strokeDasharray="1000" strokeDashoffset={1000 * (1 - route)} fill="none" />
          <circle cx={840} cy={1180} r={14} fill={C.amber} opacity={route > 0 ? 1 : 0} />
          <circle cx={260} cy={1080} r={14} fill={C.blood} opacity={route > 0.95 ? 1 : 0} />
          <text x={760} y={1250} fontFamily="Cinzel" fontSize={34} fill={C.ivory} opacity={route > 0 ? 1 : 0}>MELBOURNE</text>
          <text x={160} y={1050} fontFamily="Cinzel" fontSize={34} fill={C.ivory} opacity={route > 0.95 ? 1 : 0}>ADELAIDE</text>
        </svg>
      </Cam>
      <Tag text="RESEARCHERS' FINDING" f={f} inF={0} x={70} y={300} color={C.amber} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 39.57 "But police still haven't officially confirmed it." — the file slides into a police folder; NOT CONFIRMED stamp + as-of tag
const Official: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cf = wf('official', 'confirmed');
  const slide = lerp(f, [0, 16], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.08}>
        <Lamp f={f} tone="#5a4026" cy={42} />
        <div style={{position: 'absolute', left: 120, top: 520, width: 840, height: 640, background: '#8a6a3a', borderRadius: '0 18px 18px 18px', boxShadow: '0 30px 60px #000'}} />
        <div style={{position: 'absolute', left: 120, top: 470, width: 300, height: 70, background: '#8a6a3a', borderRadius: '18px 18px 0 0'}} />
        <Card x={170} y={interpolate(slide, [0, 1], [1300, 580])} w={740} h={520} rot={-1}>
          <div style={{position: 'absolute', top: 50, left: 50, fontFamily: 'Cinzel', fontWeight: 700, fontSize: 46, color: '#2a1a0c'}}>CORONIAL FILE</div>
          <div style={{position: 'absolute', top: 140, left: 50, fontFamily: 'monospace', fontSize: 42, color: '#2a1a0c'}}>IDENTITY: C. WEBB?</div>
          <div style={{position: 'absolute', top: 210, left: 50, fontFamily: 'monospace', fontSize: 42, color: '#2a1a0c'}}>STATUS: ONGOING</div>
        </Card>
        <div style={{position: 'absolute', left: 120, top: 1050, width: 840, height: 110, background: '#7a5a30', borderRadius: '0 0 18px 18px'}} />
      </Cam>
      <Stamp text="NOT CONFIRMED" f={f} at={cf} x={120} y={860} size={70} rot={-7} />
      <Tag text="AS OF JULY 2026" f={f} inF={cf} x={70} y={330} color={C.amber} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 42.3 "So why was he in Adelaide, with nothing to say who he was?" — dusk: a lone silhouette walks the beach, footprints filling with water
const Why: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const wx = lerp(f, [0, d], [900, 380]);
  const step = Math.sin(f / 4);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.1} x={[0, 40]}>
        <Beach f={f} dusk={1} />
        <SeaWall />
        {new Array(10).fill(0).map((_, i) => {
          const x = 960 - i * 60;
          return x > wx + 30 ? <div key={i} style={{position: 'absolute', left: x, top: 1560 + (i % 2) * 30, width: 26, height: 14, borderRadius: '50%', background: '#3a2c1c', opacity: 0.7}} /> : null;
        })}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform={`translate(${wx},1560)`} fill="#0e0a08">
            <circle cx={0} cy={-300} r={26} />
            <path d="M-30 -330 L30 -330 L40 -312 L-40 -312 Z" />
            <path d="M-38 -270 L38 -270 L48 -120 L-48 -120 Z" />
            <path d={`M-30 -124 L${-26 + step * 26} 0 L${-8 + step * 26} 0 L0 -124 Z`} />
            <path d={`M30 -124 L${26 - step * 26} 0 L${8 - step * 26} 0 L0 -124 Z`} />
          </g>
        </svg>
      </Cam>
      <Particles n={25} color="#c8d8e8" seed="wy" size={[2, 4]} speed={0.4} dir={[1, 0]} opacity={0.4} />
      <Title text="WHY ADELAIDE?" y={330} f={f} inF={4} size={92} color={C.amber} band />
      <Tag text="ILLUSTRATIVE" f={f} inF={0} x={70} y={480} color={C.fog} right />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 46.31 "And what do those five lines say?" — the five lines glow one by one in the dark (loops to the dawn beach)
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.12} to={1.0}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #4a3018 0%, #120c07 70%)'}} />
        {LINES.map((l, i) => (
          <div key={i} style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', top: 520 + i * 120, fontFamily: 'monospace', fontWeight: 700, fontSize: 66, letterSpacing: 10, color: C.amber, opacity: lerp(f, [i * 5, i * 5 + 8], [0.15, 1]), textShadow: `0 0 ${20 + 10 * Math.sin(f / 5 + i)}px ${C.fire}`, textDecoration: i === 1 ? 'line-through' : undefined}}>{l}</div>
        ))}
      </Cam>
      <Embers n={25} />
      <Title text="WHAT DO THEY SAY?" y={300} f={f} inF={2} size={80} color={C.ivory} band />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};
const Embers: React.FC<{n?: number}> = ({n = 30}) => <Particles n={n} color={C.fire} seed="emb" size={[2, 5]} speed={0.8} dir={[0.1, -1]} opacity={0.7} />;

// ───────────── captions: spoken numbers back to digits ─────────────
const merge = (ws: Word[]): Word[] => {
  const out: Word[] = [];
  const n = (s: string) => s.toLowerCase().replace(/[^a-z-]/g, '');
  const tail = (s: string) => (s.match(/[.,:?!']+$/) || [''])[0];
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i], nx = ws[i + 1];
    if (n(w.w) === 'nineteen' && nx && n(nx.w) === 'forty-eight') { out.push({...w, w: '1948' + tail(nx.w), t1: nx.t1}); i++; continue; }
    if (n(w.w) === 'twenty' && nx && n(nx.w) === 'twenty-two') { out.push({...w, w: '2022' + tail(nx.w), t1: nx.t1}); i++; continue; }
    if (n(w.w) === 'i' && nx && n(nx.w) === 'd') { out.push({...w, w: 'ID,', t1: nx.t1}); i++; continue; }
    if (n(w.w) === 'first') { out.push({...w, w: '1,'}); continue; }
    out.push(w);
  }
  return out;
};
const capWords = merge(timing.words);

export const SomVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.6}} map={{hook: Hook, hook2: Hook2, date: DateS, noid: NoId, poison: Poison, pocket: Pocket, scrap: Scrap, words: Words, book: Book, car: Car, code: Code, code1: Code1, code2: Code2, dna: Dna, dna2: Dna2, official: Official, why: Why, payoff: Payoff}} xfade={6} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 68%, rgba(10,7,4,0.82) 73%, rgba(10,7,4,0.82) 85%, rgba(0,0,0,0) 92%)'}} />
    <Captions words={capWords} top={1440} active={C.ivory} inactive="#a39a8a" maxWords={4} emph={['dead', 'label', 'poison', 'pocket', 'tamam', 'shud', 'finished', 'rubaiyat', 'nurses', 'five', 'nobody', 'dna', 'carl', 'webb', 'confirmed', 'adelaide']} emphColor={C.amber}
      style={{fontFamily: 'Garamond', fontWeight: 700, fontSize: 80, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 22px rgba(0,0,0,0.95)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const somFrames = Math.ceil((timing.duration + 0.6) * FPS);
