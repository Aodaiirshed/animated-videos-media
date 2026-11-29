import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/dsf_scenes.json';

// SecretFootFiles dry run 29 Nov 2026: Iniesta's 2010 World Cup winner and the vest for Dani Jarque.
// Original silhouettes only: no real kits, crests or footage.
const timing = T as unknown as Timing;
const C = {bg: '#050505', gold: '#d4a017', flood: '#f4f1e6', grey: '#2a2a2a', red: '#c0392b', night: '#0b0f1a'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));

const Stadium: React.FC<{f: number; glow?: number; crowd?: number}> = ({f, glow = 1, crowd = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <radialGradient id="fl" cx="50%" cy="0%"><stop offset="0%" stopColor="#fffbe8" stopOpacity={0.55 * glow} /><stop offset="60%" stopColor="#fffbe8" stopOpacity={0} /></radialGradient>
    </defs>
    <rect width={W} height={H} fill={C.night} />
    <rect width={W} height={1100} fill="url(#fl)" />
    {[180, 900].map((x) => <g key={x}><rect x={x - 6} y={120} width={12} height={420} fill="#222" /><rect x={x - 70} y={90} width={140} height={60} fill="#fffbe8" opacity={0.9 * glow} style={{filter: 'drop-shadow(0 0 40px #fff6c8)'}} /></g>)}
    <path d="M0 600 Q540 470 1080 600 L1080 900 L0 900 Z" fill="#141414" />
    {crowd > 0 && new Array(160).fill(0).map((_, i) => <circle key={i} cx={(i % 40) * 27 + 10} cy={630 + Math.floor(i / 40) * 55 + Math.sin(f / 5 + i) * 3 * crowd} r={9} fill="#2b2b2b" />)}
    <rect y={900} width={W} height={1020} fill="#0f3d1e" />
    {new Array(8).fill(0).map((_, i) => <rect key={i} y={900 + i * 130} width={W} height={65} fill="#0c3419" />)}
  </svg>
);

/** Backlit player silhouette (generic, no kit details). pose 0 = run, 1 = arms up with shirt lifted. */
const Player: React.FC<{x: number; y: number; s: number; f: number; lift?: number; vest?: string}> = ({x, y, s, f, lift = 0, vest}) => {
  const run = Math.sin(f / 3) * (1 - lift);
  return (
    <svg width={W} height={H} style={{position: 'absolute', filter: 'drop-shadow(0 0 30px rgba(255,240,200,0.55))'}}>
      <g transform={`translate(${x},${y}) scale(${s})`}>
        <circle cx={0} cy={-300} r={42} fill="#0a0a0a" />
        <path d="M-60 -250 L60 -250 L70 -40 L-70 -40 Z" fill={lift ? '#f2efe6' : '#0a0a0a'} />
        {lift > 0 && vest && <text x={0} y={-150} textAnchor="middle" fontFamily="Oswald" fontWeight={700} fontSize={26} fill="#1f3c8f" transform="rotate(-3)">{vest}</text>}
        {lift > 0 && <path d={`M-62 -250 L62 -250 L${62 + lift * 30} ${-250 - lift * 120} L${-62 - lift * 30} ${-250 - lift * 120} Z`} fill="#0a0a0a" />}
        <path d={`M-58 -240 L${-120 - 40 * lift} ${-120 - 200 * lift + run * 40}`} stroke="#0a0a0a" strokeWidth={30} strokeLinecap="round" />
        <path d={`M58 -240 L${120 + 40 * lift} ${-120 - 200 * lift - run * 40}`} stroke="#0a0a0a" strokeWidth={30} strokeLinecap="round" />
        <path d={`M-30 -40 L${-50 + run * 50} 140`} stroke="#0a0a0a" strokeWidth={36} strokeLinecap="round" />
        <path d={`M30 -40 L${50 - run * 50} 140`} stroke="#0a0a0a" strokeWidth={36} strokeLinecap="round" />
      </g>
    </svg>
  );
};

const Headline: React.FC<{top: number; kicker?: string; text: string; at: number; color?: string; size?: number}> = ({top, kicker, text, at, color = C.flood, size = 96}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top, width: '100%', textAlign: 'center', opacity: lerp(f, [at, at + 6], [0, 1]), scale: String(lerp(f, [at, at + 8], [1.25, 1]))}}>
      {kicker && <div style={{fontFamily: 'Oswald', fontSize: 38, letterSpacing: 10, color: C.gold}}>{kicker}</div>}
      <div style={{fontFamily: 'Bebas', fontSize: size, color, letterSpacing: 3, lineHeight: 1, textShadow: '0 6px 30px #000'}}>{text}</div>
    </div>
  );
};

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const lift = lerp(f, [wf('hook', 'lifted') - 6, wf('hook', 'lifted') + 8], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.08} to={1.22} origin="50% 60%">
        <Stadium f={f} />
        <Player x={540} y={1380} s={1.6} f={f} lift={lift} vest="DANI JARQUE" />
      </Cam>
      <Headline top={230} kicker="WORLD CUP FINAL · 2010" text="THE WINNING GOAL" at={0} />
      <Headline top={1470} text="…FOR A RIVAL'S CAPTAIN" at={wf('hook', 'rival') - 4} color={C.gold} size={80} />
      <Particles n={30} color="#fff6c8" seed="hk" speed={0.6} opacity={0.4} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Ctx: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const et = wf('ctx', 'extra');
  const mins = Math.round(lerp(f, [et - 10, d], [90, 115]));
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.08}><Stadium f={f} glow={0.8} /></Cam>
      <div style={{position: 'absolute', left: 140, right: 140, top: 640, background: '#0b0b0b', border: `6px solid ${C.gold}`, padding: '34px 20px', textAlign: 'center', opacity: lerp(f, [wf('ctx', 'Spain') - 6, wf('ctx', 'Spain')], [0, 1])}}>
        <div style={{fontFamily: 'Bebas', fontSize: 130, color: C.flood, letterSpacing: 6}}>ESP 0 – 0 NED</div>
        <div style={{fontFamily: 'Oswald', fontSize: 64, color: C.gold, letterSpacing: 4}}>{f > et - 10 ? `${mins}' · EXTRA TIME` : 'FINAL'}</div>
      </div>
      <Headline top={250} kicker="JULY 2010" text="JOHANNESBURG" at={wf('ctx', 'Johannesburg') - 6} />
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

const Goal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const shot = wf('goal', 'fires'), win = wf('goal', 'winner');
  const k = lerp(f, [shot - 2, win + 4], [0, 1]);
  const bx = lerp(k, [0, 1], [300, 900]), by = lerp(k, [0, 1], [1500, 760]) - Math.sin(k * Math.PI) * 220;
  const ripple = lerp(f, [win + 2, win + 14], [0, 1]);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Cam d={d} from={1.0} to={1.12} origin="80% 40%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect y={1000} width={W} height={920} fill="#0f3d1e" />
          <rect x={560} y={560} width={460} height={440} fill="none" stroke={C.flood} strokeWidth={14} />
          {new Array(12).fill(0).map((_, i) => <line key={i} x1={560 + i * 40} y1={560} x2={560 + i * 40 + Math.sin(i + f / 2) * 12 * ripple} y2={1000} stroke="#cfcfcf" strokeWidth={2} opacity={0.6} />)}
          {new Array(11).fill(0).map((_, i) => <line key={'h' + i} x1={560} y1={560 + i * 40} x2={1020} y2={560 + i * 40 + Math.sin(i + f / 2) * 10 * ripple} stroke="#cfcfcf" strokeWidth={2} opacity={0.6} />)}
          <circle cx={bx} cy={by} r={30} fill="#fff" style={{filter: 'drop-shadow(0 0 20px #fff)'}} />
          <path d={`M300 1500 Q${(300 + bx) / 2} ${by - 200} ${bx} ${by}`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.35} strokeDasharray="20 18" />
        </svg>
      </Cam>
      <AbsoluteFill style={{background: '#fffbe8', opacity: lerp(f, [win + 2, win + 4, win + 10], [0, 0.7, 0])}} />
      <Headline top={240} kicker="MINUTE" text="116'" at={wf('goal', 'sixteenth') - 6} size={200} color={C.gold} />
      <Headline top={1260} text="1 – 0" at={win + 4} size={150} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Shirt: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tear = lerp(f, [wf('shirt', 'tears') - 4, wf('shirt', 'jersey') + 4], [0, 1]);
  const msg = lerp(f, [wf('shirt', 'Dani') - 4, wf('shirt', 'us') + 2], [0, 1]);
  const words = ['DANI JARQUE', 'SIEMPRE', 'CON NOSOTROS'];
  return (
    <AbsoluteFill style={{background: '#080808'}}>
      <Cam d={d} from={1.0} to={1.18}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M240 520 Q540 460 840 520 L900 1500 L180 1500 Z" fill="#f2efe6" />
          <path d={`M230 ${520 - tear * 700} Q540 ${460 - tear * 700} 850 ${520 - tear * 700} L910 ${1500 - tear * 1300} L170 ${1500 - tear * 1300} Z`} fill="#141414" />
          {words.map((w, i) => (
            <text key={w} x={540} y={820 + i * 150} textAnchor="middle" fontFamily="Oswald" fontWeight={700} fontSize={i ? 104 : 118} fill="#1f3c8f"
              opacity={lerp(msg, [i / 3, i / 3 + 0.25], [0, 1])} transform={`rotate(-3 540 ${820 + i * 150})`}>{w}</text>
          ))}
        </svg>
      </Cam>
      <Headline top={240} kicker="UNDER THE SHIRT" text="“ALWAYS WITH US”" at={wf('shirt', 'always') - 4} size={86} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Who: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const riv = wf('who', 'rivals'), fr = wf('who', 'friends');
  return (
    <AbsoluteFill style={{background: '#0a0a0a'}}>
      <Cam d={d} from={1.0} to={1.06}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect x={90} y={460} width={900} height={700} fill="#151515" stroke={C.gold} strokeWidth={3} />
          <path d="M120 1100 Q400 900 560 980 T960 760" stroke="#2c4a6b" strokeWidth={40} fill="none" opacity={0.6} />
          {[[330, 700, 'ESPANYOL', C.flood], [760, 900, 'BARCELONA', C.gold]].map(([x, y, t, c], i) => (
            <g key={String(t)} opacity={lerp(f, [i ? wf('who', "Barcelona's") - 4 : wf('who', 'Espanyol') - 4, (i ? wf('who', "Barcelona's") : wf('who', 'Espanyol')) + 4], [0, 1])}>
              <circle cx={Number(x)} cy={Number(y)} r={26} fill={String(c)} />
              <text x={Number(x)} y={Number(y) - 50} textAnchor="middle" fontFamily="Bebas" fontSize={70} fill={String(c)}>{t}</text>
            </g>
          ))}
          <line x1={330} y1={700} x2={760} y2={900} stroke={C.red} strokeWidth={8} strokeDasharray="18 14" opacity={lerp(f, [riv - 6, riv + 2], [0, 1])} />
        </svg>
      </Cam>
      {f > fr - 8 && <><Player x={400} y={1640} s={0.8} f={f} /><Player x={680} y={1640} s={0.8} f={f + 9} /></>}
      <Headline top={240} kicker="ESPANYOL CAPTAIN" text="DANI JARQUE" at={0} />
      <Headline top={1230} text="FRIENDS SINCE YOUTH TEAMS" at={fr - 4} size={64} color={C.gold} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Death: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const stop = wf('death', 'stopped.');
  return (
    <AbsoluteFill style={{background: '#050608'}}>
      <Cam d={d} from={1.06} to={1.0}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M600 520 L700 640 L760 800 L860 900 L820 980 L720 900 L640 760 L560 640 Z" fill="#1b2230" stroke="#3a4a63" strokeWidth={4} opacity={lerp(f, [wf('death', 'Italy') - 6, wf('death', 'Italy')], [0, 1])} />
          <circle cx={680} cy={700} r={14} fill={C.gold} opacity={lerp(f, [wf('death', 'Italy'), wf('death', 'Italy') + 4], [0, 1])} />
          <path d={`M80 1150 ${new Array(46).fill(0).map((_, i) => { const x = 80 + i * 20; const beat = f < stop && i % 12 === Math.floor(f / 2) % 12; return `L${x} ${1150 - (beat ? 90 : 0)}`; }).join(' ')}`} stroke={f < stop ? C.red : '#555'} strokeWidth={6} fill="none" />
        </svg>
      </Cam>
      <Headline top={240} kicker="AUGUST 2009" text="PRE-SEASON · ITALY" at={0} size={80} />
      <Headline top={1260} text="26" at={wf('death', 'twenty-six') - 4} size={200} />
      <Vignette strength={0.75} />
    </AbsoluteFill>
  );
};

const Dark: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#06070a'}}>
      <Cam d={d} from={1.15} to={1.0}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect x={620} y={380} width={300} height={460} fill="#1b2433" />
          {new Array(40).fill(0).map((_, i) => <line key={i} x1={620 + random(`r${i}`) * 300} y1={380 + ((f * 18 + i * 37) % 460)} x2={612 + random(`r${i}`) * 300} y2={410 + ((f * 18 + i * 37) % 460)} stroke="#6c7a90" strokeWidth={3} opacity={0.6} />)}
        </svg>
        <Player x={380} y={1500} s={1.1} f={0} />
      </Cam>
      <Headline top={250} kicker="IN HIS OWN WORDS, LATER" text="“NO FEELING, NO PASSION”" at={wf('dark', 'feeling') - 6} size={74} />
      <Headline top={1260} text="HE ASKED FOR HELP" at={wf('dark', 'help.') - 6} size={70} color={C.gold} />
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const disp = wf('payoff', 'display');
  return (
    <AbsoluteFill style={{background: '#0a0906'}}>
      <Cam d={d} from={1.0} to={1.16}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <polygon points={`540,0 ${540 - 360 * lerp(f, [disp - 10, disp], [0.3, 1])},1500 ${540 + 360 * lerp(f, [disp - 10, disp], [0.3, 1])},1500`} fill="#fff6d0" opacity={0.12} />
          <rect x={230} y={560} width={620} height={800} fill="#131313" stroke={C.gold} strokeWidth={10} />
          <path d="M330 640 Q540 600 750 640 L780 1260 L300 1260 Z" fill="#f2efe6" />
          <text x={540} y={900} textAnchor="middle" fontFamily="Oswald" fontWeight={700} fontSize={62} fill="#1f3c8f" transform="rotate(-3 540 900)">DANI JARQUE</text>
          <text x={540} y={990} textAnchor="middle" fontFamily="Oswald" fontWeight={700} fontSize={44} fill="#1f3c8f" transform="rotate(-3 540 990)">SIEMPRE CON NOSOTROS</text>
          <rect x={230} y={560} width={620} height={800} fill="url(#none)" stroke="#fff" strokeOpacity={0.15} strokeWidth={2} />
        </svg>
      </Cam>
      <Headline top={240} kicker="NOV 2010" text="GIVEN TO ESPANYOL" at={wf('payoff', 'gave') - 4} size={86} />
      <Headline top={1420} text="ON DISPLAY IN THEIR STADIUM" at={disp - 4} size={58} color={C.gold} />
      <Particles n={30} color="#fff6c8" seed="py" speed={0.3} opacity={0.35} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.22} to={1.08} origin="50% 60%">
        <Stadium f={f} glow={lerp(f, [0, d], [0.6, 1])} />
        <Player x={540} y={1380} s={1.6} f={f} lift={1} vest="DANI JARQUE" />
      </Cam>
      <Headline top={240} text="SOME GOALS WIN TROPHIES" at={wf('loop', 'trophies.') - 8} size={74} />
      <Headline top={1300} text="THIS ONE CARRIED A FRIEND" at={wf('loop', 'carried') - 4} size={72} color={C.gold} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

export const DryFootVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={timing} map={{hook: Hook, ctx: Ctx, goal: Goal, shirt: Shirt, who: Who, death: Death, dark: Dark, payoff: Payoff, loop: Loop}} />
    <Captions words={timing.words} top={1560} active="#ffffff" inactive="#b3a27a" maxWords={3} emph={['World', 'rival', 'Iniesta', 'winner', 'Jarque', 'rivals', 'friends', 'heart', 'help', 'display', 'friend']} emphColor={C.gold}
      style={{fontFamily: 'Oswald', fontWeight: 700, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    <Grain opacity={0.09} />
  </AbsoluteFill>
);
export const dryFootFrames = Math.ceil(timing.duration * FPS) + 6;
