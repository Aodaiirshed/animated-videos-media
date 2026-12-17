import React, {useId} from 'react';
import {useCurrentFrame} from 'remotion';

/* Growth v5 (17 Dec 2026): an expressive face for hooks and story beats.
   Local units: the head spans y -100 (crown) .. +100 (chin), x about ±86. `size` = crown-to-chin height in px.
   Use <Face> standalone (absolute svg, x/y = head centre) or <FaceG> inside an svg/<g> you already have. */

export type FaceParams = {
  browY: number; // -1 lowered .. 1 raised
  browTilt: number; // -1 inner ends down (anger) .. 1 inner ends up (worry, pain)
  lid: number; // 0 closed .. 1 wide open
  lower: number; // 0..1 lower-lid lift (smile, squint)
  pupil: number; // 0.6 (shock) .. 1.3 (soft)
  mouthW: number; // 0.5..1.3
  mouthOpen: number; // 0..1
  smile: number; // -1 frown .. 1 smile
  teeth: number; // 0..1
  sweat: number; // 0..1
  tear: number; // 0..1
  blush: number; // 0..1
  swirl: number; // 0..1 dizzy eyes
};

export type Expression = 'calm' | 'joy' | 'shock' | 'fear' | 'pain' | 'sad' | 'determined' | 'dizzy' | 'relief' | 'worry';

export const EXPRESSIONS: Record<Expression, FaceParams> = {
  calm: {browY: 0, browTilt: 0, lid: 0.82, lower: 0.12, pupil: 1, mouthW: 0.72, mouthOpen: 0, smile: 0.18, teeth: 0, sweat: 0, tear: 0, blush: 0.2, swirl: 0},
  joy: {browY: 0.35, browTilt: 0.05, lid: 0.62, lower: 0.62, pupil: 1.1, mouthW: 1.12, mouthOpen: 0.55, smile: 1, teeth: 0.9, sweat: 0, tear: 0, blush: 0.7, swirl: 0},
  shock: {browY: 1, browTilt: 0.25, lid: 1, lower: 0, pupil: 0.62, mouthW: 0.58, mouthOpen: 1, smile: 0, teeth: 0, sweat: 0.2, tear: 0, blush: 0, swirl: 0},
  fear: {browY: 0.75, browTilt: 0.85, lid: 1, lower: 0.05, pupil: 0.66, mouthW: 0.95, mouthOpen: 0.42, smile: -0.65, teeth: 0.7, sweat: 1, tear: 0, blush: 0, swirl: 0},
  pain: {browY: -0.35, browTilt: 0.9, lid: 0.22, lower: 0.7, pupil: 1, mouthW: 1.05, mouthOpen: 0.34, smile: -0.85, teeth: 1, sweat: 0.6, tear: 0, blush: 0.3, swirl: 0},
  sad: {browY: 0.15, browTilt: 1, lid: 0.55, lower: 0.15, pupil: 1.15, mouthW: 0.62, mouthOpen: 0, smile: -0.75, teeth: 0, sweat: 0, tear: 0.8, blush: 0.25, swirl: 0},
  determined: {browY: -0.6, browTilt: -0.85, lid: 0.66, lower: 0.25, pupil: 0.95, mouthW: 0.74, mouthOpen: 0.06, smile: -0.25, teeth: 0, sweat: 0.15, tear: 0, blush: 0, swirl: 0},
  dizzy: {browY: 0.4, browTilt: 0.45, lid: 0.7, lower: 0.1, pupil: 1, mouthW: 0.8, mouthOpen: 0.22, smile: -0.3, teeth: 0, sweat: 0.5, tear: 0, blush: 0.15, swirl: 1},
  relief: {browY: 0.2, browTilt: 0.45, lid: 0.18, lower: 0.35, pupil: 1, mouthW: 0.82, mouthOpen: 0.25, smile: 0.55, teeth: 0, sweat: 0.3, tear: 0, blush: 0.4, swirl: 0},
  worry: {browY: 0.3, browTilt: 0.75, lid: 0.85, lower: 0.05, pupil: 0.9, mouthW: 0.7, mouthOpen: 0.06, smile: -0.4, teeth: 0, sweat: 0.35, tear: 0, blush: 0, swirl: 0},
};

const c01 = (v: number) => Math.max(0, Math.min(1, v));
export const mixFace = (a: FaceParams, b: FaceParams, t: number): FaceParams => {
  const k = c01(t);
  const out = {} as FaceParams;
  (Object.keys(a) as (keyof FaceParams)[]).forEach((key) => {
    out[key] = a[key] + (b[key] - a[key]) * k;
  });
  return out;
};

export type HairStyle = 'short' | 'buzz' | 'curly' | 'afro' | 'long' | 'bun' | 'swept' | 'bald';

export type FaceLook = {
  skin?: string;
  hair?: HairStyle;
  hairColor?: string;
  eyes?: string; // iris colour
  beard?: 'none' | 'stubble' | 'beard';
  rim?: string; // rim-light colour (gold for SecretFootFiles, cyan for WonderSynapse)
  rimSide?: -1 | 1;
  shade?: number; // 0..1 how dark the shadow side is
};

export type FaceState = {
  expression?: Expression;
  to?: Expression; // blend toward this expression by t
  t?: number;
  params?: Partial<FaceParams>; // fine overrides
  gaze?: [number, number]; // -1..1
  yaw?: number; // -1..1 head turn
  tilt?: number; // degrees
  talk?: number; // 0..1: mouth flaps with the frame (use while the voice speaks for this character)
  blink?: boolean; // auto blink (default true)
  seed?: number;
};

const hex = (h: string) => {
  const m = h.match(/rgba?\(([^)]+)\)/);
  if (m) return m[1].split(',').slice(0, 3).map((v) => parseFloat(v));
  const s = h.replace('#', '');
  const n = parseInt(s.length === 3 ? s.split('').map((c) => c + c).join('') : s.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const tone = (h: string, k: number) => {
  const [r, g, b] = hex(h);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(k >= 1 ? v + (255 - v) * (k - 1) : v * k)));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
};

const HEAD = 'M0 -100 C55 -100 86 -62 86 -12 C86 38 62 82 0 100 C-62 82 -86 38 -86 -12 C-86 -62 -55 -100 0 -100 Z';

const hairBack = (style: HairStyle) => {
  if (style === 'afro') return 'M0 -150 C88 -150 132 -92 128 -26 C126 26 104 56 86 40 C92 -10 86 -60 0 -70 C-86 -60 -92 -10 -86 40 C-104 56 -126 26 -128 -26 C-132 -92 -88 -150 0 -150 Z';
  if (style === 'long') return 'M0 -112 C66 -112 100 -70 98 -10 C97 50 104 108 112 150 L66 152 C70 96 70 40 76 0 L-76 0 C-70 40 -70 96 -66 152 L-112 150 C-104 108 -97 50 -98 -10 C-100 -70 -66 -112 0 -112 Z';
  return '';
};
const hairFront = (style: HairStyle) => {
  switch (style) {
    case 'buzz':
      return 'M-84 -28 C-86 -84 -44 -106 0 -106 C46 -106 86 -84 84 -28 C72 -58 42 -72 0 -72 C-42 -72 -72 -58 -84 -28 Z';
    case 'short':
      return 'M-88 -18 C-96 -80 -52 -116 2 -116 C56 -116 96 -82 88 -18 C80 -44 62 -60 34 -64 C10 -54 -22 -68 -48 -60 C-66 -54 -80 -40 -88 -18 Z';
    case 'swept':
      return 'M-88 -16 C-100 -92 -36 -128 30 -120 C82 -114 100 -74 88 -22 C76 -52 52 -70 12 -80 C-20 -70 -60 -48 -88 -16 Z';
    case 'curly':
      return 'M-90 -16 C-104 -40 -96 -72 -78 -84 C-80 -104 -58 -118 -38 -112 C-28 -130 0 -132 12 -118 C30 -134 58 -124 62 -106 C84 -108 100 -86 92 -66 C106 -50 102 -26 90 -14 C80 -40 64 -58 40 -62 C22 -50 -10 -64 -36 -56 C-58 -52 -78 -40 -90 -16 Z';
    case 'afro':
      return 'M-86 -30 C-80 -66 -46 -84 0 -84 C46 -84 80 -66 86 -30 C70 -56 40 -66 0 -66 C-40 -66 -70 -56 -86 -30 Z';
    case 'long':
      return 'M-88 -10 C-98 -84 -50 -116 4 -116 C58 -116 98 -84 88 -10 C78 -50 54 -66 20 -68 C4 -50 -32 -58 -56 -52 C-72 -44 -82 -30 -88 -10 Z';
    case 'bun':
      return 'M-86 -24 C-92 -82 -50 -110 0 -110 C50 -110 92 -82 86 -24 C76 -56 46 -72 0 -72 C-46 -72 -76 -56 -86 -24 Z';
    default:
      return '';
  }
};

/** The face as a <g> in head units; place it with transform. */
export const FaceG: React.FC<{look?: FaceLook; state?: FaceState; uid?: string}> = ({look = {}, state = {}, uid}) => {
  const frame = useCurrentFrame();
  const rid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const id = (uid ?? 'f') + rid;
  const skin = look.skin ?? '#c98f65';
  const hairColor = look.hairColor ?? '#1d1410';
  const style = look.hair ?? 'short';
  const iris = look.eyes ?? '#3b2a1e';
  const shadeK = 1 - (look.shade ?? 0.35) * 0.55;
  const rimSide = look.rimSide ?? 1;
  const base = EXPRESSIONS[state.expression ?? 'calm'];
  let p = state.to ? mixFace(base, EXPRESSIONS[state.to], state.t ?? 1) : base;
  if (state.params) p = {...p, ...state.params};
  const seed = state.seed ?? 7;
  const autoBlink = state.blink !== false && (frame + seed * 13) % 97 < 4 && p.swirl < 0.5;
  const lid = autoBlink ? 0.02 : p.lid;
  const talk = state.talk ? (0.35 + 0.65 * Math.abs(Math.sin(frame * 0.9 + seed))) * state.talk : 0;
  const open = c01(p.mouthOpen + talk * 0.55);
  const yaw = Math.max(-1, Math.min(1, state.yaw ?? 0));
  const fx = yaw * 18;
  const [gx, gy] = state.gaze ?? [yaw * 0.6, 0];
  const ink = '#1b1410';
  const eyeAt = (side: -1 | 1) => {
    const cx = side * 36 + fx;
    const cy = -6;
    const narrow = 1 - Math.max(0, side === -1 ? yaw : -yaw) * 0.32;
    const ew = 22 * narrow;
    const eh = 17 * lid;
    const el = 10 * (1 - p.lower * 0.85);
    const shape = `M${cx - ew} ${cy} Q${cx} ${cy - eh * 1.55} ${cx + ew} ${cy} Q${cx} ${cy + el * 1.25} ${cx - ew} ${cy} Z`;
    const clip = `${id}e${side}`;
    const ix = cx + gx * 7 * narrow;
    const iy = cy + gy * 4 + 1;
    const spin = frame * 14 * side;
    return (
      <g key={'eye' + side}>
        <defs>
          <clipPath id={clip}>
            <path d={shape} />
          </clipPath>
        </defs>
        {lid > 0.08 ? (
          <>
            <path d={shape} fill="#fbf7f2" />
            <g clipPath={`url(#${clip})`}>
              {p.swirl > 0.5 ? (
                <g transform={`translate(${ix} ${iy}) rotate(${spin}) scale(1.35)`}>
                  <path d="M0 0 C3 -3 7 0 5 5 C3 10 -6 9 -8 3 C-10 -5 -3 -12 6 -11 C14 -9 16 2 12 9" stroke={ink} strokeWidth={2.6} fill="none" strokeLinecap="round" />
                </g>
              ) : (
                <>
                  <circle cx={ix} cy={iy} r={10.6} fill={iris} />
                  <circle cx={ix} cy={iy} r={5.2 * p.pupil} fill="#0d0907" />
                  <circle cx={ix + 3.2} cy={iy - 3.4} r={2.8} fill="#fff" />
                  <circle cx={ix - 3} cy={iy + 3} r={1.3} fill="#fff" opacity={0.8} />
                </>
              )}
              <path d={`M${cx - ew - 2} ${cy - eh * 0.9} Q${cx} ${cy - eh * 1.9} ${cx + ew + 2} ${cy - eh * 0.9}`} stroke="#000" strokeOpacity={0.12} strokeWidth={6} fill="none" />
            </g>
            <path d={`M${cx - ew - 1} ${cy + 0.5} Q${cx} ${cy - eh * 1.55} ${cx + ew + 1} ${cy + 0.5}`} stroke={ink} strokeWidth={3.4} fill="none" strokeLinecap="round" />
            <path d={`M${cx + side * ew} ${cy} l${side * 5} ${-4}`} stroke={ink} strokeWidth={2.6} strokeLinecap="round" />
            <path d={`M${cx - ew + 3} ${cy + 1} Q${cx} ${cy + el * 1.25} ${cx + ew - 3} ${cy + 1}`} stroke={ink} strokeOpacity={0.35} strokeWidth={1.6} fill="none" />
          </>
        ) : (
          <path d={`M${cx - ew} ${cy} Q${cx} ${cy + (p.smile > 0.4 ? -6 : 4)} ${cx + ew} ${cy}`} stroke={ink} strokeWidth={3.4} fill="none" strokeLinecap="round" />
        )}
      </g>
    );
  };
  const brow = (side: -1 | 1) => {
    const cx = side * 36 + fx;
    const by = -30 - p.browY * 9;
    const inner = {x: cx - side * 16, y: by - p.browTilt * 7};
    const outer = {x: cx + side * 21, y: by + p.browTilt * 3 + 2};
    const mid = {x: cx + side * 3, y: by - 4 - p.browY * 1.5 - Math.max(0, -p.browTilt) * 2};
    return <path key={'brow' + side} d={`M${inner.x} ${inner.y} Q${mid.x} ${mid.y} ${outer.x} ${outer.y}`} stroke={hairColor} strokeWidth={7.6} fill="none" strokeLinecap="round" />;
  };
  const mx = fx * 0.8;
  const my = 54;
  const mw = 25 * p.mouthW * (1 - open * 0.12);
  const cornerY = my - p.smile * 8;
  const upperY = cornerY - open * 12 - Math.max(0, -p.smile) * 3;
  const lowerY = cornerY + open * 34 + Math.max(0, p.smile) * 11;
  const mouthPath = `M${mx - mw} ${cornerY} C${mx - mw * 0.7} ${upperY} ${mx + mw * 0.7} ${upperY} ${mx + mw} ${cornerY} C${mx + mw * 0.8} ${lowerY} ${mx - mw * 0.8} ${lowerY} ${mx - mw} ${cornerY} Z`;
  const t = (frame % 40) / 40;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sk`} x1={rimSide > 0 ? '0' : '1'} y1="0" x2={rimSide > 0 ? '1' : '0'} y2="0">
          <stop offset="0" stopColor={tone(skin, shadeK)} />
          <stop offset="0.55" stopColor={skin} />
          <stop offset="1" stopColor={tone(skin, 1.08)} />
        </linearGradient>
        <clipPath id={`${id}rim`}>
          <rect x={rimSide > 0 ? 34 : -140} y={-160} width={106} height={250} />
        </clipPath>
        {look.rim ? (
          <linearGradient id={`${id}rg`} gradientUnits="userSpaceOnUse" x1="0" y1="-100" x2="0" y2="80">
            <stop offset="0" stopColor={look.rim} stopOpacity={0.95} />
            <stop offset="0.6" stopColor={look.rim} stopOpacity={0.75} />
            <stop offset="1" stopColor={look.rim} stopOpacity={0} />
          </linearGradient>
        ) : null}
        <clipPath id={`${id}m`}>
          <path d={mouthPath} />
        </clipPath>
      </defs>
      {hairBack(style) ? <path d={hairBack(style)} fill={hairColor} /> : null}
      <ellipse cx={-84 + fx * 0.3} cy={6} rx={12} ry={20} fill={tone(skin, shadeK)} />
      <ellipse cx={84 + fx * 0.3} cy={6} rx={12} ry={20} fill={skin} />
      <path d={HEAD} fill={`url(#${id}sk)`} />
      {look.rim ? (
        <g clipPath={`url(#${id}rim)`}>
          <path d={HEAD} fill="none" stroke={`url(#${id}rg)`} strokeWidth={14} opacity={0.22} />
          <path d={HEAD} fill="none" stroke={`url(#${id}rg)`} strokeWidth={4.5} />
        </g>
      ) : null}
      {look.beard === 'stubble' ? <path d="M-80 10 C-74 64 -40 98 0 100 C40 98 74 64 80 10 C66 52 40 70 0 72 C-40 70 -66 52 -80 10 Z" fill={hairColor} opacity={0.22} /> : null}
      {look.beard === 'beard' ? <path d="M-82 6 C-80 76 -44 112 0 114 C44 112 80 76 82 6 C70 44 44 58 24 52 C10 64 -10 64 -24 52 C-44 58 -70 44 -82 6 Z" fill={hairColor} /> : null}
      {hairFront(style) ? <path d={hairFront(style)} fill={hairColor} /> : null}
      {hairFront(style) ? <path d={hairFront(style)} fill="none" stroke="#fff" strokeOpacity={0.12} strokeWidth={3} /> : null}
      {style === 'bun' ? <circle cx={0} cy={-122} r={26} fill={hairColor} /> : null}
      <ellipse cx={-52 + fx} cy={28} rx={15} ry={8} fill="#ff6b6b" opacity={0.08 + p.blush * 0.32} />
      <ellipse cx={52 + fx} cy={28} rx={15} ry={8} fill="#ff6b6b" opacity={0.08 + p.blush * 0.32} />
      {eyeAt(-1)}
      {eyeAt(1)}
      {brow(-1)}
      {brow(1)}
      <path d={`M${fx * 1.1 + 2} ${-4} Q${fx * 1.1 + 10} ${16} ${fx * 1.1 + 4} ${24}`} stroke="#000" strokeOpacity={0.14} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d={`M${fx * 1.1 - 8} ${24} Q${fx * 1.1} ${31} ${fx * 1.1 + 9} ${24}`} stroke={ink} strokeOpacity={0.55} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      {open > 0.08 ? (
        <g>
          <path d={mouthPath} fill="#5b1d27" />
          <g clipPath={`url(#${id}m)`}>
            {p.teeth > 0.05 ? <rect x={mx - mw} y={upperY - 6} width={mw * 2} height={8 + 10 * p.teeth} fill="#fbf7f2" /> : null}
            {p.teeth > 0.6 && p.smile < 0 ? <rect x={mx - mw} y={lowerY - 12} width={mw * 2} height={14} fill="#f1ebe3" /> : null}
            <ellipse cx={mx} cy={lowerY - 2} rx={mw * 0.6} ry={6 + open * 8} fill="#c4505a" />
          </g>
          <path d={mouthPath} fill="none" stroke={ink} strokeWidth={2.6} strokeLinejoin="round" />
        </g>
      ) : (
        <path d={`M${mx - mw} ${cornerY} Q${mx} ${my + p.smile * 12} ${mx + mw} ${cornerY}`} stroke={ink} strokeWidth={4.2} fill="none" strokeLinecap="round" />
      )}
      {p.sweat > 0.05 ? (
        <path d={`M${74 * rimSide} ${-44 + t * 26} q${-7} 13 0 17 q7 -4 0 -17 Z`} fill="#c8ecff" stroke="#6fb3d9" strokeWidth={1.4} opacity={p.sweat * (1 - t * 0.6)} />
      ) : null}
      {p.tear > 0.05
        ? [-1, 1].map((s) => (
            <path key={'tear' + s} d={`M${s * 36 + fx} ${6 + t * 34} q${-6} 11 0 15 q6 -4 0 -15 Z`} fill="#8fd6ff" stroke="#4a9cc9" strokeWidth={1.2} opacity={p.tear * (1 - t * 0.5)} />
          ))
        : null}
    </g>
  );
};

export type FaceProps = FaceLook & FaceState & {x: number; y: number; size: number; neck?: boolean; shirt?: string};

/** Standalone face (absolute svg). x/y = centre of the head in frame px; size = crown-to-chin px. */
export const Face: React.FC<FaceProps> = ({x, y, size, neck = true, shirt = '#2b3a55', ...rest}) => {
  const k = size / 200;
  const look: FaceLook = {skin: rest.skin, hair: rest.hair, hairColor: rest.hairColor, eyes: rest.eyes, beard: rest.beard, rim: rest.rim, rimSide: rest.rimSide, shade: rest.shade};
  const state: FaceState = {expression: rest.expression, to: rest.to, t: rest.t, params: rest.params, gaze: rest.gaze, yaw: rest.yaw, tilt: rest.tilt, talk: rest.talk, blink: rest.blink, seed: rest.seed};
  const skin = look.skin ?? '#c98f65';
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
      <g transform={`translate(${x} ${y}) scale(${k}) rotate(${state.tilt ?? 0} 0 120)`}>
        {neck ? (
          <g>
            <path d="M-34 70 L-38 150 L38 150 L34 70 Z" fill={tone(skin, 0.82)} />
            <path d="M-120 150 C-100 118 -60 112 -36 124 L0 150 L36 124 C60 112 100 118 120 150 L150 700 L-150 700 Z" fill={shirt} />
            <path d="M-120 150 C-110 136 -96 128 -80 124 L-92 700 L-150 700 Z" fill="#000" opacity={0.14} />
            <path d="M-36 124 L0 152 L36 124" stroke="#000" strokeOpacity={0.25} strokeWidth={5} fill="none" />
          </g>
        ) : null}
        <FaceG look={look} state={state} />
      </g>
    </svg>
  );
};
