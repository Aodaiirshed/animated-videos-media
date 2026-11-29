import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/funny_scenes.json';

const timing = T as unknown as Timing;
const C = {bg: '#040a18', ink: '#0b1730', cyan: '#3ef0ff', coral: '#ff4d6d', mint: '#5dffb0', violet: '#9b7bff', nerve: '#ffe27a', skin: '#ffb3c1', bone: '#e9f2ff', fill: '#141d3c', muscle: '#ff6b81'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';

/* ---------- shared pieces (Bg / Hud / Focus / Tag pattern from the 27–28 Nov kit) ---------- */
const Bg: React.FC<{tint?: string; f: number}> = ({tint = C.cyan, f}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, #12285a 0%, ${C.ink} 40%, ${C.bg} 80%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.12}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.6) % 72)} x2={W} y2={i * 72 + ((f * 0.6) % 72)} stroke={tint} strokeWidth={1} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={tint} strokeWidth={1} />)}
    </svg>
  </AbsoluteFill>
);

const Hud: React.FC<{label: string; value: string; x: number; y: number; color?: string; delay?: number; size?: number; align?: 'left' | 'right'}> = ({label, value, x, y, color = C.cyan, delay = 0, size = 56, align = 'left'}) => {
  const f = useCurrentFrame();
  const o = lerp(f, [delay, delay + 10], [0, 1]);
  return (
    <div style={{position: 'absolute', [align === 'left' ? 'left' : 'right']: x, top: y, textAlign: align, fontFamily: sora, color, opacity: o, translate: `${(1 - o) * (align === 'left' ? -30 : 30)}px 0px`}}>
      <div style={{fontSize: 34, letterSpacing: 5, opacity: 0.9, fontWeight: 600}}>{label}</div>
      <div style={{fontSize: size, fontWeight: 800, textShadow: `0 0 24px ${color}`, lineHeight: 1.05}}>{value}</div>
    </div>
  );
};

const Focus: React.FC<{fx: number; fy: number; s: number; cx?: number; cy?: number; rot?: number; children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 800, rot = 0, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 1000, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) rotate(${rot}deg) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>
    {children}
  </div>
);

const Tag: React.FC<{x: number; y: number; color: string; text: string; o: number; size?: number}> = ({x, y, color, text, o, size = 48}) => (
  <div style={{position: 'absolute', left: x, top: y - 34, opacity: o, scale: String(0.8 + 0.2 * o), fontFamily: sora, fontWeight: 800, fontSize: size, color, padding: '6px 18px', border: `4px solid ${color}`, borderRadius: 14, background: 'rgba(4,10,24,0.78)', boxShadow: `0 0 24px ${color}`, whiteSpace: 'nowrap'}}>{text}</div>
);

const Doctor: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 60, right: 60, top: 190, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 40, color: '#e8fbff', padding: '14px 10px', borderRadius: 18, background: 'rgba(4,10,24,0.8)', border: `2px solid ${C.cyan}`, opacity: o}}>
    Numbness that keeps coming back? Talk to a doctor.
  </div>
);

/* ---------- the arm: front view, palm forward, right arm (thumb on the viewer's left, little finger on the right) ---------- */
const NERVE_UP = 'M520 -260 C540 0 560 250 568 440 C574 520 602 555 600 600';
const NERVE_DOWN = 'M600 600 C598 640 575 660 565 720 C556 820 556 950 556 1040 C556 1100 560 1150 566 1190 L566 1322';
const NERVE_RING = 'M563 1172 C550 1200 543 1230 541 1360';
const HUMERUS = 'M488 -270 L532 -270 L534 500 C560 530 594 552 612 574 C618 598 602 612 586 606 C560 600 540 610 510 612 C480 610 455 605 440 600 C426 590 440 560 486 500 Z';
const FING = [
  {x: 462, len: 165},
  {x: 497, len: 188},
  {x: 532, len: 172},
  {x: 566, len: 132},
];
type ArmP = {f: number; nerve?: number; bones?: number; muscle?: number; zap?: number; zapUp?: number; fingers?: number; tingle?: number; neck?: number; bump?: number; skinO?: number};
const Arm: React.FC<ArmP> = ({f, nerve = 0.5, bones = 0.5, muscle = 0.3, zap = -1, zapUp = -1, fingers = 0, tingle = 0, neck = 0, bump = 0, skinO = 1}) => {
  const shapes = (
    <>
      <path d="M415 -280 L585 -280 C590 100 588 400 590 560 L430 560 C425 400 412 100 415 -280 Z" />
      <ellipse cx={510} cy={600} rx={88} ry={70} />
      <circle cx={594} cy={592} r={27} />
      <path d="M428 600 L592 600 C585 800 575 950 566 1050 L452 1050 C446 950 436 800 428 600 Z" />
      <rect x={444} y={1030} width={134} height={200} rx={50} />
      {FING.map((g, i) => <rect key={i} x={g.x - 16} y={1190} width={32} height={g.len} rx={16} />)}
      <rect x={420} y={1060} width={34} height={150} rx={17} transform="rotate(28 437 1070)" />
    </>
  );
  const fg = 0.75 + 0.25 * Math.sin(f / 3);
  return (
    <svg width={1000} height={1000} viewBox="0 0 1000 1000" style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id="ag"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <filter id="abig"><feGaussianBlur stdDeviation="14" /></filter>
        <clipPath id="ringhalf"><rect x={532} y={1150} width={60} height={260} /></clipPath>
      </defs>
      {neck > 0 && (
        <g opacity={neck}>
          <path d="M150 -820 L150 -470 C250 -380 380 -340 415 -280" stroke={C.skin} strokeOpacity={0.6} strokeWidth={4} fill="none" />
          <path d="M330 -820 L330 -560 C400 -470 560 -400 585 -280" stroke={C.skin} strokeOpacity={0.6} strokeWidth={4} fill="none" />
          {new Array(8).fill(0).map((_, i) => <rect key={i} x={215} y={-800 + i * 52} width={60} height={42} rx={10} fill={C.bone} fillOpacity={0.12} stroke={C.bone} strokeOpacity={0.6} strokeWidth={2} />)}
          <path d="M275 -460 C360 -420 470 -340 520 -260" stroke={C.nerve} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.9} />
          <path d="M275 -410 C360 -380 460 -320 520 -260" stroke={C.nerve} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.9} />
          <text x={140} y={-440} fill={C.cyan} fontFamily={sora} fontWeight={700} fontSize={36} textAnchor="end">SPINE</text>
        </g>
      )}
      {/* skin: stroke pass, then opaque fill pass = clean union outline */}
      <g stroke={C.skin} strokeWidth={9} strokeOpacity={0.85 * skinO} fill="none" filter="url(#ag)">{shapes}</g>
      <g fill={C.fill} stroke="none">{shapes}</g>
      {/* muscles */}
      <g opacity={muscle} fill={C.muscle} fillOpacity={0.28} stroke={C.muscle} strokeOpacity={0.7} strokeWidth={3}>
        <ellipse cx={470} cy={200} rx={46} ry={270} />
        <ellipse cx={548} cy={210} rx={36} ry={250} />
        <ellipse cx={540} cy={800} rx={40} ry={180} />
        <ellipse cx={476} cy={810} rx={38} ry={175} />
      </g>
      {/* bones */}
      <g opacity={bones} fill={C.bone} fillOpacity={0.14} stroke={C.bone} strokeOpacity={0.75} strokeWidth={3}>
        <path d={HUMERUS} />
        <path d="M462 628 L486 628 L478 1035 L456 1035 Z" />
        <path d="M534 612 Q548 596 564 612 L566 1035 L544 1035 Z" />
        {FING.map((g, i) => <line key={i} x1={g.x} y1={1210} x2={g.x} y2={1190 + g.len - 18} strokeWidth={8} strokeLinecap="round" />)}
      </g>
      {bump > 0 && <circle cx={606} cy={588} r={30 + 6 * Math.sin(f / 4)} fill="none" stroke={C.cyan} strokeWidth={5} opacity={bump} filter="url(#ag)" />}
      {/* fingers lit: little finger + ulnar half of ring finger */}
      {fingers > 0 && (
        <g opacity={fingers * fg} filter="url(#ag)">
          <rect x={566 - 16} y={1190} width={32} height={132} rx={16} fill={C.coral} fillOpacity={0.55} stroke={C.coral} strokeWidth={5} />
          <g clipPath="url(#ringhalf)"><rect x={532 - 16} y={1190} width={32} height={172} rx={16} fill={C.coral} fillOpacity={0.55} stroke={C.coral} strokeWidth={5} /></g>
        </g>
      )}
      {tingle > 0 && new Array(26).fill(0).map((_, i) => {
        const ring = i % 2 === 0;
        const x = ring ? 534 + random('tx' + i) * 14 : 552 + random('tx' + i) * 28;
        const y = 1200 + random('ty' + i) * (ring ? 160 : 120);
        const tw = Math.max(0, Math.sin(f / 2.5 + random('tp' + i) * 6));
        return <g key={i} opacity={tingle * (0.4 + 0.6 * tw)}><circle cx={x} cy={y} r={7 + tw * 6} fill={C.mint} opacity={0.45} /><circle cx={x} cy={y} r={3 + tw * 3} fill="#fff" /></g>;
      })}
      {/* ulnar nerve */}
      <g>
        <path d={NERVE_UP} stroke={C.nerve} strokeWidth={16} fill="none" strokeLinecap="round" opacity={nerve * 0.3} filter="url(#abig)" />
        <path d={NERVE_DOWN} stroke={C.nerve} strokeWidth={16} fill="none" strokeLinecap="round" opacity={nerve * 0.3} filter="url(#abig)" />
        {[NERVE_UP, NERVE_DOWN, NERVE_RING].map((p, i) => <path key={i} d={p} stroke={C.nerve} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.2 + nerve * 0.8} />)}
        {zap >= 0 && zap <= 1 && [NERVE_DOWN, NERVE_RING].map((p, i) => (
          <path key={i} d={p} stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="0.18 3" strokeDashoffset={0.18 - (i ? Math.max(0, zap * 1.4 - 0.4) : zap) * 1.18} filter="url(#ag)" />
        ))}
        {zapUp >= 0 && zapUp <= 1 && (
          <path d={NERVE_UP} stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="0.18 3" strokeDashoffset={0.18 - (1 - zapUp) * 1.18} filter="url(#ag)" />
        )}
      </g>
    </svg>
  );
};

/* ---------- elbow cross-section (front of elbow up, back of elbow down) ---------- */
const XSec: React.FC<{f: number; press?: number; labels?: number; fire?: number}> = ({f, press = 0, labels = 1, fire = 0}) => {
  const ny = 958 - press * 24, nrx = 26 + press * 12, nry = 26 - press * 13;
  const slabY = 1300 - press * 262;
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <filter id="xg"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <clipPath id="xclip"><ellipse cx={540} cy={800} rx={340} ry={300} /></clipPath>
      </defs>
      <ellipse cx={540} cy={800} rx={340} ry={300} fill={C.fill} stroke={C.skin} strokeWidth={8} filter="url(#xg)" />
      <ellipse cx={540} cy={800} rx={322} ry={283} fill="none" stroke={C.skin} strokeOpacity={0.4} strokeWidth={2} strokeDasharray="8 8" />
      <g clipPath="url(#xclip)" fill={C.muscle} fillOpacity={0.3} stroke={C.muscle} strokeOpacity={0.75} strokeWidth={3}>
        <ellipse cx={540} cy={625} rx={225} ry={105} />
        <ellipse cx={295} cy={770} rx={70} ry={125} />
        <ellipse cx={795} cy={690} rx={70} ry={85} />
        <ellipse cx={420} cy={985} rx={120} ry={70} />
      </g>
      <path d="M330 800 C330 740 450 730 540 740 C640 745 740 760 790 820 C820 860 815 905 790 915 C760 925 735 900 720 885 C680 880 620 890 540 890 C440 890 330 870 330 800 Z" fill={C.bone} fillOpacity={0.2} stroke={C.bone} strokeWidth={4} />
      {/* ulnar nerve with fascicles */}
      <g filter="url(#xg)">
        <ellipse cx={748} cy={ny} rx={nrx} ry={nry} fill={C.nerve} fillOpacity={0.35 + fire * 0.5} stroke={C.nerve} strokeWidth={5} />
        {[[-9, -6], [8, -7], [0, 7], [-10, 6], [11, 5]].map(([dx, dy], i) => <circle key={i} cx={748 + dx * (nrx / 26)} cy={ny + dy * (nry / 26)} r={4} fill={C.nerve} />)}
        {fire > 0 && new Array(8).fill(0).map((_, i) => {
          const a = (i / 8) * Math.PI * 2 + f / 3;
          const r1 = 40, r2 = 40 + 40 * fire * (0.6 + 0.4 * Math.sin(f / 2 + i));
          return <line key={i} x1={748 + Math.cos(a) * r1} y1={ny + Math.sin(a) * r1} x2={748 + Math.cos(a) * r2} y2={ny + Math.sin(a) * r2} stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={fire} />;
        })}
      </g>
      {/* table edge pushing in from behind */}
      {press > 0 && (
        <g>
          <rect x={560} y={slabY} width={420} height={250} rx={20} fill="#2a3a5c" stroke="#9fb3d1" strokeWidth={5} />
          <text x={770} y={slabY + 110} fill="#cfe0ff" fontFamily={sora} fontWeight={800} fontSize={44} textAnchor="middle">TABLE EDGE</text>
        </g>
      )}
      {labels > 0 && (
        <g opacity={labels} fontFamily={sora} fontWeight={800}>
          <text x={540} y={470} fill={C.cyan} fontSize={36} textAnchor="middle" letterSpacing={5}>FRONT OF ELBOW</text>
          <text x={540} y={640} fill="#fff" fontSize={40} textAnchor="middle">MUSCLE</text>
          <text x={530} y={830} fill={C.bone} fontSize={40} textAnchor="middle">HUMERUS</text>
        </g>
      )}
    </svg>
  );
};

/* ---------- side-view arm for bending (elbow at 500,700; forearm angle a from straight down) ---------- */
const SideArm: React.FC<{f: number; a: number; stretch?: number}> = ({f, a, stretch = 0}) => {
  const r = (a * Math.PI) / 180;
  const ux = Math.sin(r), uy = Math.cos(r); // forearm direction (towards the front/right as it bends)
  const nx = -uy, ny = ux; // back-of-forearm normal... rotated left
  const J = {x: 500, y: 700};
  const R = 62;
  const p1 = {x: J.x - R, y: 700};
  const p2 = {x: J.x + (-Math.cos(r)) * R, y: J.y + Math.sin(r) * R};
  const end = {x: p2.x + ux * 430, y: p2.y + uy * 430};
  const large = 0;
  const nervePath = `M${J.x - R} 240 L${p1.x} ${p1.y} A${R} ${R} 0 ${large} 0 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} L${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
  const fore = `rotate(${-a} ${J.x} ${J.y})`;
  const tint = interpolate(stretch, [0, 1], [0, 1], clamp);
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs><filter id="sg"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
      <g stroke={C.skin} strokeWidth={9} strokeOpacity={0.85} fill="none" filter="url(#sg)">
        <rect x={420} y={180} width={160} height={560} rx={70} />
        <g transform={fore}><rect x={428} y={640} width={144} height={520} rx={66} /></g>
      </g>
      <g fill={C.fill}>
        <rect x={420} y={180} width={160} height={560} rx={70} />
        <g transform={fore}><rect x={428} y={640} width={144} height={520} rx={66} /></g>
      </g>
      <g fill={C.bone} fillOpacity={0.15} stroke={C.bone} strokeOpacity={0.7} strokeWidth={3}>
        <rect x={485} y={200} width={34} height={500} rx={14} />
        <circle cx={J.x} cy={J.y} r={44} />
        <g transform={fore}><rect x={484} y={720} width={32} height={410} rx={14} /></g>
      </g>
      <path d={nervePath} stroke={C.nerve} strokeWidth={9 - tint * 3} fill="none" strokeLinecap="round" filter="url(#sg)" />
      <path d={nervePath} stroke={C.coral} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray={`${4 + tint * 10} ${18 + tint * 22}`} strokeDashoffset={-f * 1.5} opacity={tint} />
      <text x={J.x - R - 30} y={460} fill={C.nerve} fontFamily={sora} fontWeight={800} fontSize={36} textAnchor="end">ULNAR</text>
      <text x={J.x - R - 30} y={500} fill={C.nerve} fontFamily={sora} fontWeight={800} fontSize={36} textAnchor="end">NERVE</text>
    </svg>
  );
};

/* Sleeping with the arm bent: elbow pressed into the mattress. */
const Sleeper: React.FC<{f: number; o: number; p: number}> = ({f, o, p}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: o}}>
    <defs><filter id="lg"><feGaussianBlur stdDeviation="8" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
    <rect x={40} y={980} width={1000} height={120} rx={30} fill="#1b2a4d" stroke="#6f86b3" strokeWidth={4} />
    <rect x={90} y={760} width={360} height={150} rx={70} fill="#24365e" stroke="#9fb3d1" strokeWidth={4} />
    <g stroke={C.skin} strokeWidth={8} strokeOpacity={0.85} fill={C.fill} filter="url(#lg)">
      <path d="M380 880 C520 860 760 880 1060 900 L1060 980 L380 980 Z" />
      <circle cx={300} cy={735} r={95} />
      <path d="M430 900 L560 960 L560 930 L470 875 Z" />
      <path d="M560 960 L520 830 L250 820" strokeWidth={60} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeOpacity={0.9} />
    </g>
    <path d="M560 960 L520 830 L250 820" stroke={C.fill} strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d="M552 948 L516 836 L262 826" stroke={C.nerve} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <circle cx={560} cy={965} r={36 + 10 * Math.sin(f / 4)} fill={C.coral} opacity={0.45 * p} filter="url(#lg)" />
    <text x={420} y={610} fill="#9fb3d1" fontFamily={sora} fontWeight={800} fontSize={60} textAnchor="middle" opacity={0.6 + 0.4 * Math.sin(f / 8)}>z z z</text>
  </svg>
);

/* ---------- scenes ---------- */
// Odd date → symptom-first opening: frame 0 is the elbow already striking the table edge.
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pinky = wf('hook', 'pinky');
  const shake = f < 10 ? Math.sin(f * 2.4) * (10 - f) * 1.6 : 0;
  const recoil = lerp(f, [0, 4, 16], [0, -16, 0]);
  const flash = interpolate(f, [0, 8], [0.2, 0], clamp);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <div style={{position: 'absolute', inset: 0, translate: `${shake}px ${shake * 0.5}px`}}>
        <Focus fx={lerp(f, [0, d], [560, 545]) + recoil} fy={760} s={lerp(f, [0, d], [0.95, 1.02], inOut)} cy={760}>
          <svg width={1000} height={1000} style={{position: 'absolute', overflow: 'visible'}}>
            <rect x={612} y={560} width={700} height={70} rx={8} fill="#2a3a5c" stroke="#9fb3d1" strokeWidth={4} />
            <rect x={612} y={630} width={700} height={420} fill="#1a2645" opacity={0.9} />
          </svg>
          <Arm f={f} nerve={0.75} bones={0.35} muscle={0.15} zap={lerp(f, [2, 20], [0, 1])} fingers={lerp(f, [14, 22], [0, 1])} />
          {/* impact rings at the inner elbow */}
          <svg width={1000} height={1000} style={{position: 'absolute', overflow: 'visible'}}>
            {[0, 5, 10].map((k) => {
              const p = interpolate(f, [k, k + 16], [0, 1], clamp);
              return <circle key={k} cx={606} cy={592} r={20 + p * 140} fill="none" stroke={k ? C.coral : '#fff'} strokeWidth={8 * (1 - p)} opacity={1 - p} />;
            })}
          </svg>
        </Focus>
      </div>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 56% 34%, #ffd6de 0%, #ff8fa3 30%, #3a5a9a 75%)', opacity: flash}} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 58% 33%, rgba(255,77,109,0.35) 0%, rgba(255,77,109,0) 35%)', opacity: interpolate(f, [0, 30], [1, 0.4], clamp)}} />
      <Tag x={60} y={260} color={C.coral} text="BONK!" o={lerp(f, [0, 3], [1, 1])} size={64} />
      <Tag x={640} y={1250} color={C.coral} text="← WHY HERE?" o={lerp(f, [pinky - 4, pinky + 4], [0, 1])} size={44} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const isnt = wf('reveal', "isn't");
  const nerve = wf('reveal', 'nerve');
  const nv = lerp(f, [nerve - 3, nerve + 8], [0.25, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus fx={lerp(f, [0, d], [560, 560])} fy={lerp(f, [0, d], [640, 560])} s={lerp(f, [0, d], [1.55, 1.9], inOut)} cy={820}>
        <Arm f={f} nerve={nv} bones={lerp(f, [0, 8, nerve, nerve + 8], [0.4, 1, 1, 0.45])} muscle={0.1} bump={lerp(f, [0, 8, isnt + 6, isnt + 14], [0, 1, 1, 0])} />
        {nv > 0.5 && (
          <svg width={1000} height={1000} style={{position: 'absolute', overflow: 'visible'}}>
            <path d={NERVE_UP + ' ' + NERVE_DOWN.replace('M600 600', 'L600 600')} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="0.1 2" strokeDashoffset={0.1 - ((f - nerve) / 30) * 1.1} filter="url(#ag)" />
          </svg>
        )}
      </Focus>
      <Tag x={90} y={300} color={C.bone} text="FUNNY BONE?" o={lerp(f, [0, 8], [0, 1])} size={60} />
      <div style={{position: 'absolute', left: 360, top: 700, fontFamily: sora, fontWeight: 900, fontSize: 150, color: C.coral, textShadow: `0 0 30px ${C.coral}`, opacity: lerp(f, [isnt - 2, isnt + 3], [0, 1]), scale: String(lerp(f, [isnt - 2, isnt + 6], [1.8, 1]))}}>✕</div>
      <Tag x={600} y={1160} color={C.nerve} text="NERVE" o={lerp(f, [nerve - 2, nerve + 6], [0, 1])} size={64} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Path: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const neck = wf('path', 'neck');
  const fingers = wf('path', 'fingers');
  const muscle = wf('path', 'muscle');
  const k = lerp(f, [0, fingers + 6], [0, 1], inOut);
  const fy = interpolate(k, [0, 1], [-560, 1150]);
  const fx = interpolate(k, [0, 0.35, 1], [330, 520, 545]);
  const s = lerp(f, [fingers + 4, muscle + 4], [1.25, 0.62], inOut);
  const fy2 = lerp(f, [fingers + 4, muscle + 4], [fy, 470], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus fx={fx} fy={f < fingers + 4 ? fy : fy2} s={s} cy={800}>
        <Arm f={f} neck={1} nerve={1} bones={0.35} muscle={lerp(f, [muscle - 4, muscle + 6], [0.15, 1])} zap={-1} />
        <svg width={1000} height={1000} style={{position: 'absolute', overflow: 'visible'}}>
          <path d={'M275 -440 C360 -400 470 -330 520 -260 ' + NERVE_UP.replace('M520 -260', 'L520 -260') + ' ' + NERVE_DOWN.replace('M600 600', 'L600 600')} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="0.06 2" strokeDashoffset={0.06 - k * 1.06} filter="url(#ag)" />
        </svg>
      </Focus>
      <Hud label="NERVE" value="ULNAR" x={70} y={230} color={C.nerve} delay={0} size={84} />
      <Tag x={620} y={330} color={C.cyan} text="NECK" o={lerp(f, [neck - 3, neck + 4, neck + 30, neck + 38], [0, 1, 1, 0])} size={44} />
      <Tag x={620} y={1240} color={C.cyan} text="FINGERS" o={lerp(f, [fingers - 4, fingers + 4, muscle - 6, muscle], [0, 1, 1, 0])} size={44} />
      <Tag x={90} y={1250} color={C.muscle} text="MUSCLE = ARMOUR" o={lerp(f, [muscle - 2, muscle + 6], [0, 1])} size={44} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Exposed: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const elbow = wf('exposed', 'elbow');
  const bump = wf('exposed', 'bump');
  const skin = wf('exposed', 'skin');
  const xs = lerp(f, [bump + 6, bump + 16], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <div style={{position: 'absolute', inset: 0, opacity: 1 - xs}}>
        <Focus fx={lerp(f, [0, elbow + 10], [520, 590], inOut)} fy={lerp(f, [0, elbow + 10], [500, 595], inOut)} s={lerp(f, [0, bump + 14], [0.9, 3.2], inOut)} cy={800}>
          <Arm f={f} nerve={1} bones={0.8} muscle={0.6} bump={lerp(f, [bump - 4, bump + 3], [0, 1])} />
        </Focus>
      </div>
      <div style={{position: 'absolute', inset: 0, opacity: xs, scale: String(lerp(f, [bump + 6, d], [1.08, 1.0], inOut)), translate: `0px ${60}px`}}>
        <XSec f={f} labels={xs} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <line x1={760} y1={985} x2={880} y2={1150} stroke={C.nerve} strokeWidth={4} opacity={lerp(f, [bump + 14, bump + 20], [0, 1])} />
          <line x1={812} y1={905} x2={930} y2={560} stroke={C.cyan} strokeWidth={4} opacity={lerp(f, [bump + 14, bump + 20], [0, 1])} />
        </svg>
        <Tag x={560} y={1190} color={C.nerve} text="ULNAR NERVE" o={lerp(f, [bump + 14, bump + 20], [0, 1])} size={44} />
        <Tag x={700} y={520} color={C.cyan} text="BONY BUMP" o={lerp(f, [bump + 14, bump + 20], [0, 1])} size={40} />
        <Tag x={150} y={1190} color={C.skin} text="JUST SKIN" o={lerp(f, [skin - 4, skin + 4], [0, 1])} size={44} />
        <div style={{position: 'absolute', top: 1110, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 800, fontSize: 36, letterSpacing: 5, color: C.cyan, opacity: xs}}>BACK OF ELBOW</div>
      </div>
      <Hud label="ELBOW · CROSS-SECTION" value={xs > 0.5 ? 'NO ARMOUR' : 'THE WEAK SPOT'} x={70} y={220} color={C.cyan} delay={4} size={64} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Hit: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hit = wf('hit', 'hit');
  const squash = wf('hit', 'squash');
  const press = lerp(f, [squash - 6, squash + 3], [0, 1]);
  const fire = lerp(f, [squash + 1, squash + 5], [0, 1]);
  const shake = f > squash && f < squash + 10 ? Math.sin(f * 2.3) * (squash + 10 - f) * 1.4 : 0;
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`, scale: String(lerp(f, [0, d], [1.05, 1.15], inOut))}}>
        <XSec f={f} press={press} labels={0.8} fire={fire} />
      </div>
      <AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [squash + 2, squash + 8], [0.35, 0], clamp) * (f > squash + 1 ? 1 : 0)}} />
      <Hud label="IMPACT" value="NERVE vs BONE" x={70} y={220} color={C.coral} delay={hit - 6} size={72} />
      <Tag x={110} y={1190} color={C.coral} text="SQUASHED" o={lerp(f, [squash + 2, squash + 8], [0, 1])} size={52} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Fingers: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const little = wf('fingers', 'little');
  const ring = wf('fingers', 'ring');
  const brain = wf('fingers', 'brain');
  const there = wf('fingers', 'there');
  const up = lerp(f, [brain - 6, brain + 10], [0, 1]);
  const brainO = lerp(f, [brain + 6, brain + 12], [0.25, 1]);
  const proj = lerp(f, [brain + 14, there + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus fx={lerp(f, [0, d], [560, 540])} fy={lerp(f, [0, brain], [1150, 850], inOut)} s={lerp(f, [0, brain], [1.9, 0.85], inOut)} cy={lerp(f, [0, brain], [820, 900], inOut)}>
        <Arm f={f} nerve={0.8} bones={0.3} muscle={0.15} fingers={Math.max(lerp(f, [little - 3, little + 5], [0, 1]) * (f < brain - 6 ? 1 : 0.5), proj)} zapUp={f >= brain - 6 && f <= brain + 10 ? up : -1} />
      </Focus>
      {/* brain inset */}
      <div style={{position: 'absolute', left: 60, top: 300, width: 330, height: 330, opacity: lerp(f, [brain - 10, brain - 2], [0, 1])}}>
        <svg width={330} height={330}>
          <defs><filter id="bg2"><feGaussianBlur stdDeviation="8" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
          <circle cx={165} cy={165} r={150} fill="rgba(4,10,24,0.85)" stroke={C.cyan} strokeWidth={3} />
          <path d="M80 175 C70 110 120 70 170 75 C230 72 270 120 258 175 C252 215 215 232 170 228 C120 232 86 215 80 175 Z" fill={C.violet} fillOpacity={0.2 + brainO * 0.4} stroke={C.violet} strokeWidth={5} filter="url(#bg2)" />
          {[0, 1, 2].map((i) => <path key={i} d={`M${110 + i * 45} 95 C${100 + i * 45} 140 ${130 + i * 45} 170 ${115 + i * 45} 215`} stroke={C.violet} strokeWidth={3} fill="none" opacity={0.7} />)}
          <text x={165} y={300} fill={C.cyan} fontFamily={sora} fontWeight={800} fontSize={36} textAnchor="middle">BRAIN</text>
        </svg>
      </div>
      {proj > 0 && (
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M330 560 C520 760 650 1000 600 1230" stroke={C.coral} strokeWidth={6} fill="none" strokeDasharray="16 14" strokeDashoffset={-f * 2} pathLength={undefined} opacity={proj} />
        </svg>
      )}
      <Tag x={640} y={1160} color={C.coral} text="LITTLE" o={lerp(f, [little - 2, little + 4], [0, 1]) * (f < brain - 6 ? 1 : 0)} size={44} />
      <Tag x={640} y={1240} color={C.coral} text="½ RING" o={lerp(f, [ring - 2, ring + 4], [0, 1]) * (f < brain - 6 ? 1 : 0)} size={44} />
      <Hud label="BRAIN READS IT AS" value="FROM FINGERS" x={70} y={680} color={C.coral} delay={there - 4} size={46} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Strange: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hit = wf('strange', 'hit');
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.violet} />
      <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [0.9, 1.0], inOut)), translate: `0px ${lerp(f, [0, d], [40, 0])}px`}}>
        <SideArm f={f} a={lerp(f, [hit, d], [0, 18], inOut)} />
      </div>
      <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center', fontFamily: sora}}>
        <div style={{fontSize: 36, letterSpacing: 6, color: C.violet, fontWeight: 600, opacity: lerp(f, [0, 8], [0, 1])}}>THE STRANGE PART</div>
        <div style={{fontSize: 100, fontWeight: 900, color: '#fff', textShadow: `0 0 30px ${C.violet}`, opacity: lerp(f, [hit - 4, hit + 4], [0, 1]), scale: String(lerp(f, [hit - 4, hit + 8], [1.3, 1]))}}>NO HIT?</div>
      </div>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Bend: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bend = wf('bend', 'bend');
  const stretches = wf('bend', 'stretches');
  const lean = wf('bend', 'lean');
  const pressed = wf('bend', 'pressed');
  const a = lerp(f, [bend, stretches + 8], [18, 125], inOut);
  const sl = lerp(f, [lean - 6, lean + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.violet} />
      <div style={{position: 'absolute', inset: 0, opacity: 1 - sl, scale: String(lerp(f, [0, lean], [1.0, 1.12], inOut)), transformOrigin: '540px 700px', translate: '0px 250px'}}>
        <SideArm f={f} a={a} stretch={lerp(f, [stretches - 4, stretches + 8], [0, 1])} />
      </div>
      <div style={{position: 'absolute', inset: 0, opacity: sl, scale: String(lerp(f, [lean, d], [1.0, 1.15], inOut)), transformOrigin: '560px 960px'}}>
        <Sleeper f={f} o={1} p={lerp(f, [pressed - 6, pressed + 4], [0.3, 1])} />
      </div>
      <AbsoluteFill style={{opacity: 1 - sl}}><Hud label="BENT ELBOW" value="NERVE STRETCHED" x={70} y={220} color={C.coral} delay={stretches - 2} size={60} /></AbsoluteFill>
      <Hud label="LEANING · SLEEPING BENT" value="NERVE PRESSED" x={70} y={220} color={C.coral} delay={lean + 2} size={60} />
      <Tag x={620} y={1170} color={C.coral} text="PRESSURE" o={lerp(f, [pressed - 4, pressed + 4], [0, 1])} size={44} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Numb: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const numb = wf('numb', 'numb');
  const tingle = wf('numb', 'tingle');
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus fx={lerp(f, [0, d], [530, 545])} fy={lerp(f, [0, d], [1200, 1250])} s={lerp(f, [0, d], [2.0, 2.35], inOut)} cy={820}>
        <Arm f={f} nerve={0.7} bones={0.25} muscle={0.1} fingers={lerp(f, [numb - 4, numb + 4], [0.3, 1])} tingle={lerp(f, [tingle - 6, tingle + 2], [0.2, 1])} />
      </Focus>
      <Doctor o={lerp(f, [2, 12], [0, 1])} />
      <Hud label="LITTLE + ½ RING" value="NUMB · TINGLING" x={70} y={1180} color={C.mint} delay={numb - 4} size={60} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const End: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const never = wf('end', 'never');
  const same = wf('end', 'same', 1);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.nerve} />
      <Focus fx={540} fy={lerp(f, [0, d], [900, 560], inOut)} s={lerp(f, [0, d], [1.1, 0.62], inOut)} cy={820}>
        <Arm f={f} neck={lerp(f, [same, never], [0, 1])} nerve={1} bones={0.3} muscle={0.15} fingers={0.8} zap={(f % 36) / 30} />
      </Focus>
      <Doctor o={lerp(f, [0, 6, d - 30, d - 20], [1, 1, 1, 0.9])} />
      <div style={{position: 'absolute', top: 1140, left: 90, right: 90, padding: '14px 0', borderRadius: 20, background: 'rgba(4,10,24,0.85)', textAlign: 'center', fontFamily: sora, fontWeight: 900, opacity: lerp(f, [never - 4, never + 4], [0, 1])}}>
        <span style={{fontSize: 64, color: C.bone, textDecoration: 'line-through', textDecorationColor: C.coral, textDecorationThickness: 8, marginRight: 24}}>FUNNY BONE</span>
        <span style={{fontSize: 64, color: C.nerve, textShadow: `0 0 26px ${C.nerve}`}}>NERVE</span>
      </div>
      <div style={{position: 'absolute', top: 1820, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: C.cyan, letterSpacing: 6, opacity: lerp(f, [never, never + 10], [0, 0.9])}}>WONDERSYNAPSE</div>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

export const FunnyVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={timing} xfade={6} map={{hook: Hook, reveal: Reveal, path: Path, exposed: Exposed, hit: Hit, fingers: Fingers, strange: Strange, bend: Bend, numb: Numb, end: End}} />
    <Captions words={timing.words} top={1420} active="#ffffff" inactive="#9fb3d1" maxWords={3}
      emph={['elbow', 'pinky', 'bone', 'nerve', 'ulnar', 'neck', 'fingers', 'muscle', 'bump', 'skin', 'squash', 'little', 'ring', 'brain', 'hit', 'bend', 'stretches', 'lean', 'sleep', 'pressed', 'numb', 'tingle']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
export const funnyFrames = Math.ceil(timing.duration * FPS);
