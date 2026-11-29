import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/dnoor_scenes.json';

// Daftar Noor dry run 29 Nov 2026: Abu Bakr gives everything (Tirmidhi 3675, hasan). No people drawn: objects, light, places.
const timing = T as unknown as Timing;
const C = {night: '#0b0a1a', indigo: '#1a1838', umber: '#2a1a10', gold: '#e8b85a', lamp: '#ffd889', ivory: '#f3ead6', sand: '#c9a36a'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));

const Sky: React.FC<{f: number; warm?: number}> = ({f, warm = 0}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.night} 0%, ${C.indigo} 55%, ${warm ? '#3a2614' : C.umber} 100%)`}}>
    <svg width={W} height={H} style={{position: 'absolute'}}>
      {new Array(70).fill(0).map((_, i) => <circle key={i} cx={random(`s${i}`) * W} cy={random(`t${i}`) * 900} r={1 + random(`r${i}`) * 2.5} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(f / 30 + i))} />)}
    </svg>
  </AbsoluteFill>
);

const Lamp: React.FC<{x: number; y: number; s?: number; f: number; on?: number}> = ({x, y, s = 1, f, on = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <circle r={220} fill={C.lamp} opacity={0.12 * on * (0.9 + 0.1 * Math.sin(f / 4))} />
      <path d="M-70 40 Q0 90 70 40 L50 70 Q0 100 -50 70 Z" fill="#8a5a24" />
      <path d="M-60 40 Q0 -10 60 40 Z" fill="#b07a34" />
      <path d={`M0 0 q${10 * Math.sin(f / 3)} -40 0 -70 q-${10 * Math.sin(f / 4)} 30 0 70`} fill={C.lamp} opacity={on} style={{filter: `drop-shadow(0 0 24px ${C.lamp})`}} />
    </g>
  </svg>
);

/** A heap of coins; `part` splits it (0..1 of the heap moved by `move` px to the right). */
const Coins: React.FC<{x: number; y: number; f: number; part?: number; move?: number; seed: string; n?: number}> = ({x, y, f, part = 0, move = 0, seed, n = 90}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    {new Array(n).fill(0).map((_, i) => {
      const r = random(`${seed}${i}`), a = random(`${seed}a${i}`);
      const cx = x + (r - 0.5) * 300 * (1 - a * 0.6), cy = y - a * 150;
      const moved = i / n < part;
      return <ellipse key={i} cx={cx + (moved ? move : 0)} cy={cy} rx={26} ry={10} fill={i % 3 ? C.gold : '#c9973c'} stroke="#7a5418" strokeWidth={2} opacity={0.95} />;
    })}
  </svg>
);

const Arabic: React.FC<{t: string; y: number; at: number; size?: number; color?: string; kufi?: boolean}> = ({t, y, at, size = 96, color = C.ivory, kufi = false}) => {
  const f = useCurrentFrame();
  return (
    <div dir="rtl" lang="ar" style={{position: 'absolute', top: y, left: 60, right: 60, textAlign: 'center', fontFamily: kufi ? 'ReemKufi' : 'Amiri', fontWeight: 700, fontSize: size, lineHeight: 1.5, color,
      opacity: lerp(f, [at, at + 10], [0, 1]), translate: `0px ${lerp(f, [at, at + 12], [24, 0])}px`, textShadow: '0 4px 24px #000'}}>{t}</div>
  );
};

const Door: React.FC<{x: number; y: number; f: number; light?: number}> = ({x, y, f, light = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <g transform={`translate(${x},${y})`}>
      <rect x={-260} y={-460} width={520} height={560} fill="#3a2a1c" />
      <path d="M-150 100 L-150 -260 Q0 -400 150 -260 L150 100 Z" fill={light ? `rgba(255,216,137,${0.25 + 0.5 * light})` : '#120c08'} />
      <path d="M-150 100 L-150 -260 Q0 -400 150 -260 L150 100" fill="none" stroke={C.gold} strokeWidth={6} />
    </g>
  </svg>
);

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const empty = lerp(f, [wf('hook', 'يملك…') - 4, wf('hook', 'شيئًا.')], [0, 1]);
  return (
    <AbsoluteFill>
      <Sky f={f} warm={1} />
      <Cam d={d} from={1.15} to={1.3} origin="50% 60%">
        <Lamp x={840} y={700} s={1.1} f={f} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect x={300} y={1040} width={480} height={260} rx={20} fill="#5a3a1c" stroke={C.gold} strokeWidth={6} />
          <path d={`M300 1040 L780 1040 L${760 - empty * 40} ${880 - empty * 30} L${320 + empty * 40} ${880 - empty * 30} Z`} fill="#6b4622" />
        </svg>
        <Coins x={540} y={1180 + empty * 500} f={f} seed="hk" n={Math.round(90 * (1 - empty * 0.9))} />
        {new Array(24).fill(0).map((_, i) => {
          const k = ((f * 2 + i * 9) % 60) / 60;
          return <div key={i} style={{position: 'absolute', left: 420 + random(`c${i}`) * 240, top: 1100 + k * 600, width: 40, height: 16, borderRadius: 20, background: C.gold, opacity: empty > 0.05 ? 1 - k : 0}} />;
        })}
      </Cam>
      <Arabic t="كلَّ ما يملك" y={240} at={0} size={112} color={C.gold} kufi />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Ctx: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const race = lerp(f, [wf('ctx', 'أسبقُ') - 6, d], [0, 1]);
  return (
    <AbsoluteFill>
      <Sky f={f} />
      <Cam d={d} from={1.0} to={1.08} x={[0, -40]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {[0, 1, 2, 3].map((i) => {
            const lit = lerp(f, [wf('ctx', ['أمرَ', 'أصحابَه', 'فقال', 'نفسه:'][i]) - 2, wf('ctx', ['أمرَ', 'أصحابَه', 'فقال', 'نفسه:'][i]) + 6], [0, 1]);
            return <g key={i}><path d={`M${60 + i * 260} 1300 L${60 + i * 260} 820 Q${190 + i * 260} 660 ${320 + i * 260} 820 L${320 + i * 260} 1300`} fill={`rgba(255,216,137,${0.12 * lit})`} stroke={lit > 0.5 ? '#8a6a3a' : '#4a3a2a'} strokeWidth={26} /></g>;
          })}
          <rect y={1300} width={W} height={620} fill="#2d2014" />
          <path d="M100 1600 Q540 1420 980 1600" stroke={C.sand} strokeWidth={4} fill="none" opacity={0.6} />
          {[0, 1].map((i) => <circle key={i} cx={140 + race * (i ? 640 : 760)} cy={1600 - Math.sin((140 + race * (i ? 640 : 760) - 100) / 880 * Math.PI) * 160} r={20} fill={i ? C.ivory : C.gold} opacity={race > 0 ? 1 : 0} style={{filter: `drop-shadow(0 0 20px ${i ? C.ivory : C.gold})`}} />)}
        </svg>
      </Cam>
      <Arabic t="الصدقة" y={250} at={wf('ctx', 'بالصدقة،') - 6} size={110} color={C.gold} kufi />
      <Arabic t="«اليومَ أسبقُ أبا بكر»" y={420} at={wf('ctx', 'اليومَ') - 6} size={72} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Half: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const split = lerp(f, [wf('half', 'بنصفِ') - 4, wf('half', 'مالِه.') + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Sky f={f} warm={1} />
      <Cam d={d} from={1.05} to={1.0}><Coins x={540} y={1150} f={f} part={0.5} move={split * 260} seed="hf" n={100} /></Cam>
      <Arabic t="النصف" y={300} at={wf('half', 'بنصفِ') - 4} size={130} color={C.gold} kufi />
      <svg width={W} height={H} style={{position: 'absolute'}}><line x1={540} y1={900} x2={540} y2={1300} stroke={C.ivory} strokeWidth={4} strokeDasharray="14 12" opacity={split} /></svg>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Q1: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Sky f={f} />
      <Cam d={d} from={1.0} to={1.1}><Door x={540} y={1260} f={f} light={0.4} /><Coins x={540} y={1330} f={f} seed="q1" n={45} /></Cam>
      <Arabic t="ما أبقيتَ لأهلك؟" y={260} at={wf('q1', 'أبقيتَ') - 8} size={100} />
      <Arabic t="مثلَه" y={500} at={wf('q1', 'مثلَه.') - 4} size={110} color={C.gold} kufi />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const All: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const go = lerp(f, [wf('all', 'بكلِّ') - 6, d], [0, 1]);
  return (
    <AbsoluteFill>
      <Sky f={f} warm={1} />
      <Cam d={d} from={1.0} to={1.12}>
        <Coins x={540} y={1150 - go * 120} f={f} seed="al" n={180} />
        <Particles n={50} color={C.lamp} seed="al" speed={0.8} opacity={0.5 * go} />
      </Cam>
      <Arabic t="كلّ ما عنده" y={280} at={wf('all', 'بكلِّ') - 6} size={120} color={C.gold} kufi />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Q2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Sky f={f} />
      <Cam d={d} from={1.12} to={1.0}><Door x={540} y={1260} f={f} light={0} /></Cam>
      <Arabic t="ما أبقيتَ لأهلك؟" y={300} at={wf('q2', 'أبقيتَ') - 8} size={100} />
      <svg width={W} height={H} style={{position: 'absolute'}}><text x={540} y={1180} textAnchor="middle" fontFamily="Amiri" fontSize={200} fill={C.ivory} opacity={lerp(f, [wf('q2', 'لأهلك؟') - 4, wf('q2', 'لأهلك؟') + 8], [0, 0.4])}>؟</text></svg>
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Answer: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const a = wf('answer', 'اللهَ');
  return (
    <AbsoluteFill>
      <Sky f={f} warm={1} />
      <Cam d={d} from={1.0} to={1.1}>
        <Door x={540} y={1300} f={f} light={lerp(f, [a - 10, a + 10], [0, 1])} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {new Array(14).fill(0).map((_, i) => <polygon key={i} points={`540,1100 ${540 + Math.cos(i / 14 * Math.PI * 2 + f / 90) * 900},${1100 + Math.sin(i / 14 * Math.PI * 2 + f / 90) * 900} ${540 + Math.cos(i / 14 * Math.PI * 2 + f / 90 + 0.08) * 900},${1100 + Math.sin(i / 14 * Math.PI * 2 + f / 90 + 0.08) * 900}`} fill={C.lamp} opacity={0.08 * lerp(f, [a - 10, a + 10], [0, 1])} />)}
        </svg>
      </Cam>
      <Arabic t="«أبقيتُ لهم اللهَ ورسولَه»" y={330} at={wf('answer', 'أبقيتُ') - 6} size={92} color={C.gold} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Umar: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const stop = lerp(f, [0, wf('umar', 'أبدًا.')], [0, 1]);
  return (
    <AbsoluteFill>
      <Sky f={f} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect y={1300} width={W} height={620} fill="#2d2014" />
        <path d="M100 1600 Q540 1420 980 1600" stroke={C.sand} strokeWidth={4} fill="none" opacity={0.6} />
        <circle cx={900} cy={1560} r={22} fill={C.gold} style={{filter: `drop-shadow(0 0 26px ${C.gold})`}} />
        <circle cx={540 + 160 * (1 - stop)} cy={1450} r={20} fill={C.ivory} opacity={0.6 + 0.4 * (1 - stop)} />
      </svg>
      <Arabic t="«لا أسبقُه إلى شيءٍ أبدًا»" y={330} at={wf('umar', 'أسبقُه') - 6} size={88} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Lesson: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tilt = lerp(f, [wf('lesson', 'القلب') - 8, wf('lesson', 'يقين.')], [0, 1]);
  return (
    <AbsoluteFill>
      <Sky f={f} warm={1} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(540 980) rotate(${-8 * tilt})`}>
          <line x1={-320} y1={0} x2={320} y2={0} stroke={C.gold} strokeWidth={10} />
          <line x1={-320} y1={0} x2={-320} y2={180} stroke={C.gold} strokeWidth={3} />
          <line x1={320} y1={0} x2={320} y2={180} stroke={C.gold} strokeWidth={3} />
          <ellipse cx={-320} cy={190} rx={120} ry={24} fill="#7a5418" />
          <ellipse cx={320} cy={190} rx={120} ry={24} fill="#7a5418" />
          {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={-360 + i * 20} cy={170 - (i % 2) * 14} rx={24} ry={9} fill={C.gold} />)}
          <circle cx={320} cy={150} r={34 + 6 * Math.sin(f / 6)} fill={C.lamp} opacity={0.4 + 0.6 * tilt} style={{filter: `drop-shadow(0 0 40px ${C.lamp})`}} />
        </g>
        <line x1={540} y1={980} x2={540} y2={1300} stroke={C.gold} strokeWidth={10} />
      </svg>
      <Arabic t="الدرس" y={240} at={0} size={84} color={C.gold} kufi />
      <Arabic t="ما في اليد" y={1240} at={wf('lesson', 'اليد…') - 4} size={64} color={C.sand} />
      <Arabic t="ما في القلب" y={1330} at={wf('lesson', 'القلب') - 4} size={64} color={C.lamp} />
      <AbsoluteFill style={{background: C.lamp, opacity: lerp(f, [wf('lesson', 'يقين.') - 2, wf('lesson', 'يقين.') + 2, wf('lesson', 'يقين.') + 14], [0, 0.25, 0])}} />
      <div dir="rtl" style={{position: 'absolute', bottom: 120, width: '100%', textAlign: 'center', fontFamily: 'Naskh', fontSize: 38, color: '#d8cdb4', opacity: lerp(f, [10, 24], [0, 0.95])}}>رواه الترمذي (٣٦٧٥) وأبو داود (١٦٧٨) · حسن</div>
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

export const DryNoorVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.night}}>
    <FontFaces />
    <Scenes timing={timing} map={{hook: Hook, ctx: Ctx, half: Half, q1: Q1, all: All, q2: Q2, answer: Answer, umar: Umar, lesson: Lesson}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1450, height: 230, background: 'linear-gradient(0deg, rgba(0,0,0,0), rgba(0,0,0,0.5) 30%, rgba(0,0,0,0.5) 70%, rgba(0,0,0,0))'}} />
    <Captions words={timing.words} top={1480} rtl active="#fff6e0" inactive="#b9a98a" maxWords={3} emph={['كلَّ', 'النصف', 'بكلِّ', 'اللهَ', 'ورسولَه.', 'أبدًا.', 'يقين.']} emphColor={C.gold}
      style={{fontFamily: 'Naskh', fontWeight: 700, fontSize: 82, lineHeight: 1.45, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.06} />
  </AbsoluteFill>
);
export const dryNoorFrames = Math.ceil(timing.duration * FPS) + 6;
