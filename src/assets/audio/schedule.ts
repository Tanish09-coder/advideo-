import timingsRaw from './timings.json';
import {VIDEO_FPS} from '../../constants/theme';
import {SubtitleCue} from '../../components/Subtitle';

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
  solutionLocalFrame: number;
  clips: ScheduledClip[];
}

const secToFrames = (sec: number) => Math.round(sec * VIDEO_FPS);

function buildScene(
  id: string,
  sceneStartFrame: number,
  entries: Array<{clipId: string; gapBeforeSec: number; marksSolutionStart?: boolean}>,
  tailPadSec: number,
): SceneSchedule {
  let cursorSec = 0;
  let solutionLocalSec = 0;
  const clips: ScheduledClip[] = [];

  for (const entry of entries) {
    const t = timings[entry.clipId];
    cursorSec += entry.gapBeforeSec;
    if (entry.marksSolutionStart) {
      solutionLocalSec = Math.max(0, cursorSec - 0.18);
    }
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

  const totalSec = cursorSec + tailPadSec;
  return {
    id,
    startFrame: sceneStartFrame,
    durationFrames: secToFrames(totalSec),
    solutionLocalFrame: secToFrames(solutionLocalSec),
    clips,
  };
}

function buildSchedule() {
  let cursor = 0;

  const s1 = buildScene(
    'scene1',
    cursor,
    [
      {clipId: 's1_narrator_a', gapBeforeSec: 0.2},
      {clipId: 's1_narrator_b', gapBeforeSec: 0.14},
    ],
    0.25,
  );
  cursor += s1.durationFrames;

  const s2 = buildScene(
    'scene2',
    cursor,
    [
      {clipId: 's2_riya', gapBeforeSec: 0.32},
      {clipId: 's2_narrator1', gapBeforeSec: 0.12},
      {clipId: 's2_narrator2', gapBeforeSec: 0.24, marksSolutionStart: true},
    ],
    0.25,
  );
  cursor += s2.durationFrames;

  const s3 = buildScene(
    'scene3',
    cursor,
    [
      {clipId: 's3_priya', gapBeforeSec: 0.22},
      {clipId: 's3_narrator1', gapBeforeSec: 0.12},
      {clipId: 's3_narrator2', gapBeforeSec: 0.24, marksSolutionStart: true},
    ],
    0.25,
  );
  cursor += s3.durationFrames;

  const s4 = buildScene(
    'scene4',
    cursor,
    [
      {clipId: 's4_doctor', gapBeforeSec: 0.2},
      {clipId: 's4_jiya', gapBeforeSec: 0.12},
      {clipId: 's4_narrator1', gapBeforeSec: 0.14},
      {clipId: 's4_narrator2', gapBeforeSec: 0.24, marksSolutionStart: true},
    ],
    0.25,
  );
  cursor += s4.durationFrames;

  const s5 = buildScene(
    'scene5',
    cursor,
    [
      {clipId: 's5_bill', gapBeforeSec: 0.22},
      {clipId: 's5_narrator1', gapBeforeSec: 0.12},
      {clipId: 's5_narrator2', gapBeforeSec: 0.24, marksSolutionStart: true},
    ],
    0.25,
  );
  cursor += s5.durationFrames;

  const s6 = buildScene(
    'scene6',
    cursor,
    [
      {clipId: 's6_narrator_a', gapBeforeSec: 0.2},
      {clipId: 's6_narrator_b', gapBeforeSec: 0.14},
    ],
    0.28,
  );
  cursor += s6.durationFrames;

  const s7 = buildScene(
    'scene7',
    cursor,
    [
      {clipId: 's7_narrator_a', gapBeforeSec: 0.22},
      {clipId: 's7_narrator_b', gapBeforeSec: 0.14},
    ],
    0.85,
  );
  cursor += s7.durationFrames;

  const scenes = {s1, s2, s3, s4, s5, s6, s7};
  const allClips = [s1, s2, s3, s4, s5, s6, s7].flatMap((sc) =>
    sc.clips.map((c) => ({...c, sceneStartFrame: sc.startFrame})),
  );

  const subtitleCues: SubtitleCue[] = allClips.map((c) => ({
    id: c.id,
    speaker: c.speaker,
    startSec: c.globalStartFrame / VIDEO_FPS,
    endSec: (c.sceneStartFrame / VIDEO_FPS) + c.localEndSec + 0.15,
    text: c.subtitle,
  }));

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
