import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';

export interface SubtitleWord {
  text: string;
  startSec: number;
  endSec: number;
}

export interface SubtitleCue {
  id: string;
  speaker: string;
  startSec: number;
  endSec: number;
  text: string;
  words: SubtitleWord[];
}

interface WordChunk {
  words: SubtitleWord[];
  startSec: number;
  endSec: number;
}

const EMPHASIS_COLORS: Record<string, string> = {
  // Brand & solution
  'sure+': '#38BDF8',
  doctor: '#38BDF8',
  clinic: '#38BDF8',
  automated: '#38BDF8',
  daily: '#38BDF8',
  management: '#38BDF8',

  // Positive / action / outcomes
  plan: '#4ADE80',
  confirmed: '#4ADE80',
  call: '#4ADE80',
  whatsapp: '#4ADE80',
  connected: '#4ADE80',
  effortlessly: '#4ADE80',
  remarkable: '#4ADE80',
  bada: '#4ADE80',
  difference: '#4ADE80',
  free: '#4ADE80',
  trial: '#4ADE80',
  today: '#4ADE80',

  // Key subjects & value
  patient: '#FFD43B',
  patients: '#FFD43B',
  treating: '#FFD43B',
  appointment: '#FFD43B',
  visit: '#FFD43B',
  time: '#FFD43B',
  attention: '#FFD43B',
  treat: '#FFD43B',
  fix: '#FFD43B',
  busy: '#FFD43B',
  valuable: '#FFD43B',
  reminder: '#FFD43B',
  reminders: '#FFD43B',
  mind: '#FFD43B',

  // Pain points / problem words
  missed: '#FF6B6B',
  waste: '#FF6B6B',
  forgot: '#FF6B6B',
  slipped: '#FF6B6B',
  never: '#FF6B6B',
  arrived: '#FF6B6B',
  bhool: '#FF6B6B',
};

const CUE_WORD_OVERRIDES: Record<string, Record<string, string>> = {
  s2_vo: {
    nahi: '#FF6B6B',
  },
  s4_vo: {
    yaad: '#4ADE80',
  },
};

function normalizeWord(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/^["""'‘’(]+|["""'’).,!?…]+$/g, '');
}

function getWordColor(cueId: string, rawWord: string, isSoftDialogue: boolean): string {
  const key = normalizeWord(rawWord);
  const cueOverride = CUE_WORD_OVERRIDES[cueId]?.[key];
  if (cueOverride) return cueOverride;
  if (EMPHASIS_COLORS[key]) return EMPHASIS_COLORS[key];
  return isSoftDialogue ? '#E0F2FE' : '#FFFFFF';
}

/**
 * Splits a cue into balanced 3-5 word phrase chunks (~1.3-2.2s each) so captions
 * stay at a comfortable reading pace without long lines or frantic word flashes.
 */
function buildWordChunks(cue: SubtitleCue): WordChunk[] {
  const words = cue.words;
  if (words.length === 0) return [];

  const chunks: SubtitleWord[][] = [];
  let current: SubtitleWord[] = [];

  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    current.push(word);

    const endsClause = /[.,!?…]$/.test(word.text);
    const charLen = current.reduce((acc, w) => acc + w.text.length + 1, 0);

    // Count words remaining until the next punctuation/end so we don't strand a 1-2 word tail.
    let wordsUntilClauseEnd = 0;
    for (let j = i + 1; j < words.length; j += 1) {
      wordsUntilClauseEnd += 1;
      if (/[.,!?…]$/.test(words[j].text)) break;
    }

    const canFinishClauseCleanly =
      wordsUntilClauseEnd > 0 &&
      wordsUntilClauseEnd <= 2 &&
      current.length + wordsUntilClauseEnd <= 6 &&
      charLen + wordsUntilClauseEnd * 6 <= 38;

    const shouldBreak =
      endsClause ||
      (!canFinishClauseCleanly && (current.length >= 5 || (current.length >= 4 && charLen >= 26)));

    if (shouldBreak) {
      chunks.push(current);
      current = [];
    }
  }

  if (current.length > 0) {
    chunks.push(current);
  }

  return chunks.map((chunkWords, idx) => {
    const nextChunk = chunks[idx + 1];
    const startSec = idx === 0 ? Math.min(cue.startSec, chunkWords[0].startSec) : chunkWords[0].startSec;
    const endSec = nextChunk ? nextChunk[0].startSec : cue.endSec;
    return {
      words: chunkWords,
      startSec,
      endSec,
    };
  });
}

export const Subtitle: React.FC<{cues: SubtitleCue[]; fps: number}> = ({cues, fps}) => {
  const frame = useCurrentFrame();
  const t = frame / fps;

  const activeCue = cues.find((c) => t >= c.startSec && t <= c.endSec);
  if (!activeCue) return null;

  const chunks = buildWordChunks(activeCue);
  const activeChunk =
    chunks.find((ch) => t >= ch.startSec && t < ch.endSec) ??
    chunks[chunks.length - 1];
  if (!activeChunk) return null;

  const isSoftDialogue = activeCue.speaker === 'doctor_soft';
  const chunkFadeIn = interpolate(t - activeChunk.startSec, [0, 0.1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cueFadeOut = interpolate(activeCue.endSec - t, [0, 0.1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const chunkOpacity = Math.min(chunkFadeIn, cueFadeOut);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 108,
        left: 56,
        right: 56,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity: chunkOpacity,
        zIndex: 100,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'baseline',
          columnGap: 14,
          rowGap: 6,
          maxWidth: 820,
          padding: '6px 12px',
        }}
      >
        {activeChunk.words.map((word, idx) => {
          const wordOpacity = interpolate(t - word.startSec, [-0.02, 0.08], [0.84, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const color = getWordColor(activeCue.id, word.text, isSoftDialogue);

          return (
            <span
              key={`${activeCue.id}_${activeChunk.startSec}_${idx}`}
              style={{
                display: 'inline-block',
                color,
                fontFamily: 'Poppins, Plus Jakarta Sans, Segoe UI, sans-serif',
                fontSize: 44,
                lineHeight: 1.24,
                fontWeight: 800,
                fontStyle: isSoftDialogue ? 'italic' : 'normal',
                letterSpacing: '-0.3px',
                WebkitTextStroke: '8px #0F172A',
                paintOrder: 'stroke fill',
                textShadow: '0 6px 16px rgba(15, 23, 42, 0.42)',
                opacity: wordOpacity,
              }}
            >
              {word.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
