import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, Word} from './lib';
import T from '../public/audio/dya_scenes.json';

// hm-dyatlov — MYSTERY arm (8 Dec 2026). Dyatlov Pass, northern Urals, night of 1–2 Feb 1959.
// New scenes for this story. Title/Tag/Stamp follow Som.tsx; new helpers: NightSky, Ridges, Snow, TentShape, SlopeSection.
const timing = T as unknown as Timing;
const C = {bg: '#06080c', amber: '#e0a84a', fire: '#ff9a3c', ice: '#a9d3ea', ivory: '#efe6d2', blood: '#b3261e', fog: '#8a94a0', snow: '#e6eef4', night: '#0b1220', paper: '#e8dcc0', ink: '#1a120a', steel: '#5a6a7a'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));

// ───────────── helpers ─────────────
const Title: React.FC<{text: string; sub?: string; y: number; f: number; inF?: number; color?: string; size?: number; band?: boolean}> = ({text, sub, y, f, inF = 0, color = C.ivory, size = 92, band = false}) => (
  <div style={{position: 'absolute', top: y, left: band ? 40 : 60, right: band ? 40 : 60, padding: band ? '18px 10px' : 0, background: band ? 'rgba(6,8,12,0.8)' : undefined, textAlign: 'center', opacity: lerp(f, [inF, inF + 8], [0, 1]), letterSpacing: lerp(f, [inF, inF + 30], [14, 4])}}>
    {sub && <div style={{fontFamily: 'Cinzel', fontSize: 34, color: C.amber, letterSpacing: 8, marginBottom: 12, textShadow: '0 3px 12px #000'}}>{sub}</div>}
    <div style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: size, color, lineHeight: 1.05, textShadow: '0 6px 30px rgba(0,0,0,0.95)'}}>{text}</div>
  </div>
);

const Tag: React.FC<{text: string; f: number; inF?: number; x?: number; y?: number; color?: string; right?: boolean}> = ({text, f, inF = 0, x = 70, y = 1150, color = C.ivory, right}) => (
  <div style={{position: 'absolute', left: right ? undefined : x, right: right ? x : undefined, top: y, fontFamily: 'Cinzel', fontSize: 36, letterSpacing: 4, color, background: 'rgba(6,8,12,0.82)', border: `2px solid ${color}66`, padding: '6px 16px', opacity: lerp(f, [inF, inF + 8], [0, 0.96]), whiteSpace: 'nowrap'}}>{text}</div>
);

const Stamp: React.FC<{text: string; f: number; at: number; x: number; y: number; size?: number; rot?: number; color?: string}> = ({text, f, at, x, y, size = 96, rot = -10, color = C.blood}) => {
  const s = lerp(f, [at - 2, at + 4], [0, 1]);
  return (
    <div style={{position: 'absolute', left: x, top: y, border: `9px solid ${color}`, color, fontFamily: 'Cinzel', fontWeight: 900, fontSize: size, padding: '0 24px', rotate: `${rot}deg`, opacity: s * 0.94, scale: String(interpolate(s, [0, 1], [2.1, 1])), background: 'rgba(8,6,6,0.55)', whiteSpace: 'nowrap'}}>{text}</div>
  );
};

/** Night sky with a low moon glow. */
const NightSky: React.FC<{f: number; moon?: [number, number]; warm?: number}> = ({f, moon = [760, 420], warm = 0}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: `linear-gradient(180deg, #050810 0%, #0d1a2c 45%, ${warm ? '#2a2024' : '#1c2c40'} 70%, #0a0f18 100%)`}} />
    <div style={{position: 'absolute', left: moon[0] - 200, top: moon[1] - 200, width: 400, height: 400, borderRadius: '50%', background: `radial-gradient(circle, rgba(220,235,250,${0.55 + 0.05 * Math.sin(f / 20)}) 0%, rgba(150,190,230,0.12) 30%, rgba(0,0,0,0) 70%)`}} />
    <div style={{position: 'absolute', left: moon[0] - 34, top: moon[1] - 34, width: 68, height: 68, borderRadius: '50%', background: '#eef4fa', boxShadow: '0 0 60px #cfe4f6'}} />
    {new Array(50).fill(0).map((_, i) => (
      <div key={i} style={{position: 'absolute', left: random(`st${i}`) * W, top: random(`sy${i}`) * 700, width: 3, height: 3, borderRadius: '50%', background: '#dfe8f4', opacity: 0.3 + 0.5 * Math.abs(Math.sin(f / 15 + i))}} />
    ))}
  </AbsoluteFill>
);

/** Layered snowy ridges with parallax by `px`. */
const Ridges: React.FC<{px?: number; base?: number; lit?: number}> = ({px = 0, base = 900, lit = 0.6}) => {
  const layer = (i: number) => {
    const y0 = base + i * 140;
    let d = `M-200 ${y0}`;
    for (let x = -200; x <= W + 200; x += 60) d += ` L${x} ${y0 - 120 * Math.abs(Math.sin(x / (230 + i * 70) + i * 1.7)) - 40 * random(`r${i}-${x}`)}`;
    d += ` L${W + 200} ${H} L-200 ${H} Z`;
    return d;
  };
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        {[0, 1, 2].map((i) => (
          <linearGradient key={i} id={`rg${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={i === 2 ? '#c8d8e6' : i === 1 ? '#7a90a8' : '#3a4c64'} stopOpacity={lit + 0.3} />
            <stop offset="60%" stopColor={i === 2 ? '#5a6e86' : '#22324a'} />
          </linearGradient>
        ))}
      </defs>
      {[0, 1, 2].map((i) => <path key={i} d={layer(i)} fill={`url(#rg${i})`} transform={`translate(${px * (0.3 + i * 0.5)},0)`} />)}
    </svg>
  );
};

const Snow: React.FC<{n?: number; seed?: string; wind?: number; o?: number}> = ({n = 70, seed = 'sn', wind = 0.6, o = 0.75}) => <Particles n={n} color="#f2f7fb" seed={seed} size={[2, 6]} speed={1.1} dir={[wind, 1]} opacity={o} />;

const FogBand: React.FC<{f: number; y: number; o?: number}> = ({f, y, o = 0.5}) => (
  <div style={{position: 'absolute', left: -300 + Math.sin(f / 40) * 80, top: y, width: W + 600, height: 360, background: 'radial-gradient(ellipse at 50% 50%, rgba(200,215,230,0.55), rgba(200,215,230,0) 70%)', opacity: o, filter: 'blur(10px)'}} />
);

/** A 1950s ridge tent seen from outside: two poles, sagging ridge. */
const TentShape: React.FC<{x: number; y: number; s?: number; sag?: number; lamp?: number; slit?: number}> = ({x, y, s = 1, sag = 0, lamp = 0, slit = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d={`M-260 0 L-200 ${-170 + sag * 90} L200 ${-170 + sag * 110} L260 0 Z`} fill={lamp ? '#d89a50' : '#8a7a5a'} stroke="#2a2418" strokeWidth={5} />
      <path d={`M-200 ${-170 + sag * 90} L-120 0 M200 ${-170 + sag * 110} L120 0`} stroke="#3a3020" strokeWidth={4} />
      {lamp > 0 && <path d={`M-260 0 L-200 ${-170 + sag * 90} L200 ${-170 + sag * 110} L260 0 Z`} fill={`rgba(255,190,100,${0.35 * lamp})`} />}
      {slit > 0 && <path d={`M60 ${-140 + sag * 100} L${60 + slit * 40} ${-40}`} stroke="#0a0806" strokeWidth={14} strokeLinecap="round" />}
      <path d="M-280 4 L280 4 L300 30 L-300 30 Z" fill="#e8f0f6" opacity={0.9} />
    </g>
  </svg>
);

/** Small human silhouette walking (no faces). */
const Walker: React.FC<{x: number; y: number; s?: number; ph?: number; o?: number; color?: string}> = ({x, y, s = 1, ph = 0, o = 1, color = '#070a10'}) => {
  const st = Math.sin(ph);
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', opacity: o}}>
      <g transform={`translate(${x},${y}) scale(${s})`} fill={color}>
        <circle cx={0} cy={-150} r={17} />
        <path d="M-22 -130 L22 -130 L28 -60 L-28 -60 Z" />
        <path d={`M-20 -62 L${-14 + st * 18} 0 L${-2 + st * 18} 0 L0 -62 Z`} />
        <path d={`M20 -62 L${14 - st * 18} 0 L${2 - st * 18} 0 L0 -62 Z`} />
        <path d={`M-22 -128 L${-34 - st * 10} -70 L${-26 - st * 10} -68 L-14 -118 Z`} />
      </g>
    </svg>
  );
};

/** Cross-section of the slope used in the theory scenes. */
const SlopeSection: React.FC<{f: number; cut: number; load: number; slide: number; angleTxt?: number}> = ({f, cut, load, slide}) => {
  // slope line from (60,700) to (1020,1400)
  const P = (t: number) => [60 + 960 * t, 700 + 700 * t];
  const [nx, ny] = P(0.52);
  const notch = 60 * cut;
  const slabOff = slide * 210;
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id="earth" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6a7a8c" /><stop offset="100%" stopColor="#1a2230" /></linearGradient>
      </defs>
      {/* ground */}
      <path d={`M0 640 L60 700 L${nx - 70} ${ny - 51} L${nx - 70 + notch * 0.2} ${ny - 51 + notch} L${nx + 40} ${ny + 29 + notch * 0.4} L1020 1400 L1080 1440 L1080 1920 L0 1920 Z`} fill="url(#earth)" stroke={C.ice} strokeWidth={4} />
      {/* snowpack */}
      <path d={`M0 600 L60 660 L${nx - 70} ${ny - 91} L${nx - 70} ${ny - 51} L60 700 L0 640 Z`} fill="#dfe9f2" opacity={0.95} />
      {/* wind-loaded slab above the cut (grows with load), slides with slide */}
      <g transform={`translate(${slabOff},${slabOff * 0.729})`} opacity={load > 0 ? 1 : 0}>
        <path d={`M${nx - 330} ${ny - 240 - 70 * load} L${nx - 70} ${ny - 91 - 60 * load} L${nx - 70} ${ny - 91} L${nx - 330} ${ny - 240} Z`} fill="#f4f9fc" stroke={C.ice} strokeWidth={3} />
        {slide > 0.05 && <path d={`M${nx - 335} ${ny - 250 - 70 * load} L${nx - 325} ${ny - 220}`} stroke={C.blood} strokeWidth={6} />}
      </g>
      {/* tent in the notch */}
      <g transform={`translate(${nx - 10},${ny - 20 + notch * 0.5}) scale(0.45)`} opacity={cut > 0.5 ? 1 : 0.3}>
        <path d={`M-160 0 L-120 ${-110 + slide * 70} L120 ${-110 + slide * 80} L160 0 Z`} fill={C.amber} stroke="#2a2418" strokeWidth={6} />
      </g>
      {/* scale bar for small slab */}
      <text x={240} y={1250} fontFamily="Cinzel" fontSize={34} fill={C.fog} opacity={0.9}>SCHEMATIC · NOT TO SCALE</text>
      {/* falling snow streak */}
      {new Array(12).fill(0).map((_, i) => <circle key={i} cx={((f * 9 + i * 97) % 1100)} cy={420 + i * 26 + Math.sin(f / 7 + i) * 10} r={4} fill="#eef4fa" opacity={0.6 * load} />)}
    </svg>
  );
};

// ───────────── scenes ─────────────
// 0.15 "Nine hikers slashed their tent from inside." — frame 0: inside the lantern-lit tent, a blade already cutting; the canvas splits onto moonlit snow and wind
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ins = wf('hook', 'inside.');
  const cut = lerp(f, [0, ins + 4], [0.4, 1], inOut);
  const top = 420, bot = 420 + 900 * cut;
  const gap = 40 + 120 * cut;
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.12} to={1.0} rot={[-1.5, 0]}>
        {/* canvas wall, lantern lit */}
        <AbsoluteFill style={{background: `radial-gradient(ellipse at 30% 60%, #f0b060 0%, #b0702e ${30 + 3 * Math.sin(f / 4)}%, #4a2a12 75%)`}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {new Array(10).fill(0).map((_, i) => <path key={i} d={`M${i * 120 - 40} 0 Q${i * 120 + 30} 960 ${i * 120 - 20} 1920`} stroke="#6a3c18" strokeWidth={3} opacity={0.35} fill="none" />)}
          {/* the slit: night outside */}
          <path d={`M540 ${top} Q${540 - gap / 2} ${(top + bot) / 2} 540 ${bot} Q${540 + gap / 2} ${(top + bot) / 2} 540 ${top} Z`} fill="#0d1a2c" />
          <path d={`M540 ${top} Q${540 - gap / 2} ${(top + bot) / 2} 540 ${bot}`} stroke="#f2c080" strokeWidth={5} fill="none" />
          <path d={`M540 ${top} Q${540 + gap / 2} ${(top + bot) / 2} 540 ${bot}`} stroke="#f2c080" strokeWidth={5} fill="none" />
          {/* moon-lit snow seen through the slit */}
          <ellipse cx={540} cy={bot - 60} rx={gap / 3} ry={40} fill="#cfe0ee" opacity={0.6} />
          {/* blade */}
          <g transform={`translate(540,${bot - 10}) rotate(${-8 + Math.sin(f / 2) * 3})`}>
            <path d="M-12 0 L12 0 L4 -170 L-4 -170 Z" fill="#dfe6ec" stroke="#9aa6b0" strokeWidth={2} />
            <rect x={-20} y={0} width={40} height={130} rx={8} fill="#3a2414" />
          </g>
        </svg>
      </Cam>
      {/* snow blowing in through the cut */}
      <Particles n={45} color="#f2f7fb" seed="h0" size={[3, 7]} speed={1.6} dir={[0.3, 0.6]} area={[400, 300, 300, 1100]} opacity={0.85} />
      <Tag text="1959 · URAL MOUNTAINS" f={f} inF={0} x={70} y={300} color={C.amber} />
      <Stamp text="CUT FROM INSIDE" f={f} at={ins} x={110} y={470} size={78} rot={-7} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 2.95 "February, nineteen fifty-nine." — old map: the Ural range draws north-south, a pin drops on the pass, date stamps
const Place: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const draw = lerp(f, [0, 26], [0, 1], inOut);
  const pin = lerp(f, [18, 30], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.16} x={[0, -40]} y={[0, 40]}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #cfd6d8 0%, #8a989e 55%, #2a3238 100%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {new Array(9).fill(0).map((_, i) => <line key={i} x1={i * 130} y1={0} x2={i * 130} y2={H} stroke="#3a4650" strokeWidth={1} opacity={0.3} />)}
          {new Array(15).fill(0).map((_, i) => <line key={`h${i}`} x1={0} y1={i * 130} x2={W} y2={i * 130} stroke="#3a4650" strokeWidth={1} opacity={0.3} />)}
          {/* Ural range as hatch marks north → south */}
          {new Array(26).fill(0).map((_, i) => {
            const y = 380 + i * 48;
            const x = 560 + Math.sin(i / 3) * 50 - i * 6;
            return <path key={i} d={`M${x - 40} ${y + 20} L${x} ${y - 16} L${x + 40} ${y + 20}`} stroke="#2a323a" strokeWidth={5} fill="none" opacity={i / 26 < draw ? 0.9 : 0} />;
          })}
          <text x={130} y={1000} fontFamily="Cinzel" fontSize={40} fill="#2a323a" opacity={draw}>URAL MTS</text>
          <text x={700} y={1300} fontFamily="Garamond" fontStyle="italic" fontSize={42} fill="#2a323a" opacity={0.7}>Siberia →</text>
          <text x={110} y={1200} fontFamily="Garamond" fontStyle="italic" fontSize={42} fill="#2a323a" opacity={0.7}>← Moscow</text>
          <g transform={`translate(560,${780 - (1 - pin) * 180})`} opacity={pin}>
            <circle r={18 + Math.sin(f / 4) * 3} fill={C.blood} />
            <circle r={40 + (f % 20) * 2} fill="none" stroke={C.blood} strokeWidth={4} opacity={1 - (f % 20) / 20} />
          </g>
        </svg>
      </Cam>
      <Title text="FEB 1959" y={300} f={f} inF={0} size={100} band color={C.amber} />
      <Tag text="NORTHERN URALS · USSR" f={f} inF={20} x={70} y={480} color={C.ivory} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

// 5.11 "Russia's Ural Mountains." — fly-over of moonlit ridges in drifting fog and snow
const PlaceB: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.12} y={[40, -30]}>
        <NightSky f={f} moon={[300, 380]} />
        <Ridges px={lerp(f, [0, d], [60, -90])} base={980} />
        <FogBand f={f} y={1050} o={0.6} />
        <FogBand f={f + 40} y={1300} o={0.4} />
      </Cam>
      <Snow seed="pb" wind={1.2} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 6.83 "Searchers found the tent weeks later, with boots and clothes still inside." — grey day; searchers reach a sagging, snow-buried tent; cutaway shows boots + clothes
const Tent: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bo = wf('tent', 'boots');
  const cut = lerp(f, [bo - 6, bo + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.1} x={[30, -20]}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg,#8a98a8 0%,#b8c4ce 40%,#dfe7ee 62%,#c4d0da 100%)'}} />
        <Ridges base={820} lit={0.9} px={lerp(f, [0, d], [20, -20])} />
        <div style={{position: 'absolute', left: 0, top: 1050, width: W, height: 900, background: 'linear-gradient(180deg,#e8eff5,#b8c6d2)'}} />
        <TentShape x={540} y={1180} s={1.25} sag={0.9} slit={1} />
        {/* snow drift on tent */}
        <div style={{position: 'absolute', left: 260, top: 1020, width: 560, height: 90, borderRadius: '50%', background: '#eef4f8', opacity: 0.9}} />
        {/* searchers approaching */}
        {[0, 1, 2].map((i) => <Walker key={i} x={lerp(f, [0, d], [1100 + i * 90, 880 + i * 70])} y={1260 + i * 20} s={1.1 - i * 0.12} ph={f / 4 + i} color="#2a3442" />)}
        {/* cutaway of tent contents */}
        <div style={{position: 'absolute', left: 140, top: 470, width: 800, height: 240, background: 'rgba(30,22,14,0.92)', border: `3px solid ${C.amber}`, opacity: cut, translate: `0 ${(1 - cut) * 60}px`}}>
          <svg width={800} height={240}>
            {new Array(4).fill(0).map((_, i) => (
              <g key={i} transform={`translate(${70 + i * 95},170)`}>
                <path d="M0 0 L0 -90 L30 -90 L34 -30 L70 -20 L72 0 Z" fill="#4a3220" stroke={C.amber} strokeWidth={2} />
              </g>
            ))}
            {new Array(3).fill(0).map((_, i) => <rect key={i} x={470 + i * 100} y={70 + i * 8} width={90} height={110} rx={10} fill={['#6a4a3a', '#3a4a5a', '#5a5a3a'][i]} stroke={C.amber} strokeWidth={2} />)}
          </svg>
        </div>
      </Cam>
      <Tag text="26 FEB 1959 · SEARCHERS" f={f} inF={0} x={70} y={300} color={C.amber} />
      <Tag text="BOOTS · CLOTHES · LEFT INSIDE" f={f} inF={bo + 2} x={70} y={730} color={C.ivory} />
      <Snow n={30} seed="t1" wind={0.8} o={0.5} />
      <Vignette strength={0.4} />
    </AbsoluteFill>
  );
};

// 10.87 "Many had fled into the freezing dark in socks." — dark slope; silhouettes stumble downhill; a thermometer falls to −30
const Socks: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const so = wf('socks', 'socks.');
  const temp = Math.round(lerp(f, [0, d * 0.8], [-5, -30]));
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.06} to={1.0} rot={[2, 0]}>
        <NightSky f={f} moon={[880, 330]} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M-100 700 L1180 1500 L1180 1920 L-100 1920 Z" fill="#1c2a3c" />
          <path d="M-100 700 L1180 1500" stroke="#7a94ae" strokeWidth={4} opacity={0.6} />
        </svg>
        {new Array(5).fill(0).map((_, i) => {
          const t = lerp(f, [0, d], [0, 1]);
          const x = 140 + i * 120 + t * 260;
          return <Walker key={i} x={x} y={790 + (x + 100) * 0.625 - 6} s={0.9} ph={f / 3.2 + i * 1.3} o={0.95} />;
        })}
      </Cam>
      {/* close-up inset: stocking feet in snow */}
      <div style={{position: 'absolute', right: 60, top: 470, width: 340, height: 260, background: '#d8e2ea', border: `3px solid ${C.ice}`, overflow: 'hidden', opacity: lerp(f, [so - 6, so + 2], [0, 1])}}>
        <svg width={340} height={260}>
          <path d="M70 60 L110 60 L112 180 Q112 210 80 210 L40 210 Q20 210 30 190 L70 180 Z" fill="#6a5a4a" />
          <path d="M200 40 L240 40 L242 160 Q242 190 210 190 L170 190 Q150 190 160 170 L200 160 Z" fill="#5a4a3a" />
          <path d="M0 200 Q170 180 340 210 L340 260 L0 260 Z" fill="#f2f6f9" />
        </svg>
      </div>
      <Snow seed="s1" wind={1.6} n={80} />
      <Title text={`${temp}°C`} y={300} f={f} inF={0} size={96} color={C.ice} band />
      <Tag text="AS LOW AS −30°C" f={f} inF={6} x={70} y={480} color={C.ice} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

// 13.48 "Two lay under a cedar tree, beside a dead fire." — huge cedar silhouette; embers glow then die to smoke
const Cedar: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fi = wf('cedar', 'fire.');
  const glow = lerp(f, [0, fi + 4], [1, 0.1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.12} to={1.02} y={[30, 0]}>
        <NightSky f={f} moon={[250, 300]} warm={1} />
        <div style={{position: 'absolute', left: 0, top: 1300, width: W, height: 700, background: 'linear-gradient(180deg,#2a3446,#141a24)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {/* cedar */}
          <rect x={600} y={500} width={70} height={820} fill="#0a0c10" />
          {new Array(9).fill(0).map((_, i) => {
            const y = 480 + i * 95, w = 140 + i * 38;
            const sway = Math.sin(f / 20 + i) * 6;
            return <path key={i} d={`M${635 - w + sway} ${y + 70} Q635 ${y - 30} ${635 + w + sway} ${y + 70} Q635 ${y + 30} ${635 - w + sway} ${y + 70} Z`} fill="#0b1014" />;
          })}
          {/* fire remains */}
          <g transform="translate(400,1360)">
            <ellipse rx={110} ry={26} fill="#1a1410" />
            {new Array(7).fill(0).map((_, i) => <line key={i} x1={-80 + i * 26} y1={-10} x2={-40 + i * 16} y2={-40 - (i % 3) * 8} stroke="#2a1a10" strokeWidth={10} />)}
            <ellipse rx={90} ry={22} fill={C.fire} opacity={glow * (0.6 + 0.2 * Math.sin(f / 2))} />
          </g>
        </svg>
        <div style={{position: 'absolute', left: 200, top: 1160, width: 400, height: 300, background: `radial-gradient(ellipse, rgba(255,150,60,${0.5 * glow}), rgba(255,150,60,0) 70%)`}} />
      </Cam>
      {/* smoke after the fire dies */}
      <Particles n={22} color="#8a8a90" seed="smk" size={[14, 30]} speed={0.6} dir={[0.15, -1]} area={[330, 900, 160, 460]} opacity={0.35 * (1 - glow)} blur={6} />
      <Particles n={18} color={C.fire} seed="emc" size={[2, 4]} speed={0.8} dir={[0.1, -1]} area={[340, 1150, 120, 220]} opacity={0.8 * glow} />
      <Tag text="SIBERIAN CEDAR" f={f} inF={2} x={70} y={300} color={C.amber} />
      <Tag text="FIRE · BURNED OUT" f={f} inF={fi} x={70} y={1260} color={C.fire} />
      <Snow n={25} seed="c2" wind={0.4} o={0.45} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 16.69 "The last four weren't found until May." — spring thaw in a deep ravine; four marker stakes appear one by one; MAY 1959
const CedarB: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ma = wf('cedar_b', 'May.');
  const fo = wf('cedar_b', 'four');
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.1} y={[0, -40]}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg,#5a6a7a 0%,#9aaab8 40%,#cfdbe4 100%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M0 700 L380 1150 L420 1500 L0 1920 Z" fill="#3a4654" />
          <path d="M1080 700 L700 1150 L660 1500 L1080 1920 Z" fill="#46525e" />
          <path d="M380 1150 Q540 1260 700 1150 L660 1500 Q540 1560 420 1500 Z" fill="#e6eef4" />
          {/* melt streaks */}
          {new Array(6).fill(0).map((_, i) => <path key={i} d={`M${120 + i * 160} ${760 + (i % 2) * 60} l${(i < 3 ? 1 : -1) * 40} ${200 + lerp(f, [0, d], [0, 60])}`} stroke="#9ab8cc" strokeWidth={4} opacity={0.6} />)}
          {/* four stakes */}
          {[0, 1, 2, 3].map((i) => {
            const o = lerp(f, [fo + i * 5, fo + i * 5 + 5], [0, 1]);
            return (
              <g key={i} transform={`translate(${450 + i * 60},${1330 + (i % 2) * 30}) scale(1,${o})`} opacity={o}>
                <rect x={-5} y={-110} width={10} height={110} fill="#4a3220" />
                <path d="M5 -110 L50 -96 L5 -82 Z" fill={C.blood} />
              </g>
            );
          })}
        </svg>
      </Cam>
      <Title text="MAY 1959" y={300} f={f} inF={ma - 4} size={100} band color={C.amber} />
      <Tag text="RAVINE · UNDER DEEP SNOW" f={f} inF={0} x={70} y={480} color={C.ivory} />
      <Particles n={20} color="#ffffff" seed="cb" size={[2, 4]} speed={0.4} dir={[0, 1]} opacity={0.4} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

// 18.99 "Some had chest and skull fractures." — lightbox: schematic X-ray outlines (no gore); crack lines flash in on "chest" and "skull"
const Verdict: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ch = wf('verdict', 'chest');
  const sk = wf('verdict', 'skull');
  const sweep = lerp(f, [0, d], [-200, 1200]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.08} to={1.0}>
        <AbsoluteFill style={{background: '#0a1018'}} />
        <div style={{position: 'absolute', left: 120, top: 440, width: 840, height: 900, background: 'radial-gradient(ellipse, #2a3c50 0%, #121c28 80%)', border: '6px solid #3a4a5a'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {/* skull outline */}
          <ellipse cx={330} cy={760} rx={130} ry={150} fill="none" stroke={C.ice} strokeWidth={6} opacity={0.85} />
          <path d={`M300 640 l30 50 l-20 40 l35 40`} stroke={C.blood} strokeWidth={7} fill="none" opacity={lerp(f, [sk - 2, sk + 3], [0, 1])} />
          {/* ribcage outline */}
          <line x1={720} y1={560} x2={720} y2={1150} stroke={C.ice} strokeWidth={8} opacity={0.85} />
          {new Array(7).fill(0).map((_, i) => (
            <g key={i}>
              <path d={`M720 ${600 + i * 75} Q${600} ${620 + i * 75} ${590} ${700 + i * 75}`} stroke={C.ice} strokeWidth={6} fill="none" opacity={0.8} />
              <path d={`M720 ${600 + i * 75} Q${840} ${620 + i * 75} ${850} ${700 + i * 75}`} stroke={C.ice} strokeWidth={6} fill="none" opacity={0.8} />
            </g>
          ))}
          {[0, 1, 2].map((i) => <path key={i} d={`M${800 + i * 10} ${690 + i * 75} l18 -14 l-6 28`} stroke={C.blood} strokeWidth={7} fill="none" opacity={lerp(f, [ch - 2 + i * 3, ch + 3 + i * 3], [0, 1])} />)}
        </svg>
        <div style={{position: 'absolute', left: sweep, top: 440, width: 160, height: 900, background: 'linear-gradient(90deg, rgba(169,211,234,0), rgba(169,211,234,0.3), rgba(169,211,234,0))'}} />
      </Cam>
      <Tag text="1959 AUTOPSIES" f={f} inF={0} x={70} y={300} color={C.amber} />
      <Tag text="SCHEMATIC" f={f} inF={0} x={150} y={1270} color={C.fog} right />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 21.02 "The Soviet verdict: a compelling natural force." — case folder slides in, typewriter verdict, red stamp
const VerdictB: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fo = wf('verdict_b', 'force.');
  const co = wf('verdict_b', 'compelling');
  const slide = lerp(f, [0, 14], [0, 1]);
  const txt = 'CAUSE OF DEATH:';
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.08} rot={[1, -1]}>
        <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, #6a4a26 0%, #24160a ${45 + 3 * Math.sin(f / 10)}%, #0a0604 80%)`}} />
        <div style={{position: 'absolute', left: 110, top: interpolate(slide, [0, 1], [1500, 480]), width: 860, height: 780, background: 'linear-gradient(160deg,#c8a878,#9a7a4a)', boxShadow: '0 40px 80px #000', rotate: '-2deg'}}>
          <div style={{position: 'absolute', top: 40, width: '100%', textAlign: 'center', fontFamily: 'Cinzel', fontWeight: 900, fontSize: 54, color: '#5a1a10', letterSpacing: 6}}>CASE FILE · 1959</div>
          <div style={{position: 'absolute', top: 120, left: 60, right: 60, height: 4, background: '#5a1a10'}} />
          <div style={{position: 'absolute', top: 180, left: 60, fontFamily: 'monospace', fontSize: 46, color: '#2a1a0c'}}>VICTIMS: 9</div>
          <div style={{position: 'absolute', top: 260, left: 60, fontFamily: 'monospace', fontSize: 46, color: '#2a1a0c'}}>{txt.slice(0, Math.max(0, Math.floor((f - 8) / 1.2)))}</div>
          <div style={{position: 'absolute', top: 340, left: 60, right: 40, fontFamily: 'monospace', fontWeight: 700, fontSize: 48, color: '#2a1a0c', opacity: lerp(f, [co - 2, co + 4], [0, 1])}}>"A COMPELLING</div>
          <div style={{position: 'absolute', top: 410, left: 60, right: 40, fontFamily: 'monospace', fontWeight: 700, fontSize: 48, color: '#2a1a0c', opacity: lerp(f, [co + 4, co + 10], [0, 1])}}>NATURAL FORCE"</div>
        </div>
      </Cam>
      <Stamp text="CASE CLOSED" f={f} at={fo + 2} x={170} y={1030} size={92} rot={-9} />
      <Tag text="SOVIET INVESTIGATION" f={f} inF={0} x={70} y={300} color={C.amber} />
      <Particles n={25} color="#e8cfa0" seed="vb" size={[2, 4]} speed={0.3} opacity={0.45} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 24.27 "In twenty twenty-one, Swiss scientists proposed a theory: a small slab avalanche." — journal page with a slope diagram; THEORY label
const Theory: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const th = wf('theory', 'theory:');
  const sl = wf('theory', 'slab');
  const draw = lerp(f, [sl - 10, sl + 16], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.14} to={1.0} x={[-30, 0]}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #33465a 0%, #0e1622 75%)'}} />
        <div style={{position: 'absolute', left: 130, top: 560, width: 820, height: 920, background: 'linear-gradient(165deg,#f2efe6,#d8d2c2)', boxShadow: '0 40px 90px #000', rotate: '1.5deg'}}>
          <div style={{position: 'absolute', top: 40, left: 50, fontFamily: 'Garamond', fontSize: 30, color: '#5a5a5a', letterSpacing: 2}}>Communications Earth &amp; Environment · 2021</div>
          <div style={{position: 'absolute', top: 90, left: 50, right: 50, fontFamily: 'Garamond', fontWeight: 700, fontSize: 46, color: '#1a1a1a', lineHeight: 1.15}}>Mechanisms of slab avalanche release and impact in the Dyatlov Pass incident in 1959</div>
          <div style={{position: 'absolute', top: 320, left: 50, fontFamily: 'Garamond', fontStyle: 'italic', fontSize: 34, color: '#3a3a3a'}}>Gaume (EPFL) · Puzrin (ETH Zurich)</div>
          <svg width={820} height={460} style={{position: 'absolute', top: 400}}>
            <path d="M40 80 L780 420" stroke="#2a3a4a" strokeWidth={6} strokeDasharray="900" strokeDashoffset={900 * (1 - draw)} />
            <path d="M120 116 L360 226 L360 196 L150 96 Z" fill="#9cc0dc" opacity={draw} />
            <path d="M370 240 l30 -28 l40 18 l10 30 Z" fill={C.amber} opacity={draw} />
            {[0, 1, 2, 3].map((i) => <path key={i} d={`M${60 + i * 60} ${30 + i * 8} l70 10`} stroke="#5a7a9a" strokeWidth={4} opacity={draw * (0.5 + 0.5 * Math.sin(f / 4 + i))} />)}
          </svg>
        </div>
      </Cam>
      <Title text="2021" sub="SWISS SCIENTISTS" y={290} f={f} inF={0} size={96} color={C.ice} band />
      <Stamp text="THEORY" f={f} at={th} x={600} y={1300} size={78} rot={-8} color={C.amber} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

// 29.15 "The hikers had cut into the slope." — cross-section: the notch is dug, tent drops in
const TheoryB: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cut = lerp(f, [0, wf('theory_b', 'slope.') + 4], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.05} to={1.15} x={[0, -40]} y={[0, -30]}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg,#0a1220,#1c2a3c)'}} />
        <SlopeSection f={f} cut={cut} load={0} slide={0} />
      </Cam>
      <Tag text="1 · CUT INTO THE SLOPE" f={f} inF={0} x={70} y={300} color={C.amber} />
      <Snow n={25} seed="tb" wind={0.6} o={0.4} />
      <Vignette strength={0.4} />
    </AbsoluteFill>
  );
};

// 31.0 "Wind piled snow above them." — wind arrows sweep, snow load builds above the cut
const TheoryC: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const load = lerp(f, [0, d], [0.1, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.15} to={1.18} x={[-40, -50]} y={[-30, -40]}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg,#0a1220,#1c2a3c)'}} />
        <SlopeSection f={f} cut={1} load={load} slide={0} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {new Array(5).fill(0).map((_, i) => {
            const x = ((f * 22 + i * 240) % 1300) - 200;
            return <path key={i} d={`M${x} ${430 + i * 50} l160 ${60} m-30 -30 l30 30 l-40 6`} stroke={C.ice} strokeWidth={6} fill="none" opacity={0.75} />;
          })}
        </svg>
      </Cam>
      <Particles n={90} color="#f2f7fb" seed="tc" size={[2, 5]} speed={2.4} dir={[1, 0.5]} opacity={0.8} />
      <Tag text="2 · WIND LOADS SNOW" f={f} inF={0} x={70} y={300} color={C.amber} />
      <Vignette strength={0.4} />
    </AbsoluteFill>
  );
};

// 32.72 "Hours later, it gave way." — clock jumps forward; the slab cracks and slams onto the tent; frame shake + flash
const TheoryD: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const gw = wf('theory_d', 'way.');
  const slide = lerp(f, [gw - 8, gw + 6], [0, 1]);
  const shake = slide > 0 && slide < 1 ? Math.sin(f * 2.3) * 14 : 0;
  const flash = lerp(f, [gw + 2, gw + 4, gw + 10], [0, 0.55, 0]);
  const hrs = Math.min(9, Math.floor(lerp(f, [0, gw - 6], [0, 9.99])));
  return (
    <AbsoluteFill style={{translate: `${shake}px ${shake * 0.6}px`}}>
      <Cam d={d} from={1.18} to={1.08} x={[-50, -20]} y={[-40, -10]}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg,#0a1220,#1c2a3c)'}} />
        <SlopeSection f={f} cut={1} load={1} slide={slide} />
      </Cam>
      <Particles n={60} color="#f2f7fb" seed="td" size={[3, 8]} speed={2} dir={[0.8, 0.6]} area={[300, 800, 600, 600]} opacity={0.9 * slide} />
      <AbsoluteFill style={{background: '#eaf4ff', opacity: flash}} />
      <Title text={hrs < 9 ? `+${hrs} HOURS` : '9+ HOURS'} y={290} f={f} inF={0} size={88} color={C.ice} band />
      <Tag text="3 · DELAYED RELEASE" f={f} inF={4} x={70} y={450} color={C.amber} />
      <Vignette strength={0.4} />
    </AbsoluteFill>
  );
};

// 34.98 "To simulate the impact, they adapted snow code from the movie Frozen." — particle-snow simulation: a car-sized block of grains drops on a crash-test frame
const Frozen: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fr = wf('frozen', 'Frozen.');
  const drop = lerp(f, [6, 34], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.1}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #1c2c40 0%, #070b12 75%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {/* grid floor */}
          {new Array(12).fill(0).map((_, i) => <line key={i} x1={100 + i * 80} y1={1250} x2={540 + (i - 5.5) * 160} y2={1600} stroke={C.ice} strokeWidth={1.5} opacity={0.3} />)}
          {new Array(5).fill(0).map((_, i) => <line key={`h${i}`} x1={100 - i * 40} y1={1250 + i * 85} x2={980 + i * 40} y2={1250 + i * 85} stroke={C.ice} strokeWidth={1.5} opacity={0.3} />)}
          {/* crash-test dummy frame lying down */}
          <g transform="translate(540,1240)" stroke={C.amber} strokeWidth={6} fill="none" opacity={0.9}>
            <circle cx={-200} cy={-20} r={34} />
            <line x1={-166} y1={-20} x2={120} y2={-20} />
            {[-120, -80, -40, 0].map((x) => <path key={x} d={`M${x} -20 l0 ${-30 + 18 * drop}`} />)}
            <line x1={120} y1={-20} x2={240} y2={-10} />
            <line x1={120} y1={-20} x2={240} y2={-36} />
          </g>
          {/* snow grain block */}
          {new Array(14 * 7).fill(0).map((_, i) => {
            const cx = 340 + (i % 14) * 28 + (random(`g${i}`) - 0.5) * 6;
            const cy0 = 520 + Math.floor(i / 14) * 28;
            const spread = Math.max(0, drop - 0.85) * 6;
            const cy = cy0 + drop * 520 + (random(`gy${i}`) - 0.5) * 40 * spread;
            return <circle key={i} cx={cx + (random(`gx${i}`) - 0.5) * 60 * spread} cy={cy} r={9} fill="#e8f2fa" opacity={0.92} />;
          })}
        </svg>
      </Cam>
      <Title text="MOVIE SNOW CODE" sub="SIMULATION" y={290} f={f} inF={0} size={84} color={C.ice} band />
      <Tag text={"ADAPTED FROM 'FROZEN' (2013)"} f={f} inF={fr - 4} x={70} y={1340} color={C.amber} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

// 38.69 "But searchers saw no avalanche debris," — 1959 search photo-style frame: smooth slope, magnifier sweeps, NO DEBRIS
const Doubt: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const de = wf('doubt', 'debris,');
  const mx = lerp(f, [0, d], [250, 780], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.04} to={1.0} rot={[-1.5, -1]}>
        <AbsoluteFill style={{background: '#14100c'}} />
        <div style={{position: 'absolute', left: 90, top: 470, width: 900, height: 860, background: '#efe8da', padding: 26, boxShadow: '0 30px 70px #000'}}>
          <div style={{width: '100%', height: 720, background: 'linear-gradient(180deg,#9a9a98 0%,#c8c8c4 45%,#e2e2de 100%)', filter: 'grayscale(1) contrast(1.1)', position: 'relative', overflow: 'hidden'}}>
            <svg width={848} height={720} style={{position: 'absolute'}}>
              <path d="M0 330 L848 250 L848 720 L0 720 Z" fill="#dcdcd8" />
              <path d="M0 330 L848 250" stroke="#8a8a86" strokeWidth={3} />
              <g transform="translate(420,470)"><path d="M-120 0 L-90 -60 L90 -50 L120 0 Z" fill="#6a6a66" /></g>
              {[0, 1, 2].map((i) => <g key={i} transform={`translate(${200 + i * 260},${560 + (i % 2) * 40})`}><circle cy={-60} r={12} fill="#3a3a38" /><rect x={-12} y={-48} width={24} height={50} fill="#3a3a38" /></g>)}
            </svg>
          </div>
          <div style={{marginTop: 18, fontFamily: 'Garamond', fontStyle: 'italic', fontSize: 34, color: '#3a3a3a'}}>Search party, 1959 · illustrative</div>
        </div>
        {/* magnifier */}
        <div style={{position: 'absolute', left: mx - 120, top: 760, width: 240, height: 240, borderRadius: '50%', border: '14px solid #2a1a0c', background: 'radial-gradient(circle, rgba(255,255,255,0.15), rgba(255,255,255,0.03))', boxShadow: '0 20px 40px rgba(0,0,0,0.6)'}} />
        <div style={{position: 'absolute', left: mx + 80, top: 980, width: 36, height: 200, background: '#2a1a0c', rotate: '-40deg', transformOrigin: 'top'}} />
      </Cam>
      <Stamp text="NO DEBRIS SEEN" f={f} at={de} x={110} y={1230} size={74} rot={-6} />
      <Tag text="THE OBJECTIONS" f={f} inF={0} x={70} y={300} color={C.amber} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 40.77 "and critics say the slope is too gentle." — protractor measures the slope: under 30°; TOO GENTLE?
const DoubtB: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ge = wf('doubt_b', 'gentle.');
  const sweep = lerp(f, [0, ge], [0, 1], inOut);
  const ang = 23;
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.1} to={1.0}>
        <NightSky f={f} moon={[880, 380]} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d={`M0 ${1150} L1080 ${1150 - Math.tan(ang * Math.PI / 180) * 1080} L1080 1920 L0 1920 Z`} fill="#c8d6e2" />
          <path d={`M0 1150 L1080 ${1150 - Math.tan(ang * Math.PI / 180) * 1080}`} stroke={C.ice} strokeWidth={5} />
          <line x1={0} y1={1150} x2={1080} y2={1150} stroke={C.amber} strokeWidth={4} strokeDasharray="20 14" />
          <path d={`M420 1150 A 420 420 0 0 0 ${420 * Math.cos(ang * sweep * Math.PI / 180)} ${1150 - 420 * Math.sin(ang * sweep * Math.PI / 180)}`} stroke={C.amber} strokeWidth={8} fill="none" />
          <text x={460} y={1090} fontFamily="Cinzel" fontWeight={700} fontSize={64} fill={C.amber} opacity={sweep}>{'< 30°'}</text>
        </svg>
      </Cam>
      <Tag text="AVERAGE SLOPE (EPFL)" f={f} inF={2} x={70} y={480} color={C.ivory} />
      <Title text="TOO GENTLE?" y={290} f={f} inF={ge - 6} size={92} color={C.amber} band />
      <Snow n={30} seed="db" wind={0.8} o={0.5} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

// 43.32 "So what really drove nine hikers out into the dark?" — back at the slashed tent at night; nine small lights scatter downhill and go out (loops to the hook)
const Question: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.14} y={[0, 30]}>
        <NightSky f={f} moon={[820, 360]} />
        <Ridges base={940} lit={0.35} px={lerp(f, [0, d], [0, -30])} />
        <div style={{position: 'absolute', left: 0, top: 1150, width: W, height: 800, background: 'linear-gradient(180deg,#26364a,#0e1622)'}} />
        <TentShape x={300} y={1180} s={0.8} lamp={0.6 + 0.2 * Math.sin(f / 3)} slit={1} />
        {new Array(9).fill(0).map((_, i) => {
          const t = lerp(f, [4 + i * 2, d], [0, 1]);
          const x = 340 + t * (300 + random(`qx${i}`) * 420);
          const y = 1200 + t * (200 + random(`qy${i}`) * 380);
          const o = lerp(t, [0, 0.1, 0.8, 1], [0, 1, 0.8, 0.1]);
          return <div key={i} style={{position: 'absolute', left: x, top: y, width: 14, height: 14, borderRadius: '50%', background: '#ffe2a8', boxShadow: '0 0 24px #ffb060', opacity: o}} />;
        })}
        <FogBand f={f} y={1250} o={0.45} />
      </Cam>
      <Snow seed="q1" wind={1.3} n={60} />
      <Title text="WHAT DROVE THEM OUT?" y={290} f={f} inF={4} size={64} color={C.ivory} band />
      <Tag text="STILL DEBATED" f={f} inF={10} x={70} y={450} color={C.amber} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// ───────────── captions: spoken years back to digits ─────────────
const merge = (ws: Word[]): Word[] => {
  const out: Word[] = [];
  const n = (s: string) => s.toLowerCase().replace(/[^a-z-]/g, '');
  const tail = (s: string) => (s.match(/[.,:?!']+$/) || [''])[0];
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i], nx = ws[i + 1];
    if (n(w.w) === 'nineteen' && nx && n(nx.w) === 'fifty-nine') { out.push({...w, w: '1959' + tail(nx.w), t1: nx.t1}); i++; continue; }
    if (n(w.w) === 'twenty' && nx && n(nx.w) === 'twenty-one') { out.push({...w, w: '2021' + tail(nx.w), t1: nx.t1}); i++; continue; }
    out.push(w);
  }
  return out;
};
const capWords = merge(timing.words);

export const DyaVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.6}} map={{hook: Hook, place: Place, place_b: PlaceB, tent: Tent, socks: Socks, cedar: Cedar, cedar_b: CedarB, verdict: Verdict, verdict_b: VerdictB, theory: Theory, theory_b: TheoryB, theory_c: TheoryC, theory_d: TheoryD, frozen: Frozen, doubt: Doubt, doubt_b: DoubtB, question: Question}} xfade={6} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 68%, rgba(6,8,12,0.82) 73%, rgba(6,8,12,0.82) 85%, rgba(0,0,0,0) 92%)'}} />
    <Captions words={capWords} top={1440} active={C.ivory} inactive="#9aa2ac" maxWords={4} emph={['slashed', 'inside', 'socks', 'cedar', 'may', 'skull', 'compelling', 'theory', 'avalanche', 'frozen', 'debris', 'gentle', 'dark']} emphColor={C.amber}
      style={{fontFamily: 'Garamond', fontWeight: 700, fontSize: 80, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 22px rgba(0,0,0,0.95)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const dyaFrames = Math.ceil((timing.duration + 0.6) * FPS);
