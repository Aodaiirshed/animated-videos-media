import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/roa_scenes.json';

const timing = T as unknown as Timing;
const C = {bg: '#0a0806', amber: '#e0a84a', fire: '#ff9a3c', ice: '#a9d3ea', ivory: '#efe6d2', blood: '#b3261e', fog: '#8a8478', sea: '#0c1a22', wood: '#5a3a22'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));

const Title: React.FC<{text: string; sub?: string; y: number; f: number; inF?: number; color?: string; size?: number; band?: boolean}> = ({text, sub, y, f, inF = 0, color = C.ivory, size = 92, band = false}) => (
  <div style={{position: 'absolute', top: y, left: band ? 40 : 60, right: band ? 40 : 60, padding: band ? '18px 10px' : 0, background: band ? 'rgba(10,7,4,0.8)' : undefined, textAlign: 'center', opacity: lerp(f, [inF, inF + 10], [0, 1]), letterSpacing: lerp(f, [inF, inF + 30], [16, 5])}}>
    {sub && <div style={{fontFamily: 'Cinzel', fontSize: 32, color: C.amber, letterSpacing: 8, marginBottom: 12, textShadow: '0 3px 12px #000'}}>{sub}</div>}
    <div style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: size, color, lineHeight: 1.05, textShadow: '0 6px 30px rgba(0,0,0,0.95)'}}>{text}</div>
  </div>
);

const Tag: React.FC<{text: string; f: number; inF?: number; x?: number; y?: number; color?: string}> = ({text, f, inF = 0, x = 70, y = 1250, color = C.ivory}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Cinzel', fontSize: 26, letterSpacing: 4, color, background: 'rgba(10,7,4,0.72)', border: `2px solid ${color}55`, padding: '6px 16px', opacity: lerp(f, [inF, inF + 8], [0, 0.95])}}>{text}</div>
);

const Stamp: React.FC<{text: string; f: number; at: number; x: number; y: number; size?: number; rot?: number; color?: string}> = ({text, f, at, x, y, size = 96, rot = -10, color = C.blood}) => {
  const s = lerp(f, [at - 2, at + 4], [0, 1]);
  return (
    <div style={{position: 'absolute', left: x, top: y, border: `9px solid ${color}`, color, fontFamily: 'Cinzel', fontWeight: 900, fontSize: size, padding: '0 26px', rotate: `${rot}deg`, opacity: s * 0.93, scale: String(interpolate(s, [0, 1], [2.1, 1])), background: 'rgba(15,8,4,0.35)', whiteSpace: 'nowrap'}}>{text}</div>
  );
};

/** Torch-lit night forest backdrop with fog. */
const Night: React.FC<{f: number; glow?: number; seed?: string}> = ({f, glow = 1, seed = 'n'}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <radialGradient id={`fl${seed}`} cx="50%" cy="55%" r="60%"><stop offset="0%" stopColor="#7a3f14" stopOpacity={0.55 * glow * (0.9 + 0.1 * Math.sin(f / 3))} /><stop offset="100%" stopColor="#050403" stopOpacity={0} /></radialGradient>
    </defs>
    <rect width={W} height={H} fill="#070605" />
    {new Array(14).fill(0).map((_, i) => {
      const x = random(`${seed}t${i}`) * W;
      const w = 40 + random(`${seed}w${i}`) * 70;
      return <rect key={i} x={x - w / 2} y={0} width={w} height={H} fill="#120d09" opacity={0.5 + random(`${seed}o${i}`) * 0.5} />;
    })}
    <rect width={W} height={H} fill={`url(#fl${seed})`} />
    <rect y={1450} width={W} height={470} fill="#0d0a07" />
  </svg>
);

/** A carved wooden palisade post. */
const Post: React.FC<{f: number; carve: number; glow: number; x?: number; scale?: number; word?: string}> = ({f, carve, glow, x = 540, scale = 1, word = 'CROATOAN'}) => {
  const letters = word.split('');
  return (
    <div style={{position: 'absolute', left: x - 170 * scale, top: 120, width: 340 * scale, height: 1700 * scale, transformOrigin: 'top center'}}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, #22150b 0%, #6b4526 30%, #8a5d36 50%, #5e3c21 75%, #1c1209 100%)', borderRadius: '30px 30px 6px 6px', boxShadow: '0 0 120px rgba(0,0,0,0.9)'}} />
      {new Array(9).fill(0).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: `${10 + random(`g${i}`) * 80}%`, top: 0, bottom: 0, width: 3, background: 'rgba(30,18,8,0.55)'}} />
      ))}
      <div style={{position: 'absolute', top: 260 * scale, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        {letters.map((l, i) => {
          const o = interpolate(carve * letters.length - i, [0, 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div key={i} style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 118 * scale, lineHeight: 1.04, color: '#1a0e05', opacity: o, textShadow: `0 -2px 0 #2a1709, 0 3px 0 #b98a55, 0 0 ${30 * glow}px rgba(255,150,60,${0.55 * glow})`}}>{l}</div>
          );
        })}
      </div>
    </div>
  );
};

const Settlers: React.FC<{f: number; fade: number; y?: number; n?: number; gap?: boolean}> = ({f, fade, y = 1470, n = 13, gap = false}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    {new Array(n).fill(0).map((_, i) => {
      const x = 60 + i * ((W - 120) / (n - 1));
      const s = 0.8 + random(`ss${i}`) * 0.35;
      const local = interpolate(fade, [i / n * 0.6, i / n * 0.6 + 0.4], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      const child = i % 5 === 2;
      if (gap && Math.abs(x - 540) < 190) return null;
      return (
        <g key={i} transform={`translate(${x},${y - local * 0 - (1 - local) * 60}) scale(${child ? s * 0.62 : s})`} opacity={local * 0.95}>
          <circle cx={0} cy={-170} r={19} fill="#050403" />
          <path d="M-26 -150 L26 -150 L38 0 L-38 0 Z" fill="#050403" />
          {i % 3 === 0 && <path d="M-30 -186 L30 -186 L18 -170 L-18 -170 Z" fill="#050403" />}
        </g>
      );
    })}
  </svg>
);

/** Illustrative Outer Banks map (stylised, not to scale). */
const MapBg: React.FC<{f: number; pan: number; route?: number; south?: number}> = ({f, pan, route = 0, south = 0}) => (
  <div style={{position: 'absolute', inset: 0, translate: `0px ${-pan * 900}px`}}>
    <svg width={W} height={H * 2} style={{position: 'absolute'}}>
      <defs>
        <radialGradient id="parch" cx="50%" cy="40%" r="80%"><stop offset="0%" stopColor="#d9c49a" /><stop offset="100%" stopColor="#8a6d42" /></radialGradient>
        <pattern id="waves" width="60" height="30" patternUnits="userSpaceOnUse"><path d="M0 15 Q15 5 30 15 T60 15" stroke="#6b5636" strokeWidth={2} fill="none" opacity={0.35} /></pattern>
      </defs>
      <rect width={W} height={H * 2} fill="url(#parch)" />
      <rect x={560} width={W - 560} height={H * 2} fill="url(#waves)" />
      {/* mainland */}
      <path d="M0 0 L380 0 Q420 300 360 520 Q300 760 380 980 Q450 1200 330 1500 Q260 1800 360 2200 Q400 2600 300 3840 L0 3840 Z" fill="#b39566" stroke="#4a3820" strokeWidth={5} />
      {/* barrier islands */}
      <path d="M720 120 Q690 600 640 980 Q610 1300 690 1620 Q760 1900 900 2150 Q980 2300 960 2330 Q860 2230 760 2060 Q620 1820 590 1500 Q570 1150 640 800 Q690 420 700 120 Z" fill="#c8ae7c" stroke="#4a3820" strokeWidth={5} />
      {/* Roanoke Island */}
      <ellipse cx={500} cy={1020} rx={42} ry={120} fill="#c8ae7c" stroke="#4a3820" strokeWidth={5} />
      <circle cx={500} cy={1000} r={14} fill={C.blood} opacity={0.6 + 0.4 * Math.sin(f / 5)} />
      <text x={330} y={880} fontFamily="Cinzel" fontWeight={700} fontSize={40} fill="#2a1d0f">ROANOKE</text>
      {/* Croatoan */}
      <circle cx={880} cy={2190} r={16} fill={C.amber} opacity={south} />
      <text x={440} y={2215} fontFamily="Cinzel" fontWeight={900} fontSize={54} fill="#2a1d0f" opacity={south}>CROATOAN</text>
      <text x={470} y={2265} fontFamily="Garamond" fontStyle="italic" fontSize={34} fill="#3a2a16" opacity={south}>now part of Hatteras</text>
      <path d="M520 1050 Q640 1500 870 2170" stroke={C.blood} strokeWidth={8} strokeDasharray="22 18" fill="none" strokeDashoffset={-f * 2} opacity={south} pathLength={1} style={{strokeDasharray: `${south} 1`}} />
      {/* route to England */}
      <path d="M520 1000 Q800 900 1100 760" stroke="#2a1d0f" strokeWidth={6} strokeDasharray="20 14" fill="none" opacity={route} />
      <text x={760} y={720} fontFamily="Cinzel" fontSize={34} fill="#2a1d0f" opacity={route}>TO ENGLAND →</text>
      {/* compass */}
      <g transform="translate(900,330)" opacity={0.7}>
        <circle r={70} fill="none" stroke="#4a3820" strokeWidth={3} />
        <path d="M0 -80 L14 0 L0 80 L-14 0 Z" fill="#4a3820" />
        <text x={-12} y={-90} fontFamily="Cinzel" fontSize={30} fill="#4a3820">N</text>
      </g>
    </svg>
  </div>
);

const Ship: React.FC<{x: number; y: number; s: number; f: number; tilt?: number; color?: string}> = ({x, y, s, f, tilt = 0, color = '#0b0907'}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
    <g transform={`translate(${x},${y + Math.sin(f / 9) * 6 * s}) rotate(${tilt + Math.sin(f / 12) * 2}) scale(${s})`}>
      <path d="M-160 0 L160 0 L120 60 L-130 60 Z" fill={color} />
      <path d="M-170 -10 L-120 -40 L-110 0 Z" fill={color} />
      <rect x={-6} y={-260} width={10} height={260} fill={color} />
      <rect x={-96} y={-200} width={8} height={200} fill={color} />
      <rect x={86} y={-180} width={8} height={180} fill={color} />
      <path d="M-70 -240 Q0 -200 70 -240 L60 -110 Q0 -80 -60 -110 Z" fill="#d8c8a6" opacity={0.92} />
      <path d="M-150 -170 Q-92 -140 -40 -170 L-46 -70 Q-92 -50 -140 -70 Z" fill="#d8c8a6" opacity={0.88} />
      <path d="M40 -160 Q90 -130 140 -160 L134 -70 Q90 -52 46 -70 Z" fill="#d8c8a6" opacity={0.88} />
    </g>
  </svg>
);

const Sea: React.FC<{f: number; storm?: number; sky?: [string, string]}> = ({f, storm = 0, sky = ['#1a1a22', '#6a5a48']}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs><linearGradient id={`sky${storm}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={sky[0]} /><stop offset="100%" stopColor={sky[1]} /></linearGradient></defs>
    <rect width={W} height={H} fill={`url(#sky${storm})`} />
    {new Array(7).fill(0).map((_, i) => {
      const y = 1050 + i * 130;
      const amp = 14 + storm * 50 + i * 4;
      let d = `M-50 ${y}`;
      for (let x = -50; x <= W + 100; x += 60) d += ` Q${x + 30} ${y - amp * Math.sin(f / (10 - storm * 4) + x / 120 + i)} ${x + 60} ${y}`;
      d += ` L${W + 100} ${H} L-50 ${H} Z`;
      return <path key={i} d={d} fill={i % 2 ? '#0c1820' : '#10212b'} opacity={0.9} />;
    })}
  </svg>
);

// ───────────── scenes ─────────────
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const van = wf('hook', 'vanished');
  const carved = wf('hook', 'carved');
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{scale: String(lerp(f, [0, 18], [1.14, 1.0])), translate: `0px ${lerp(f, [0, 18], [-50, 0])}px`}}>
      <Cam d={d} from={1.06} to={1.0} y={[20, 0]}>
        <Night f={f} glow={1.8} seed="h" />
        <Post f={f} carve={1} glow={lerp(f, [carved - 4, carved + 6], [0.8, 1.6])} />
        <Settlers f={f} fade={lerp(f, [van - 8, van + 14], [0, 1])} y={1330} gap />
      </Cam>
      </AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 48%, rgba(255,150,60,${0.32 + 0.05 * Math.sin(f / 2.5)}) 0%, rgba(255,120,40,0.12) 35%, rgba(0,0,0,0) 65%)`, mixBlendMode: 'screen'}} />
      <Particles n={70} color={C.fire} seed="emb" size={[2, 5]} speed={0.8} opacity={0.8} />
      <Particles n={30} color="#d8cfc0" seed="fogh" size={[40, 110]} speed={0.3} dir={[1, 0]} opacity={0.05} blur={22} />
      <Title text="THE LOST COLONY" sub="ROANOKE · 1590" y={110} f={f} inF={-20} size={74} color={C.ivory} />
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

const Gap: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sails = wf('gap', 'sails');
  const p = lerp(f, [sails, d], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.25} to={1.05} origin="46% 52%">
        <MapBg f={f} pan={0} route={lerp(f, [sails - 4, sails + 12], [0, 1])} />
        <Ship x={540 + p * 520} y={980 - p * 260} s={0.32 - p * 0.12} f={f} color="#2a1d0f" />
      </Cam>
      <Stamp text="1587" f={f} at={wf('gap', '1587') + 4} x={90} y={260} size={110} rot={-6} color="#5a1a12" />
      <Tag text="ILLUSTRATIVE MAP" f={f} inF={0} x={70} y={1190} color={C.ivory} />
      <Title text="GOVERNOR JOHN WHITE" y={1000} f={f} inF={wf('gap', 'governor') - 4} size={58} color={C.ivory} band />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Family: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const vd = wf('family', 'virginia');
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.1} x={[30, -20]}>
        <Sea f={f} sky={['#2a1a14', '#c8763a']} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <circle cx={540} cy={1030} r={110} fill="#ffcf8a" opacity={0.65} />
          <path d="M0 1300 Q540 1240 1080 1320 L1080 1920 L0 1920 Z" fill="#1a120b" />
          {/* mother holding infant, silhouette */}
          <g transform="translate(330,1300) scale(1.9)">
            <circle cx={0} cy={-160} r={17} fill="#050403" />
            <path d="M-24 -142 Q0 -150 24 -142 L44 0 L-44 0 Z" fill="#050403" />
            <ellipse cx={20} cy={-112} rx={22} ry={13} fill="#050403" />
            <circle cx={36} cy={-118} r={8} fill="#050403" />
          </g>
        </svg>
        <Ship x={760 - lerp(f, [0, d], [0, 60])} y={1010} s={0.18} f={f} />
      </Cam>
      <Title text="VIRGINIA DARE" sub="HIS GRANDDAUGHTER · BORN 18 AUG 1587" y={230} f={f} inF={vd - 6} size={100} color={C.ivory} />
      <Particles n={40} color="#ffd9a0" seed="dusk" size={[1, 3]} speed={0.2} opacity={0.5} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Years: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const yr = Math.floor(lerp(f, [4, d - 10], [1587, 1590.99], inOut));
  const pages = Math.floor(lerp(f, [0, d], [0, 14]));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #3a2412, #0a0806 70%)'}}>
      <Cam d={d} from={1.0} to={1.08}>
        {new Array(6).fill(0).map((_, i) => {
          const k = (pages + i) % 6;
          const fl = (f * 0.25 + i) % 6 / 6;
          return (
            <div key={i} style={{position: 'absolute', left: 240, top: 560, width: 600, height: 760, background: '#d9c49a', opacity: 0.08 + (i === 5 ? 0.22 : 0), rotate: `${-12 + k * 5 - fl * 30}deg`, transformOrigin: '0% 0%', boxShadow: '0 20px 60px rgba(0,0,0,0.6)'}} />
          );
        })}
        <div style={{position: 'absolute', top: 720, width: '100%', textAlign: 'center', fontFamily: 'Cinzel', fontWeight: 900, fontSize: 260, color: C.amber, textShadow: '0 10px 50px rgba(0,0,0,0.9)'}}>{yr}</div>
      </Cam>
      <Title text="3 YEARS AWAY" sub="WAR WITH SPAIN" y={300} f={f} inF={4} size={96} />
      <Particles n={50} color="#e8c88f" seed="dy" size={[1, 4]} speed={0.3} opacity={0.5} />
      <Vignette />
    </AbsoluteFill>
  );
};

const Arrive: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const gone = wf('arrive', 'gone');
  const bday = wf('arrive', 'birthday');
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.18} y={[0, -40]}>
        <Night f={f} glow={0.6} seed="a" />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {/* empty clearing: palisade ring + foundation outlines */}
          {new Array(22).fill(0).map((_, i) => (
            <rect key={i} x={30 + i * 48} y={1080 - random(`pa${i}`) * 60} width={34} height={420} rx={6} fill="#2d1d10" stroke="#120a05" strokeWidth={3} />
          ))}
          {[0, 1, 2].map((i) => (
            <rect key={i} x={120 + i * 300} y={1540} width={220} height={110} fill="none" stroke="#5a3a22" strokeWidth={6} strokeDasharray="30 16" opacity={0.8} />
          ))}
        </svg>
        <Settlers f={f} fade={lerp(f, [gone - 10, gone + 10], [0, 1])} y={1600} n={9} />
      </Cam>
      <Particles n={30} color="#d8cfc0" seed="foga" size={[40, 120]} speed={0.35} dir={[1, 0]} opacity={0.06} blur={24} />
      <Stamp text="18 AUG 1590" f={f} at={2} x={150} y={200} size={84} rot={-4} color={C.amber} />
      <Tag text="HER 3RD BIRTHDAY" f={f} inF={bday - 4} x={330} y={380} color={C.amber} />
      <Title text="GONE" y={620} f={f} inF={gone - 3} size={170} color={C.ivory} />
      <Vignette strength={0.85} />
    </AbsoluteFill>
  );
};

const Clues: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const c = wf('clues', 'c');
  const r = wf('clues', 'r');
  const o = wf('clues', 'o');
  const post = wf('clues', 'croatoan');
  const toPost = lerp(f, [post - 10, post + 4], [0, 1], inOut);
  const cro = (f >= o ? 3 : f >= r ? 2 : f >= c ? 1 : 0);
  return (
    <AbsoluteFill style={{background: '#070605'}}>
      <div style={{position: 'absolute', inset: 0, translate: `${-toPost * W}px 0px`}}>
        {/* tree */}
        <AbsoluteFill>
          <Night f={f} glow={0.9} seed="c" />
          <div style={{position: 'absolute', left: 200, top: 0, width: 680, height: H, background: 'linear-gradient(90deg,#1a120a,#4a3220 35%,#5a3e28 55%,#2a1c10)', boxShadow: 'inset 0 0 80px #000'}}>
            {new Array(18).fill(0).map((_, i) => (
              <div key={i} style={{position: 'absolute', left: `${random(`bk${i}`) * 95}%`, top: 0, bottom: 0, width: 4 + random(`bw${i}`) * 6, background: 'rgba(15,9,4,0.6)'}} />
            ))}
            <div style={{position: 'absolute', top: 660, width: '100%', textAlign: 'center', fontFamily: 'Cinzel', fontWeight: 900, fontSize: 230, color: '#d9b98a', letterSpacing: 20, textShadow: '0 -3px 0 #1a0e05, 0 0 40px rgba(255,170,80,0.5)'}}>{'CRO'.slice(0, cro)}</div>
          </div>
        </AbsoluteFill>
        {/* post */}
        <AbsoluteFill style={{left: W}}>
          <Night f={f} glow={1.1} seed="c2" />
          <Post f={f} carve={lerp(f, [post - 4, post + 14], [0, 1])} glow={1.3} />
        </AbsoluteFill>
      </div>
      {/* no distress cross */}
      <div style={{position: 'absolute', left: 70, top: 200, display: 'flex', alignItems: 'center', gap: 24, opacity: lerp(f, [0, 8], [0, 1]) * (1 - toPost * 0.4)}}>
        <svg width={120} height={120}>
          <path d="M60 10 L75 45 L110 60 L75 75 L60 110 L45 75 L10 60 L45 45 Z" fill="none" stroke={C.ivory} strokeWidth={6} />
          <line x1={10} y1={110} x2={110} y2={10} stroke={C.blood} strokeWidth={10} />
        </svg>
        <div style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: 46, color: C.ivory, textShadow: '0 4px 14px #000'}}>NO DISTRESS CROSS</div>
      </div>
      <div style={{opacity: 1 - toPost}}><Tag text="CARVED ON A TREE" f={f} inF={c - 4} x={70} y={1190} color={C.amber} /></div>
      <Particles n={40} color={C.fire} seed="embc" size={[2, 4]} speed={0.6} opacity={0.7} />
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

const Island: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const south = wf('island', 'south');
  const people = wf('island', 'people');
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.15} to={1.0}>
        <MapBg f={f} pan={lerp(f, [0, south + 10], [0.45, 1.12], inOut)} south={lerp(f, [4, south + 6], [0, 1])} />
      </Cam>
      <Tag text="ILLUSTRATIVE MAP" f={f} inF={0} x={70} y={1190} color={C.ivory} />
      <Title text="THE CROATOAN PEOPLE" sub="ISLAND TO THE SOUTH" y={200} f={f} inF={people - 6} size={62} color={C.ivory} band />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Storm: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const storm = wf('storm', 'storm');
  const never = wf('storm', 'never');
  const flash = [storm, storm + 22, never + 4].some((t) => f >= t && f < t + 3) ? 1 : 0;
  const away = lerp(f, [storm, never + 10], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.05} to={1.15} rot={[-1.5, 1.5]}>
        <Sea f={f} storm={lerp(f, [storm - 10, storm + 10], [0.2, 1])} sky={['#05070a', '#2a333c']} />
        <Ship x={540 + away * 300} y={1060 - away * 80} s={0.9 - away * 0.55} f={f} tilt={Math.sin(f / 5) * 9 * (0.4 + away)} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {new Array(70).fill(0).map((_, i) => {
            const x = (random(`rx${i}`) * W * 1.4 + f * 18) % (W * 1.4) - 200;
            const y = (random(`ry${i}`) * H + f * 70) % H;
            return <line key={i} x1={x} y1={y} x2={x - 30} y2={y + 90} stroke="#b9c8d4" strokeWidth={2} opacity={0.35} />;
          })}
        </svg>
      </Cam>
      <AbsoluteFill style={{background: '#dfe8f0', opacity: flash * 0.55}} />
      <Stamp text="NEVER RETURNED" f={f} at={never} x={110} y={330} size={84} rot={-7} color={C.ivory} />
      <Vignette strength={0.85} />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const flakes = wf('reveal', 'flakes');
  const smith = wf('reveal', "blacksmith's");
  const mag = lerp(f, [flakes - 8, flakes + 6], [0, 1]);
  const transform = lerp(f, [flakes + 12, flakes + 30], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: '#14100b'}}>
      <Cam d={d} from={1.0} to={1.06}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {/* soil cross-section */}
          {[['#3a2c1c', 300], ['#c9bfa8', 520], ['#4a3622', 780], ['#2e2216', 1120], ['#20170f', 1500]].map(([c, y], i) => (
            <rect key={i} x={0} y={y as number} width={W} height={H} fill={c as string} />
          ))}
          {/* shells in midden layer */}
          {new Array(40).fill(0).map((_, i) => (
            <ellipse key={i} cx={random(`sh${i}`) * W} cy={540 + random(`sy${i}`) * 220} rx={14 + random(`sr${i}`) * 14} ry={8} fill="#efe6d2" opacity={0.7} />
          ))}
          {/* pit */}
          <path d="M300 780 Q540 1180 780 780 Z" fill="#17110a" stroke="#5a4028" strokeWidth={4} />
          {new Array(26).fill(0).map((_, i) => (
            <rect key={i} x={430 + random(`fx${i}`) * 220} y={880 + random(`fy${i}`) * 140} width={6} height={4} fill="#9aa3ad" opacity={0.5 + 0.5 * Math.sin(f / 4 + i)} />
          ))}
          <text x={60} y={500} fontFamily="Cinzel" fontSize={30} fill="#efe6d2" opacity={0.85}>SHELL MIDDEN</text>
          <text x={60} y={1080} fontFamily="Cinzel" fontSize={30} fill="#efe6d2" opacity={0.85}>PIT · DATED TO THE COLONY'S ERA</text>
        </svg>
        {/* magnifier */}
        <div style={{position: 'absolute', left: 560, top: 620, width: 420, height: 420, borderRadius: '50%', border: '14px solid #b48a4a', overflow: 'hidden', background: '#0d0a07', opacity: mag, scale: String(0.6 + 0.4 * mag), boxShadow: '0 20px 60px rgba(0,0,0,0.8)'}}>
          <svg width={420} height={420} style={{position: 'absolute', opacity: 1 - transform}}>
            {new Array(30).fill(0).map((_, i) => (
              <path key={i} d={`M${40 + random(`mx${i}`) * 330} ${40 + random(`my${i}`) * 330} l${10 + random(`ml${i}`) * 18} ${-4 + random(`mm${i}`) * 8} l${-6} ${10} z`} fill="#b8c2cc" opacity={0.6 + 0.4 * Math.sin(f / 3 + i)} />
            ))}
          </svg>
          {/* before → after: flakes become hammer + anvil sparks (illustrative) */}
          <svg width={420} height={420} style={{position: 'absolute', opacity: transform}}>
            <path d="M90 290 L330 290 L300 250 L120 250 Z" fill="#3a3f46" />
            <rect x={170} y={290} width={80} height={70} fill="#2a2e33" />
            <g transform={`rotate(${-30 + Math.sin(f / 3) * 25} 260 140)`}>
              <rect x={250} y={60} width={16} height={150} fill="#6b4526" />
              <rect x={220} y={50} width={80} height={36} fill="#5a6068" />
            </g>
            {new Array(14).fill(0).map((_, i) => (
              <circle key={i} cx={210 + Math.cos(i) * (20 + (f * 3 + i * 9) % 90)} cy={240 - Math.abs(Math.sin(i * 2)) * ((f * 3 + i * 9) % 90)} r={3} fill={C.fire} />
            ))}
          </svg>
        </div>
      </Cam>
      <Title text="IRON FLAKES" sub="2025 · HATTERAS (OLD CROATOAN)" y={140} f={f} inF={smith - 6} size={100} color={C.ivory} />
      <Tag text="BLACKSMITH WASTE (ILLUSTRATIVE)" f={f} inF={flakes + 12} x={70} y={1190} color={C.amber} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Doubt: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ships = wf('doubt', 'ships');
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.1}>
        <Sea f={f} sky={['#1a1712', '#7a6a52']} />
        <Ship x={lerp(f, [ships - 10, d], [1200, 700])} y={1020} s={0.3} f={f} />
        <div style={{position: 'absolute', left: 150, top: 520, width: 780, height: 520, background: '#dccbaa', rotate: '-4deg', boxShadow: '0 30px 70px rgba(0,0,0,0.7)', padding: 44, fontFamily: 'Garamond', color: '#2a2016'}}>
          <div style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: 52}}>FIELD REPORT · 2025</div>
          <div style={{fontSize: 40, marginTop: 24, lineHeight: 1.45}}>Site: Hatteras Island<br />Find: hammerscale<br />Status: announced to press</div>
        </div>
      </Cam>
      <Stamp text="NOT YET PEER-REVIEWED" f={f} at={4} x={110} y={860} size={58} rot={-8} />
      <Tag text="DISPUTED" f={f} inF={ships - 6} x={70} y={1250} color={C.ivory} />
      <Vignette strength={0.75} />
    </AbsoluteFill>
  );
};

const End: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const opts = [
    {t: wf('end', 'join'), label: 'JOINED THE CROATOAN'},
    {t: wf('end', 'inland'), label: 'MOVED INLAND'},
    {t: wf('end', 'die'), label: 'DIED'},
  ];
  const q = wf('end', 'where');
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.12}>
        <Night f={f} glow={0.8} seed="e" />
        <div style={{opacity: lerp(f, [q - 6, q + 10], [0.12, 0.45])}}>
          <Post f={f} carve={1} glow={lerp(f, [q - 4, q + 8], [0.6, 1.4])} x={540} />
        </div>
      </Cam>
      <AbsoluteFill style={{background: 'rgba(5,4,3,0.35)'}} />
      {opts.map((o, i) => {
        const on = lerp(f, [o.t - 4, o.t + 4], [0, 1]);
        const fade = lerp(f, [q - 6, q + 4], [1, 0.45]);
        return (
          <div key={i} style={{position: 'absolute', left: 110, right: 110, top: 380 + i * 150, padding: '18px 0', textAlign: 'center', fontFamily: 'Cinzel', fontWeight: 700, fontSize: 52, color: C.ivory, background: 'rgba(12,8,5,0.82)', border: `3px solid ${C.amber}`, opacity: on * fade, translate: `${(1 - on) * (i % 2 ? 60 : -60)}px 0px`}}>
            <span style={{color: C.amber, marginRight: 18}}>{i + 1}.</span>{o.label}
          </div>
        );
      })}
      <Particles n={40} color="#d8cfc0" seed="foge" size={[40, 110]} speed={0.3} dir={[1, 0]} opacity={0.06} blur={22} />
      <Title text="WHERE DID THEY GO?" y={900} f={f} inF={q - 3} size={80} color={C.amber} band />
      <Tag text="ALL THEORIES · UNSOLVED" f={f} inF={q} x={300} y={1120} color={C.ivory} />
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

export const RoaVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={timing} map={{hook: Hook, gap: Gap, family: Family, years: Years, arrive: Arrive, clues: Clues, island: Island, storm: Storm, reveal: Reveal, doubt: Doubt, end: End}} xfade={8} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 66%, rgba(10,7,4,0.78) 72%, rgba(10,7,4,0.78) 85%, rgba(0,0,0,0) 92%)'}} />
    <Captions words={timing.words} top={1420} active={C.ivory} inactive="#a39a8a" maxWords={4} emph={['croatoan', 'vanished', 'gone', 'storm', 'flakes', 'cro']} emphColor={C.amber}
      style={{fontFamily: 'Garamond', fontWeight: 700, fontSize: 80, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 22px rgba(0,0,0,0.95)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const roaFrames = Math.ceil(timing.duration * FPS);
