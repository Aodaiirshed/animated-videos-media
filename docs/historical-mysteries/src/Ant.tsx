import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, Word} from './lib';
import T from '../public/audio/ant_scenes.json';

// hm-antikythera — MYSTERY arm (6 Dec 2026). The Antikythera mechanism: found 1901, gears seen 1902,
// X-ray/CT inscriptions, eclipses/Moon/planets/Olympics, 1,000-year gap, maker unknown,
// 2025 jamming model (preprint, not yet peer-reviewed), corrosion caveat, "did it ever work?".
// New scenes for this story; Title/Tag/Stamp helpers follow Som.tsx / Roa.tsx.
const timing = T as unknown as Timing;
const C = {bg: '#07090a', amber: '#e0a84a', fire: '#ff9a3c', ice: '#a9d3ea', ivory: '#efe6d2', blood: '#b3261e', fog: '#8a8478', gold: '#d8b25a', ink: '#1a120a', paper: '#e8dcc0', sea: '#0d3440', verd: '#5f8a6c', bronze: '#a8743a', crust: '#3e5644'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const GREEK = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ';

// ───────────── helpers ─────────────
const Title: React.FC<{text: string; sub?: string; y: number; f: number; inF?: number; color?: string; size?: number; band?: boolean}> = ({text, sub, y, f, inF = 0, color = C.ivory, size = 92, band = false}) => (
  <div style={{position: 'absolute', top: y, left: band ? 40 : 60, right: band ? 40 : 60, padding: band ? '18px 10px' : 0, background: band ? 'rgba(8,7,5,0.82)' : undefined, textAlign: 'center', opacity: lerp(f, [inF, inF + 8], [0, 1]), letterSpacing: lerp(f, [inF, inF + 30], [14, 4])}}>
    {sub && <div style={{fontFamily: 'Cinzel', fontSize: 34, color: C.amber, letterSpacing: 8, marginBottom: 12, textShadow: '0 3px 12px #000'}}>{sub}</div>}
    <div style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: size, color, lineHeight: 1.05, textShadow: '0 6px 30px rgba(0,0,0,0.95)'}}>{text}</div>
  </div>
);

const Tag: React.FC<{text: string; f: number; inF?: number; x?: number; y?: number; color?: string; right?: boolean}> = ({text, f, inF = 0, x = 70, y = 1150, color = C.ivory, right}) => (
  <div style={{position: 'absolute', left: right ? undefined : x, right: right ? x : undefined, top: y, fontFamily: 'Cinzel', fontSize: 36, letterSpacing: 4, color, background: 'rgba(8,7,5,0.8)', border: `2px solid ${color}66`, padding: '6px 16px', opacity: lerp(f, [inF, inF + 8], [0, 0.96]), whiteSpace: 'nowrap'}}>{text}</div>
);

const Stamp: React.FC<{text: string; f: number; at: number; x: number; y: number; size?: number; rot?: number; color?: string}> = ({text, f, at, x, y, size = 96, rot = -10, color = C.blood}) => {
  const s = lerp(f, [at - 2, at + 4], [0, 1]);
  return (
    <div style={{position: 'absolute', left: x, top: y, border: `9px solid ${color}`, color, fontFamily: 'Cinzel', fontWeight: 900, fontSize: size, padding: '0 24px', rotate: `${rot}deg`, opacity: s * 0.94, scale: String(interpolate(s, [0, 1], [2.1, 1])), background: 'rgba(15,8,4,0.5)', whiteSpace: 'nowrap'}}>{text}</div>
  );
};

/** Triangular-toothed gear outline (the real gears had neat triangular teeth). */
const gearPath = (n: number, r: number, depth: number) => {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const a2 = a + Math.PI / n;
    const p1 = [Math.cos(a) * (r - depth), Math.sin(a) * (r - depth)];
    const p2 = [Math.cos(a2) * r, Math.sin(a2) * r];
    d += `${i ? 'L' : 'M'}${p1[0].toFixed(1)} ${p1[1].toFixed(1)} L${p2[0].toFixed(1)} ${p2[1].toFixed(1)} `;
  }
  return d + 'Z';
};

const Gear: React.FC<{x: number; y: number; r: number; n: number; rot: number; color?: string; stroke?: string; spokes?: number; o?: number; glow?: number}> = ({x, y, r, n, rot, color = C.bronze, stroke = '#e8c080', spokes = 4, o = 1, glow = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`} opacity={o} style={{filter: glow ? `drop-shadow(0 0 ${glow}px ${C.amber})` : undefined}}>
    <path d={gearPath(n, r, Math.max(6, r * 0.09))} fill={color} stroke={stroke} strokeWidth={2} strokeOpacity={0.6} />
    <circle r={r * 0.78} fill="none" stroke="#2a1a0c" strokeWidth={3} opacity={0.5} />
    {new Array(spokes).fill(0).map((_, i) => {
      const a = (i / spokes) * Math.PI * 2 + Math.PI / 4;
      return <circle key={i} cx={Math.cos(a) * r * 0.46} cy={Math.sin(a) * r * 0.46} r={r * 0.22} fill="#140c06" opacity={0.85} />;
    })}
    <circle r={r * 0.12} fill="#2a1a0c" stroke={stroke} strokeWidth={2} />
  </g>
);

/** Irregular corroded bronze lump with gear arcs showing through the crust. */
const Lump: React.FC<{x: number; y: number; s?: number; f: number; id: string; glint?: number; rot?: number; inner?: number}> = ({x, y, s = 1, f, id, glint = 1, rot = 0, inner = 0}) => {
  const pts = new Array(22).fill(0).map((_, i) => {
    const a = (i / 22) * Math.PI * 2;
    const rr = 300 + (random(`lump-${i}`) - 0.5) * 90 + Math.sin(i * 1.7) * 20;
    return [Math.cos(a) * rr * 1.05, Math.sin(a) * rr * 0.85];
  });
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') + 'Z';
  const sweep = (f * 3) % 900 - 450;
  return (
    <g transform={`translate(${x},${y}) scale(${s}) rotate(${rot})`}>
      <defs>
        <clipPath id={`lc-${id}`}><path d={d} /></clipPath>
        <radialGradient id={`lg-${id}`} cx="40%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#7fa184" />
          <stop offset="45%" stopColor={C.crust} />
          <stop offset="100%" stopColor="#141a14" />
        </radialGradient>
      </defs>
      <path d={d} fill={`url(#lg-${id})`} stroke="#0b0f0b" strokeWidth={6} />
      <g clipPath={`url(#lc-${id})`}>
        {/* crust speckle */}
        {new Array(70).fill(0).map((_, i) => (
          <circle key={i} cx={(random(`sp-${i}`) - 0.5) * 640} cy={(random(`sq-${i}`) - 0.5) * 520} r={4 + random(`sr-${i}`) * 16} fill={random(`sc-${i}`) > 0.5 ? '#8fb394' : '#22301f'} opacity={0.35} />
        ))}
        {/* gear arcs embedded */}
        <g opacity={0.55 + 0.45 * inner}>
          <Gear x={-40} y={10} r={190} n={60} rot={inner * 30} color="#6e5a34" stroke="#d8b070" spokes={4} />
          <Gear x={170} y={-130} r={70} n={20} rot={-inner * 80} color="#6e5a34" stroke="#d8b070" spokes={3} />
        </g>
        {/* crust over the gears, thinning with `inner` */}
        <path d={d} fill={C.crust} opacity={0.55 * (1 - inner)} />
        {/* specular glint sweep */}
        <rect x={sweep} y={-400} width={60} height={800} fill="#fff6d8" opacity={0.12 * glint} transform="rotate(20)" />
      </g>
    </g>
  );
};

/** Underwater light: caustics + god rays + bubbles. */
const Sea: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#1f6c7a 0%,#0f4250 35%,#08242c 70%,#050f12 100%)'}} />
    {new Array(5).fill(0).map((_, i) => (
      <div key={i} style={{position: 'absolute', left: 100 + i * 200 + Math.sin(f / 30 + i) * 40, top: -200, width: 120, height: 1700, transformOrigin: '50% 0%', rotate: `${-12 + i * 5}deg`, background: 'linear-gradient(180deg, rgba(190,240,240,0.28), rgba(190,240,240,0))', filter: 'blur(14px)', opacity: 0.6 + 0.4 * Math.sin(f / 20 + i * 2)}} />
    ))}
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.25}}>
      {new Array(14).fill(0).map((_, i) => {
        const y = 1450 + i * 34;
        let d = `M0 ${y}`;
        for (let x = 0; x <= W; x += 60) d += ` Q${x + 30} ${y + Math.sin(x / 90 + f / 12 + i) * 14} ${x + 60} ${y}`;
        return <path key={i} d={d} stroke="#9fe0e0" strokeWidth={2} fill="none" />;
      })}
    </svg>
    {/* seabed */}
    <div style={{position: 'absolute', left: 0, top: 1380, width: W, height: 540, background: 'linear-gradient(180deg,#3a3a2a,#141410)', borderRadius: '50% 50% 0 0 / 60px 60px 0 0'}} />
  </AbsoluteFill>
);

const Bubbles: React.FC<{f: number; x?: number; n?: number}> = ({f, x = 540, n = 18}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    {new Array(n).fill(0).map((_, i) => {
      const sp = 3 + random(`b${i}`) * 5;
      const y = 1500 - ((f * sp + random(`bo${i}`) * 1500) % 1600);
      const bx = x + (random(`bx${i}`) - 0.5) * 500 + Math.sin(f / 8 + i) * 12;
      return <circle key={i} cx={bx} cy={y} r={4 + random(`br${i}`) * 12} fill="none" stroke="#d8f4f4" strokeWidth={2} opacity={0.6} />;
    })}
  </svg>
);

const Lamp: React.FC<{f: number; cx?: number; cy?: number; tone?: string}> = ({f, cx = 50, cy = 40, tone = '#8a5a26'}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at ${cx}% ${cy}%, ${tone} 0%, #24180c ${34 + 3 * Math.sin(f / 18)}%, #080605 78%)`}} />
);

const Dust: React.FC<{n?: number; seed?: string}> = ({n = 40, seed = 'd'}) => <Particles n={n} color="#e8cfa0" seed={seed} size={[2, 4]} speed={0.3} opacity={0.45} />;

/** Diver silhouette (no face). */
const Diver: React.FC<{x: number; y: number; reach: number; s?: number}> = ({x, y, reach, s = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
    <g transform={`translate(${x},${y}) scale(${s}) rotate(-25)`} fill="#071418">
      <ellipse cx={0} cy={0} rx={70} ry={64} />
      <circle cx={0} cy={0} r={40} fill="#1d4650" opacity={0.6} />
      <path d="M-50 40 L60 40 L80 330 L-70 330 Z" />
      <path d={`M40 90 L${150 + reach * 160} ${170 + reach * 90} L${160 + reach * 160} ${205 + reach * 90} L30 140 Z`} />
      <path d="M-40 320 L-90 560 L-50 570 L0 330 Z" />
      <path d="M40 320 L60 560 L100 560 L70 320 Z" />
    </g>
  </svg>
);

// ───────────── scenes ─────────────
// 0.15 "Divers pulled this from a Greek shipwreck." — frame 0: seabed, diver torch on a corroded lump, gear arc glinting, bubbles rising
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const lift = lerp(f, [20, d], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.12} to={1.02} y={[20, -20]}>
        <Sea f={f} />
        {/* amphora + timber of the wreck in the background */}
        <svg width={W} height={H} style={{position: 'absolute', opacity: 0.6}}>
          <path d="M60 1420 L420 1300 L440 1330 L80 1450 Z" fill="#1a1410" />
          <path d="M700 1330 L1050 1390 L1040 1420 L690 1360 Z" fill="#1a1410" />
          <g transform="translate(880,1290) rotate(-60)" fill="#4a2e20"><ellipse rx={40} ry={90} /><rect x={-14} y={-130} width={28} height={50} /></g>
        </svg>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <Lump x={560} y={1120 - lift * 120} s={0.75} f={f + 30} id="h" glint={1.4} inner={0.15} />
        </svg>
        <Diver x={180} y={760} reach={0.4 + 0.3 * Math.sin(f / 12)} s={0.9} />
        {/* torch beam */}
        <div style={{position: 'absolute', left: 360, top: 900, width: 700, height: 240, transformOrigin: '0% 50%', rotate: `${38 + Math.sin(f / 14) * 6}deg`, background: 'linear-gradient(90deg, rgba(255,240,200,0.6), rgba(255,240,200,0))', clipPath: 'polygon(0 45%, 100% 0, 100% 100%, 0 55%)', filter: 'blur(18px)'}} />
        <Bubbles f={f} x={300} />
      </Cam>
      <Particles n={35} color="#cfeeee" seed="h0" size={[2, 4]} speed={0.3} dir={[0.2, -1]} opacity={0.5} />
      <Tag text="ANTIKYTHERA · 1901" f={f} inF={-8} x={70} y={330} color={C.amber} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

// 2.27 "It's a two-thousand-year-old computer." — X-ray sweep across the lump reveals the gear train inside (signature)
const Hook2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const comp = wf('hook2', 'computer.');
  const scan = lerp(f, [0, comp + 4], [0, 1], inOut);
  const sx = -80 + scan * 1240;
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.08}>
        <Lamp f={f} tone="#3a4a40" cy={45} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <Lump x={540} y={860} s={1.2} f={f} id="h2" glint={0.6} />
        </svg>
        {/* x-ray view clipped to the left of the scan line */}
        <div style={{position: 'absolute', left: 0, top: 0, width: Math.max(0, sx), height: H, overflow: 'hidden'}}>
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #2a3a44 0%, #0a1014 70%)'}} />
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <g opacity={0.9}>
              <Gear x={470} y={880} r={230} n={72} rot={f * 0.6} color="rgba(169,211,234,0.25)" stroke={C.ice} spokes={4} />
              <Gear x={760} y={640} r={95} n={24} rot={-f * 1.8} color="rgba(169,211,234,0.25)" stroke={C.ice} spokes={3} />
              <Gear x={780} y={1080} r={70} n={18} rot={-f * 2.4} color="rgba(169,211,234,0.25)" stroke={C.ice} spokes={3} />
              <Gear x={260} y={600} r={60} n={15} rot={-f * 2.9} color="rgba(169,211,234,0.25)" stroke={C.ice} spokes={3} />
            </g>
          </svg>
        </div>
        <div style={{position: 'absolute', left: sx - 6, top: 0, width: 12, height: H, background: C.ice, boxShadow: `0 0 40px 12px ${C.ice}`, opacity: scan < 1 ? 0.9 : 0}} />
      </Cam>
      <Tag text="OVER 2,000 YEARS OLD" f={f} inF={0} x={70} y={330} color={C.amber} />
      <Stamp text="ANALOG COMPUTER" f={f} at={comp} x={110} y={1180} size={74} rot={-6} color={C.amber} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 4.82 "A year later, someone spotted gear teeth inside." — museum case; a magnifying glass slides across the fragment and catches a row of teeth
const Spot: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const te = wf('gears', 'teeth');
  const mx = lerp(f, [0, te], [220, 600], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.06} to={1.0} x={[-20, 20]}>
        <Lamp f={f} tone="#7a5a34" cy={30} />
        {/* glass case */}
        <div style={{position: 'absolute', left: 80, top: 520, width: 920, height: 760, border: '6px solid rgba(220,230,230,0.35)', background: 'linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0) 40%)'}} />
        <div style={{position: 'absolute', left: 80, top: 1230, width: 920, height: 120, background: '#2a1a0e', boxShadow: '0 -8px 20px #000'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <Lump x={540} y={950} s={0.85} f={f} id="sp" glint={0.8} inner={0.35} rot={-8} />
        </svg>
        {/* magnifier: shows a clean gear-tooth row */}
        <div style={{position: 'absolute', left: mx - 170, top: 760, width: 340, height: 340, borderRadius: '50%', overflow: 'hidden', border: '16px solid #3a2a18', boxShadow: '0 20px 40px #000, inset 0 0 40px rgba(255,255,255,0.3)'}}>
          <AbsoluteFill style={{background: '#4a5a40'}} />
          <svg width={340} height={340} style={{position: 'absolute'}}>
            <Gear x={170} y={420} r={300} n={70} rot={f * 0.3 + 2} color={C.bronze} stroke="#ffe0a0" glow={lerp(f, [te - 4, te + 6], [0, 18])} />
          </svg>
        </div>
        <div style={{position: 'absolute', left: mx + 110, top: 1060, width: 50, height: 260, background: '#3a2a18', rotate: '-35deg', transformOrigin: '50% 0%'}} />
      </Cam>
      <Tag text="ATHENS MUSEUM · 1902" f={f} inF={0} x={70} y={330} color={C.amber} />
      <Tag text="GEAR TEETH" f={f} inF={te} x={70} y={430} color={C.ivory} right />
      <Dust seed="g1" />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 7.65 "Eighty-two fragments. About thirty bronze gears." — fragments fly into a grid with a counter to 82; then gears lift out, counter 30
const Frags: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const th = wf('frags', 'thirty');
  const n82 = Math.round(lerp(f, [0, th - 10], [0, 82]));
  const n30 = Math.round(lerp(f, [th - 2, th + 18], [0, 30]));
  const g = lerp(f, [th - 4, th + 14], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.06}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #3a2e22 0%, #0c0906 75%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {new Array(82).fill(0).map((_, i) => {
            const col = i % 9, row = Math.floor(i / 9);
            const tx = 120 + col * 105, ty = 560 + row * 90;
            const t = lerp(f, [i * 0.35, i * 0.35 + 10], [0, 1]);
            const sx = 540 + (random(`fx${i}`) - 0.5) * 1400, sy = -200 - random(`fy${i}`) * 400;
            const x = interpolate(t, [0, 1], [sx, tx]), y = interpolate(t, [0, 1], [sy, ty]);
            const r = 14 + random(`fr${i}`) * 26;
            return <path key={i} d={`M${x - r} ${y} L${x - r * 0.3} ${y - r * 0.8} L${x + r} ${y - r * 0.4} L${x + r * 0.7} ${y + r * 0.7} L${x - r * 0.4} ${y + r} Z`} fill={random(`fc${i}`) > 0.5 ? C.crust : '#5a6a48'} stroke="#0b0f0b" strokeWidth={2} opacity={(1 - g * 0.75) * (t > 0 ? 1 : 0)} />;
          })}
          {new Array(30).fill(0).map((_, i) => {
            const col = i % 6, row = Math.floor(i / 6);
            const r = 34 + random(`gr${i}`) * 22;
            return <Gear key={i} x={150 + col * 156} y={600 + row * 150 + (1 - g) * 80} r={r} n={12 + Math.floor(random(`gn${i}`) * 20)} rot={f * (i % 2 ? 2 : -2)} color={C.bronze} spokes={3} o={g * (i < n30 ? 1 : 0.15)} />;
          })}
        </svg>
      </Cam>
      <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', fontFamily: 'Cinzel', fontWeight: 900, fontSize: 130, color: C.ivory, textShadow: '0 6px 30px #000'}}>{g < 0.5 ? n82 : n30}</div>
      <div style={{position: 'absolute', top: 460, width: '100%', textAlign: 'center', fontFamily: 'Cinzel', fontSize: 44, letterSpacing: 8, color: C.amber}}>{g < 0.5 ? 'FRAGMENTS' : 'BRONZE GEARS'}</div>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 10.87 "Then X-ray scans looked deep inside," — a CT ring rotates around a fragment; slices stack up
const Scan: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.12} rot={[0, -2]}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #1c2a30 0%, #06090a 70%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <Lump x={540} y={880} s={0.7} f={f} id="sc" glint={0.4} inner={0.5} />
          {/* rotating scanner ring */}
          <g transform={`translate(540,880) rotate(${f * 4})`}>
            <circle r={380} fill="none" stroke="#5a6a70" strokeWidth={40} />
            <circle r={380} fill="none" stroke={C.ice} strokeWidth={4} strokeDasharray="30 22" opacity={0.7} />
            <rect x={-30} y={-420} width={60} height={80} fill={C.ice} opacity={0.9} />
            <path d="M0 -340 L-160 300 L160 300 Z" fill={C.ice} opacity={0.12} />
          </g>
          {/* slice stack */}
          {new Array(8).fill(0).map((_, i) => (
            <ellipse key={i} cx={540} cy={1380 + i * 22} rx={260} ry={34} fill="none" stroke={C.ice} strokeWidth={2} opacity={lerp(f, [i * 5, i * 5 + 6], [0, 0.7])} />
          ))}
        </svg>
      </Cam>
      <Tag text="X-RAY · CT SCANS" f={f} inF={0} x={70} y={330} color={C.ice} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 13.21 "and revealed hidden writing on its covers." — Greek letters surface out of the dark bronze, line by line (illustrative)
const Letters: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hw = wf('scan2', 'writing');
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.12} to={1.0} x={[30, -30]}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #32402e 0%, #10160f 70%)'}} />
        <svg width={W} height={H} style={{position: 'absolute', opacity: 0.4}}>
          {new Array(60).fill(0).map((_, i) => <circle key={i} cx={random(`lx${i}`) * W} cy={random(`ly${i}`) * H} r={6 + random(`lr${i}`) * 20} fill="#7fa184" opacity={0.25} />)}
        </svg>
        {new Array(7).fill(0).map((_, row) => {
          const txt = new Array(13).fill(0).map((_, k) => GREEK[Math.floor(random(`g${row}-${k}`) * GREEK.length)]).join('');
          const o = lerp(f, [hw - 14 + row * 3, hw - 4 + row * 3], [0, 1]);
          return <div key={row} style={{position: 'absolute', left: 90, top: 560 + row * 100, fontFamily: 'Garamond', fontSize: 74, letterSpacing: 14, color: C.ice, opacity: o, textShadow: `0 0 ${18 * o}px ${C.ice}`}}>{txt}</div>;
        })}
      </Cam>
      <Tag text="HIDDEN INSCRIPTIONS" f={f} inF={hw - 4} x={70} y={330} color={C.ice} />
      <Tag text="ILLUSTRATIVE" f={f} inF={0} x={70} y={1300} color={C.fog} right />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Reconstructed box (illustrative): wooden case, front dial, crank. */
const Box: React.FC<{f: number; turn: number; children?: React.ReactNode}> = ({turn, children}) => (
  <>
    <div style={{position: 'absolute', left: 170, top: 470, width: 740, height: 900, background: 'linear-gradient(160deg,#6a4426,#3a2212)', borderRadius: 16, boxShadow: '0 40px 90px #000', border: '6px solid #2a160a'}} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      {children}
      {/* crank on the right side */}
      <g transform={`translate(930,920) rotate(${turn})`}>
        <rect x={-10} y={-10} width={130} height={20} rx={8} fill="#c89a5a" />
        <circle cx={120} cy={0} r={22} fill="#8a5a2a" stroke="#e0b070" strokeWidth={3} />
        <circle r={20} fill="#5a3a1a" />
      </g>
    </svg>
  </>
);

// 15.38 "Turn a crank, and it predicted eclipses," — crank turns, pointer sweeps; the Moon slides over the Sun → eclipse corona
const Crank: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ec = wf('crank', 'eclipses,');
  const turn = f * 9;
  const cover = lerp(f, [ec - 16, ec + 4], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.04} to={1.0}>
        <Lamp f={f} tone="#7a5030" cy={40} />
        <Box f={f} turn={turn}>
          <circle cx={540} cy={920} r={300} fill="#2a1a0e" stroke={C.gold} strokeWidth={6} />
          {new Array(36).fill(0).map((_, i) => <line key={i} x1={540} y1={630} x2={540} y2={650} transform={`rotate(${i * 10},540,920)`} stroke={C.gold} strokeWidth={3} />)}
          {/* sun + moon disc */}
          <circle cx={540} cy={920} r={120} fill="#ffcf6a" style={{filter: `drop-shadow(0 0 ${20 + cover * 40}px #ffcf6a)`}} />
          <circle cx={540 + (1 - cover) * 260} cy={920 - (1 - cover) * 40} r={118} fill="#0c0805" />
          <line x1={540} y1={920} x2={540} y2={650} stroke={C.ivory} strokeWidth={6} transform={`rotate(${turn * 0.25},540,920)`} />
        </Box>
      </Cam>
      <Tag text="RECONSTRUCTION · ILLUSTRATIVE" f={f} inF={0} x={70} y={330} color={C.fog} />
      <Stamp text="ECLIPSE" f={f} at={ec + 2} x={300} y={1240} size={84} rot={-5} color={C.amber} />
      <Dust seed="c1" />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 18.01 "tracked the Moon's phases, the planets, even the Olympic Games." — Moon-phase ball turns; planet rings orbit; then a dial labelled OLYMPICS
const Dials: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pl = wf('crank2', 'planets,');
  const ol = wf('crank2', 'Olympic');
  const ph = (f / 40) % 1;
  const swap = lerp(f, [ol - 12, ol - 2], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.08} x={[0, -20]}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #2e2218 0%, #080605 75%)'}} />
        <svg width={W} height={H} style={{position: 'absolute', opacity: 1 - swap}}>
          {/* planet rings */}
          {[150, 210, 270, 330, 390].map((r, i) => (
            <g key={i} opacity={lerp(f, [pl - 12 + i * 2, pl - 4 + i * 2], [0, 1])}>
              <circle cx={540} cy={900} r={r} fill="none" stroke={C.gold} strokeWidth={2} opacity={0.5} />
              <circle cx={540 + Math.cos(f / (12 + i * 6) + i) * r} cy={900 + Math.sin(f / (12 + i * 6) + i) * r} r={14} fill={[C.ice, C.amber, C.fire, '#d8c088', C.ivory][i]} />
            </g>
          ))}
          {/* moon phase ball: lit disc with a dark disc sliding across it (clipped) */}
          <defs><clipPath id="mb"><circle cx={540} cy={900} r={90} /></clipPath></defs>
          <circle cx={540} cy={900} r={96} fill="#0c0c0c" stroke={C.gold} strokeWidth={6} />
          <g clipPath="url(#mb)">
            <circle cx={540} cy={900} r={90} fill="#d8dde0" />
            <circle cx={540 + (ph * 2 - 1) * 190} cy={900} r={92} fill="#0c0c0c" />
          </g>
        </svg>
        <svg width={W} height={H} style={{position: 'absolute', opacity: swap}}>
          <circle cx={540} cy={900} r={330} fill="#2a1a0e" stroke={C.gold} strokeWidth={6} />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M540 900 L${540 + Math.cos((i * 90 - 90) * Math.PI / 180) * 330} ${900 + Math.sin((i * 90 - 90) * Math.PI / 180) * 330}`} stroke={C.gold} strokeWidth={3} />
          ))}
          {['YEAR 1', 'YEAR 2', 'YEAR 3', 'YEAR 4'].map((t, i) => (
            <text key={t} x={540 + Math.cos((i * 90 - 45) * Math.PI / 180) * 200} y={910 + Math.sin((i * 90 - 45) * Math.PI / 180) * 200} textAnchor="middle" fontFamily="Cinzel" fontSize={38} fill={C.ivory}>{t}</text>
          ))}
          <line x1={540} y1={900} x2={540} y2={600} stroke={C.fire} strokeWidth={8} transform={`rotate(${lerp(f, [ol, d], [-40, 50], inOut)},540,900)`} />
          <circle cx={540} cy={900} r={18} fill={C.fire} />
        </svg>
      </Cam>
      <Tag text="MOON · PLANETS" f={f} inF={0} x={70} y={330} color={C.amber} />
      <Title text="OLYMPIC GAMES" sub="4-YEAR DIAL" y={1140} f={f} inF={ol} size={78} color={C.amber} band />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 21.69 "Nothing this complex appears again for over a thousand years." — a timeline runs right through foggy empty centuries
const Gap: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const run = lerp(f, [4, d - 10], [0, 1], inOut);
  const ty = wf('gap', 'thousand');
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#14110e,#0a0806)'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 2400, height: H, translate: `${-run * 1300}px 0`}}>
        <div style={{position: 'absolute', left: 0, top: 960, width: 2400, height: 6, background: C.amber, opacity: 0.8}} />
        {new Array(24).fill(0).map((_, i) => <div key={i} style={{position: 'absolute', left: 200 + i * 90, top: 940, width: 4, height: 46, background: C.amber, opacity: 0.6}} />)}
        <div style={{position: 'absolute', left: 200, top: 1020, fontFamily: 'Cinzel', fontSize: 50, color: C.ivory}}>2ND C. BC</div>
        {['200 AD', '500 AD', '800 AD', '1100 AD'].map((t, i) => (
          <div key={t} style={{position: 'absolute', left: 620 + i * 400, top: 1020, fontFamily: 'Cinzel', fontSize: 50, color: C.fog}}>{t}</div>
        ))}
      </div>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Gear x={250 - run * 160} y={760} r={130} n={40} rot={f * 2} color={C.bronze} spokes={4} glow={14} o={lerp(run, [0.5, 1], [1, 0.35])} />
        <Gear x={1100 - run * 200} y={1250} r={90} n={28} rot={-f * 2} color="#3a2a18" spokes={3} o={0.4} />
      </svg>
      <div style={{position: 'absolute', top: 1180, width: '100%', textAlign: 'center', fontFamily: 'Garamond', fontStyle: 'italic', fontSize: 52, color: C.fog, opacity: lerp(run, [0.3, 0.5], [0, 1])}}>…nothing…</div>
      <Particles n={60} color="#9a9488" seed="fog" size={[30, 80]} speed={0.4} dir={[-1, 0]} opacity={0.12} blur={20} />
      <Title text={ty - 4 < f ? "1,000+ YEARS" : "AHEAD OF ITS TIME"} sub="NOTHING THIS COMPLEX" y={330} f={f} inF={0} size={ty - 4 < f ? 110 : 76} color={C.amber} band />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

// 25.06 "Who built it? One theory says Archimedes. Nobody knows for sure." — fire-lit workshop, a craftsman silhouette at the bench; ARCHIMEDES? THEORY → MAKER UNKNOWN
const Who: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ar = wf('who', 'Archimedes.');
  const nb = wf('who', 'Nobody');
  const hammer = Math.max(0, Math.sin(f / 4)) * 30;
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.1} to={1.0} x={[-30, 10]}>
        <AbsoluteFill style={{background: `radial-gradient(ellipse at 30% 60%, #a8541c ${8 + 3 * Math.sin(f / 5)}%, #3a1c0c 40%, #0a0604 80%)`}} />
        {/* bench */}
        <div style={{position: 'absolute', left: 0, top: 1250, width: W, height: 70, background: '#2a160a', boxShadow: '0 -6px 30px rgba(255,140,60,0.25)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <Gear x={760} y={1180} r={80} n={30} rot={0} color={C.bronze} glow={8} />
          <Gear x={900} y={1210} r={40} n={14} rot={10} color={C.bronze} />
          {/* craftsman silhouette (illustrative, no face) */}
          <g transform="translate(460,1250)" fill="#0b0604">
            <circle cx={0} cy={-520} r={58} />
            <path d="M-110 -450 C-80 -470 80 -470 110 -450 L150 0 L-150 0 Z" />
            <path d={`M90 -400 L${300} ${-260 - hammer} L${310} ${-230 - hammer} L80 -360 Z`} />
            <rect x={290} y={-300 - hammer} width={24} height={70} transform={`rotate(-20 ${300} ${-270 - hammer})`} />
          </g>
        </svg>
      </Cam>
      <Embers n={30} />
      <Title text="ARCHIMEDES?" y={300} f={f} inF={ar - 6} size={96} color={C.amber} band />
      <Stamp text="THEORY" f={f} at={ar + 4} x={600} y={470} size={56} rot={8} color={C.amber} />
      <Stamp text="MAKER UNKNOWN" f={f} at={nb + 2} x={120} y={1120} size={70} rot={-5} />
      <Tag text="ILLUSTRATIVE" f={f} inF={0} x={70} y={560} color={C.fog} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
const Embers: React.FC<{n?: number}> = ({n = 30}) => <Particles n={n} color={C.fire} seed="emb" size={[2, 5]} speed={0.8} dir={[0.1, -1]} opacity={0.7} />;

// 28.59 "Then a 2025 computer model, not yet peer-reviewed," — amber blueprint of the gear train is drawn line by line on dark parchment
const Model: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const draw = lerp(f, [0, d - 10], [0, 1], inOut);
  const pr = wf('twist', 'peer-reviewed,');
  const nt = wf('twist', 'not');
  const punch = lerp(f, [nt - 2, nt + 3], [0, 1]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{scale: String(1 + 0.45 * punch), transformOrigin: '42% 46%', filter: `sepia(${punch * 0.3}) brightness(${1 + 0.25 * punch})`}}>
      <Cam d={d} from={1.0} to={1.1} rot={[-1, 1]}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #2a2418 0%, #0c0a07 75%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {new Array(20).fill(0).map((_, i) => <line key={i} x1={0} y1={480 + i * 50} x2={W} y2={480 + i * 50} stroke={C.amber} strokeWidth={1} opacity={0.08} />)}
          {[[420, 860, 220, 64], [700, 640, 110, 32], [720, 1100, 90, 26], [260, 600, 80, 24]].map(([x, y, r, n], i) => (
            <g key={i}>
              <path d={gearPath(n, r, r * 0.09)} transform={`translate(${x},${y}) rotate(${f * (i % 2 ? -1.5 : 1)})`} fill="none" stroke={C.amber} strokeWidth={3} strokeDasharray={4000} strokeDashoffset={4000 * (1 - lerp(draw, [i * 0.15, i * 0.15 + 0.5], [0, 1]))} />
              <circle cx={x} cy={y} r={8} fill={C.amber} opacity={draw} />
            </g>
          ))}
        </svg>
      </Cam>
      </AbsoluteFill>
      <Tag text="2025 · COMPUTER MODEL" f={f} inF={0} x={70} y={330} color={C.amber} />
      <Stamp text="NOT YET PEER-REVIEWED" f={f} at={pr} x={70} y={1150} size={56} rot={-4} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 32.31 "suggested its gears would jam after cranking just four months ahead." — two triangular-toothed gears mesh, a month counter ticks 1→4, then they lock; JAMMED
const Jam: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const jam = wf('twist2', 'jam');
  const fo = wf('twist2', 'four');
  const stop = fo + 8;
  const t = Math.min(f, stop);
  const shake = f > stop ? Math.sin(f * 2.2) * lerp(f, [stop, stop + 20], [6, 0]) : 0;
  const month = Math.min(4, Math.max(1, Math.floor(lerp(f, [4, stop - 2], [1, 4.0]))));
  const cut = f > stop ? 1.35 : [1.0, 1.0, 1.22, 1.0, 1.22][month];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{scale: String(cut), transformOrigin: '58% 47%'}}>
      <Cam d={d} from={1.15} to={1.02}>
        <Lamp f={f} tone="#6a4a26" cy={45} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform={`translate(${shake},0)`}>
            <Gear x={400} y={900} r={240} n={40} rot={t * 2.4} color={C.bronze} spokes={4} />
            <Gear x={400 + 240 + 110 - 14} y={900} r={130} n={22} rot={-t * 2.4 * 40 / 22 + 360 / 44} color="#8a6030" spokes={3} />
          </g>
          {f > stop && <circle cx={626} cy={900} r={lerp(f, [stop, stop + 10], [0, 60])} fill="none" stroke={C.blood} strokeWidth={6} opacity={lerp(f, [stop, stop + 20], [1, 0.3])} />}
        </svg>
      </Cam>
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', fontFamily: 'Cinzel', fontWeight: 900, fontSize: 100, color: C.ivory, textShadow: '0 6px 30px #000'}}>MONTH {month}</div>
      <Tag text="SIMULATION · ILLUSTRATIVE" f={f} inF={0} x={70} y={460} color={C.fog} />
      <Stamp text="JAMMED?" f={f} at={Math.max(jam, stop)} x={300} y={1220} size={96} rot={-7} />
      <Dust seed="j1" />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 36.27 "Unless corrosion has warped the parts we measured." — macro: green crust creeps over a gear while a caliper measures it, readings flicker
const Rust: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cr = wf('rust', 'corrosion');
  const creep = lerp(f, [cr - 6, d], [0.1, 1], inOut);
  const jaw = 260 + Math.sin(f / 6) * 8 * creep;
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.1} x={[20, -20]}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #3a2e22 0%, #0a0806 75%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <clipPath id="rg"><path d={gearPath(36, 280, 26)} transform="translate(540,900)" /></clipPath>
          </defs>
          <Gear x={540} y={900} r={280} n={36} rot={0} color={C.bronze} spokes={4} />
          <g clipPath="url(#rg)">
            {new Array(90).fill(0).map((_, i) => {
              const a = random(`ra${i}`) * Math.PI * 2, rr = random(`rr${i}`) * 300;
              const show = random(`rs${i}`) < creep;
              return show ? <circle key={i} cx={540 + Math.cos(a) * rr} cy={900 + Math.sin(a) * rr} r={14 + random(`rz${i}`) * 34} fill={random(`rc${i}`) > 0.5 ? C.verd : C.crust} opacity={0.85} /> : null;
            })}
          </g>
          {/* caliper */}
          <g transform="translate(540,520)">
            <rect x={-360} y={-20} width={720} height={40} fill="#c8ccd0" />
            <rect x={-300} y={-20} width={30} height={160} fill="#c8ccd0" />
            <rect x={-300 + jaw * 2 - 260} y={-20} width={30} height={160} fill="#c8ccd0" />
            {new Array(36).fill(0).map((_, i) => <line key={i} x1={-340 + i * 20} y1={-20} x2={-340 + i * 20} y2={i % 5 ? -6 : 4} stroke="#333" strokeWidth={2} />)}
          </g>
        </svg>
      </Cam>
      <div style={{position: 'absolute', top: 640, right: 70, fontFamily: 'monospace', fontSize: 48, color: C.ivory, background: 'rgba(8,7,5,0.8)', padding: '6px 14px'}}>{(41.2 + Math.sin(f / 5) * 0.8 * creep).toFixed(1)} mm ?</div>
      <Tag text="2,000 YEARS UNDER THE SEA" f={f} inF={0} x={70} y={330} color={C.amber} />
      <Stamp text="WARPED?" f={f} at={cr + 6} x={330} y={1240} size={90} rot={-6} color={C.amber} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 39.28 "So did this ancient computer ever actually work?" — back to the lump in the diver's torch (loops to frame 0); one gear glows through the crust
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.1}>
        <Sea f={f + 60} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <Lump x={540} y={1150} s={0.85} f={f} id="po" glint={1.5} inner={lerp(f, [0, d], [0.2, 0.9])} />
        </svg>
        <div style={{position: 'absolute', left: 300, top: 760, width: 700, height: 240, transformOrigin: '0% 50%', rotate: `${45 + Math.sin(f / 14) * 6}deg`, background: 'linear-gradient(90deg, rgba(255,240,200,0.55), rgba(255,240,200,0))', clipPath: 'polygon(0 45%, 100% 0, 100% 100%, 0 55%)', filter: 'blur(18px)'}} />
        <Bubbles f={f} x={540} n={14} />
      </Cam>
      <Title text="DID IT EVER WORK?" y={330} f={f} inF={2} size={86} color={C.amber} band />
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
    if (n(w.w) === 'twenty' && nx && n(nx.w) === 'twenty-five') { out.push({...w, w: '2025' + tail(nx.w), t1: nx.t1}); i++; continue; }
    if (n(w.w) === 'two-thousand-year-old') { out.push({...w, w: '2,000-year-old'}); continue; }
    if (n(w.w) === 'eighty-two') { out.push({...w, w: '82'}); continue; }
    if (n(w.w) === 'thirty') { out.push({...w, w: '30'}); continue; }
    out.push(w);
  }
  return out;
};
const capWords = merge(timing.words);

export const AntVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.5}} map={{hook: Hook, hook2: Hook2, gears: Spot, frags: Frags, scan: Scan, scan2: Letters, crank: Crank, crank2: Dials, gap: Gap, who: Who, twist: Model, twist2: Jam, rust: Rust, payoff: Payoff}} xfade={6} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 68%, rgba(8,7,5,0.82) 73%, rgba(8,7,5,0.82) 85%, rgba(0,0,0,0) 92%)'}} />
    <Captions words={capWords} top={1440} active={C.ivory} inactive="#a39a8a" maxWords={4} emph={['shipwreck', 'computer', 'teeth', '82', '30', 'x-ray', 'hidden', 'eclipses', 'olympic', 'thousand', 'archimedes', 'nobody', 'jam', 'four', 'corrosion', 'work']} emphColor={C.amber}
      style={{fontFamily: 'Garamond', fontWeight: 700, fontSize: 80, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 22px rgba(0,0,0,0.95)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const antFrames = Math.ceil((timing.duration + 0.5) * FPS);
