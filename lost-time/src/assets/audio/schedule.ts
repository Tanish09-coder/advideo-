import timingsRaw from './timings.json';
import {EXACT_TOTAL_FRAMES, VIDEO_FPS} from '../../constants/theme';
import {SubtitleCue, SubtitleWord} from '../../components/Subtitle';

export interface WordTiming {
  text: string;
  start: number;
  end: number;
}

export interface ClipTiming {
  file: string;
  speaker: string;
  duration: number;
  speechEnd: number;
  subtitle: string;
  words: WordTiming[];
}

const timings = timingsRaw as Record<string, ClipTiming>;

export interface ScheduledClip {
  id: string;
  file: string;
  speaker: string;
  localStartSec: number;
  localEndSec: number;
  globalStartFrame: number;
  durationFrames: number;
  subtitle: string;
  words: WordTiming[];
}

export interface SceneSchedule {
  id: string;
  startFrame: number;
  durationFrames: number;
  clips: ScheduledClip[];
}

const secToFrames = (sec: number) => Math.round(sec * VIDEO_FPS);

/**
 * Aligns Romanized Hinglish subtitle tokens with Edge TTS word timestamps.
 * Merges consecutive "Sure" + "Plus" timing entries to match "Sure+" tokens.
 */
function alignSubtitleWords(
  subtitle: string,
  rawWords: WordTiming[],
  clipStartSec: number,
): SubtitleWord[] {
  const tokens = subtitle.trim().split(/\s+/).filter(Boolean);
  const mergedTimings: WordTiming[] = [];

  for (let i = 0; i < rawWords.length; i += 1) {
    const curr = rawWords[i];
    const next = rawWords[i + 1];
    if (
      curr.text.toLowerCase() === 'sure' &&
      next &&
      next.text.toLowerCase() === 'plus'
    ) {
      mergedTimings.push({
        text: 'Sure+',
        start: curr.start,
        end: next.end,
      });
      i += 1;
    } else {
      mergedTimings.push(curr);
    }
  }

  return tokens.map((token, idx) => {
    const timing = mergedTimings[Math.min(idx, mergedTimings.length - 1)];
    return {
      text: token,
      startSec: clipStartSec + timing.start,
      endSec: clipStartSec + timing.end,
    };
  });
}

function buildScene(
  id: string,
  sceneStartFrame: number,
  entries: Array<{clipId: string; gapBeforeSec: number}>,
  tailPadSec: number,
  fixedTotalFrames?: number,
): SceneSchedule {
  let cursorSec = 0;
  const clips: ScheduledClip[] = [];

  for (const entry of entries) {
    const t = timings[entry.clipId];
    cursorSec += entry.gapBeforeSec;
    const localStartSec = cursorSec;
    const activeDur = t.speechEnd || t.duration;
    const localEndSec = localStartSec + activeDur;

    clips.push({
      id: entry.clipId,
      file: t.file,
      speaker: t.speaker,
      localStartSec,
      localEndSec,
      globalStartFrame: sceneStartFrame + secToFrames(localStartSec),
      durationFrames: Math.ceil(t.duration * VIDEO_FPS) + 2,
      subtitle: t.subtitle,
      words: t.words,
    });

    cursorSec = localEndSec;
  }

  const naturalFrames = secToFrames(cursorSec + tailPadSec);
  return {
    id,
    startFrame: sceneStartFrame,
    durationFrames: fixedTotalFrames ?? naturalFrames,
    clips,
  };
}

function buildSchedule() {
  let cursor = 0;

  const s1 = buildScene('scene1', cursor, [{clipId: 's1_vo', gapBeforeSec: 0.25}], 0.35);
  cursor += s1.durationFrames;

  const s2 = buildScene(
    'scene2',
    cursor,
    [
      {clipId: 's2_vo', gapBeforeSec: 0.35},
      {clipId: 's2_soft', gapBeforeSec: 0.42},
    ],
    0.35,
  );
  cursor += s2.durationFrames;

  const s3 = buildScene('scene3', cursor, [{clipId: 's3_vo', gapBeforeSec: 0.22}], 0.3);
  cursor += s3.durationFrames;

  const s4 = buildScene('scene4', cursor, [{clipId: 's4_vo', gapBeforeSec: 0.25}], 0.35);
  cursor += s4.durationFrames;

  const s5 = buildScene('scene5', cursor, [{clipId: 's5_vo', gapBeforeSec: 0.24}], 0.35);
  cursor += s5.durationFrames;

  const remainingForS6 = Math.max(170, EXACT_TOTAL_FRAMES - cursor);
  const s6 = buildScene('scene6', cursor, [{clipId: 's6_vo', gapBeforeSec: 0.22}], 0.6, remainingForS6);
  cursor += s6.durationFrames;

  const scenes = {s1, s2, s3, s4, s5, s6};
  const allClips = [s1, s2, s3, s4, s5, s6].flatMap((sc) =>
    sc.clips.map((c) => ({...c, sceneStartFrame: sc.startFrame})),
  );

  const subtitleCues: SubtitleCue[] = allClips.map((c) => {
    const clipStartSec = c.globalStartFrame / VIDEO_FPS;
    return {
      id: c.id,
      speaker: c.speaker,
      startSec: clipStartSec,
      endSec: c.sceneStartFrame / VIDEO_FPS + c.localEndSec + 0.14,
      text: c.subtitle,
      words: alignSubtitleWords(c.subtitle, c.words, clipStartSec),
    };
  });

  return {
    scenes,
    allClips,
    subtitleCues,
    totalFrames: cursor,
  };
}

export const AD_SCHEDULE = buildSchedule();

export function isSpeakerTalkingAt(
  clip: ScheduledClip | undefined,
  localSceneFrame: number,
): boolean {
  if (!clip) return false;
  const sceneSec = localSceneFrame / VIDEO_FPS;
  const relSec = sceneSec - clip.localStartSec;
  if (relSec < 0 || relSec > clip.localEndSec - clip.localStartSec) return false;
  return clip.words.some((w) => relSec >= w.start - 0.03 && relSec <= w.end + 0.04);
}
