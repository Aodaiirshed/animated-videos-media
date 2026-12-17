import React from 'react';
import {interpolate, spring, useVideoConfig} from 'remotion';

/* Growth v5 (17 Dec 2026): the hook words and the "A or B?" choice beat.
   f = the scene's local frame. Keep hook words ≤4 and inside the safe zone (y 250–1450). */

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

export type HookTitleProps = {
  words: string[]; // ≤4 words, in reading order
  f: number;
  at?: number; // first word pops at this frame
  gap?: number; // frames between words
  y?: number; // top of the block
  size?: number;
  color?: string;
  accent?: string;
  accentWords?: number[]; // indexes drawn in the accent colour
  font?: string;
  rtl?: boolean;
  stack?: boolean; // one word per line (big and punchy) instead of one line
  outline?: string; // stroke colour for contrast on any background
};

/** Big hook words with a heavy outline, readable muted. at <= 0: all words on frame 0 (hook); at > 0: they pop in one by one (spring). */
export const HookTitle: React.FC<HookTitleProps> = ({words, f, at = 0, gap = 3, y = 300, size = 124, color = '#ffffff', accent = '#ffd23f', accentWords = [], font = 'Bebas', rtl = false, stack = false, outline = '#000'}) => {
  const {fps} = useVideoConfig();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: y, display: 'flex', flexDirection: stack ? 'column' : rtl ? 'row-reverse' : 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: stack ? 0 : size * 0.22, direction: rtl ? 'rtl' : 'ltr'}}>
      {words.slice(0, 4).map((w, i) => {
        // at <= 0: every word is already readable and settled on frame 0 (the v5 gate reads the 0.0 s still muted)
        const t0 = at + i * gap;
        const settled = at <= 0;
        const sp = settled ? 1 : spring({frame: f - t0, fps, config: {damping: 11, stiffness: 170, mass: 0.7}});
        const scale = interpolate(sp, [0, 1], [1.7, 1]);
        const rot = interpolate(sp, [0, 1], [i % 2 ? 6 : -6, 0]);
        const op = settled ? 1 : interpolate(f, [t0, t0 + 2], [0, 1], cl);
        return (
          <span
            key={i}
            style={{
              fontFamily: font,
              fontSize: size,
              lineHeight: 0.98,
              letterSpacing: rtl ? 0 : 2,
              color: accentWords.includes(i) ? accent : color,
              opacity: op,
              transform: `scale(${scale}) rotate(${rot}deg)`,
              display: 'inline-block',
              WebkitTextStroke: `${Math.round(size / 11)}px ${outline}`,
              paintOrder: 'stroke fill',
              textShadow: `0 ${size / 14}px ${size / 5}px rgba(0,0,0,0.55)`,
              whiteSpace: 'nowrap',
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

export type ChoiceBeatProps = {
  f: number;
  at: number; // frame the cards appear (the voice asks the question here)
  a: string;
  b: string;
  answer: 'a' | 'b';
  hold?: number; // frames before the reveal (45 = 1.5 s)
  y?: number;
  font?: string;
  rtl?: boolean;
  colors?: {card?: string; text?: string; right?: string; wrong?: string; timer?: string};
};

/** Frames for a tick SFX under the timer (pass to the sound mix). */
export const choiceTicks = (at: number, hold = 45) => [at + 6, at + Math.round(hold * 0.5), at + hold - 6];

/** "A or B?" beat: two cards, a 1.5 s timer bar, then the right card lights up and the wrong one dims. */
export const ChoiceBeat: React.FC<ChoiceBeatProps> = ({f, at, a, b, answer, hold = 45, y = 900, font = 'Bebas', rtl = false, colors = {}}) => {
  const {fps} = useVideoConfig();
  const card = colors.card ?? 'rgba(12,14,20,0.88)';
  const text = colors.text ?? '#ffffff';
  const right = colors.right ?? '#37d67a';
  const wrong = colors.wrong ?? '#ff4d4d';
  const timer = colors.timer ?? '#ffd23f';
  const reveal = at + hold;
  const showT = spring({frame: f - at, fps, config: {damping: 13, stiffness: 160}});
  const rv = interpolate(f, [reveal, reveal + 6], [0, 1], cl);
  const bar = interpolate(f, [at + 4, reveal], [1, 0], cl);
  const items: ['a' | 'b', string][] = rtl ? [['b', b], ['a', a]] : [['a', a], ['b', b]];
  if (f < at) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y}}>
      <div style={{display: 'flex', justifyContent: 'center', gap: 36, direction: 'ltr'}}>
        {items.map(([k, label], i) => {
          const isRight = k === answer;
          const sc = interpolate(showT, [0, 1], [0.6, 1]) * (1 + rv * (isRight ? 0.08 : -0.06));
          const border = rv > 0 ? (isRight ? right : wrong) : 'rgba(255,255,255,0.85)';
          return (
            <div
              key={k}
              style={{
                width: 430,
                minHeight: 250,
                borderRadius: 34,
                background: card,
                border: `7px solid ${border}`,
                boxShadow: rv > 0 && isRight ? `0 0 ${40 * rv}px ${right}` : '0 12px 40px rgba(0,0,0,0.5)',
                transform: `translateY(${interpolate(showT, [0, 1], [i ? 80 : 60, 0])}px) scale(${sc})`,
                opacity: interpolate(showT, [0, 0.4], [0, 1], cl) * (rv > 0 && !isRight ? 1 - rv * 0.45 : 1),
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '22px 20px',
                position: 'relative',
              }}
            >
              <div style={{fontFamily: 'Bebas, Oswald, sans-serif', fontSize: 70, color: timer, lineHeight: 1}}>{k.toUpperCase()}</div>
              <div style={{fontFamily: font, fontSize: 64, color: text, textAlign: 'center', lineHeight: 1.05, direction: rtl ? 'rtl' : 'ltr', marginTop: 8}}>{label}</div>
              {rv > 0 && !isRight ? (
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{position: 'absolute', inset: '14% 18%', width: '64%', height: '72%', opacity: rv * 0.85}}>
                  <path d={`M8 8 L${8 + 84 * Math.min(1, rv * 2)} ${8 + 84 * Math.min(1, rv * 2)}`} stroke={wrong} strokeWidth={9} strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{strokeWidth: 22}} />
                  {rv > 0.5 ? <path d={`M92 8 L${92 - 84 * Math.min(1, (rv - 0.5) * 2)} ${8 + 84 * Math.min(1, (rv - 0.5) * 2)}`} stroke={wrong} strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{strokeWidth: 22}} /> : null}
                </svg>
              ) : null}
            </div>
          );
        })}
      </div>
      <div style={{margin: '34px auto 0', width: 700, height: 16, borderRadius: 8, background: 'rgba(255,255,255,0.18)', overflow: 'hidden', opacity: 1 - rv}}>
        <div style={{width: `${bar * 100}%`, height: '100%', background: timer, borderRadius: 8}} />
      </div>
    </div>
  );
};
