import timingsRaw from './timings.json';
import {EXACT_TOTAL_FRAMES, VIDEO_FPS} from '../../constants/theme';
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

// Exact 40-second (1200 frames) storyboard windows:
// Scene 1: 0-9s (0..270)
// Scene 2: 9-15s (270..450)
// Scene 3: 15-25s (450..750)
// Scene 4: 25-34s (750..1020)
// Scene 5: 34-40s (1020..1200)
export const SCENE_WINDOWS = {
  s1: {startFrame: 0, durationFrames: 270},
  s2: {startFrame: 270, durationFrames: 180},
  s3: {startFrame: 450, durationFrames: 300},
  s4: {startFrame: 750, durationFrames: 270},
  s5: {startFrame: 1020, durationFrames: 180},
  totalFrames: EXACT_TOTAL_FRAMES,
};

export interface ScheduledClip {
  id: string;
  file: string;
  speaker: string;
  globalStartFrame: number;
  durationFrames: number;
  localStartSec: number;
  localEndSec: number;
  subtitle: string;
  words: WordTiming[];
}

function scheduleClip(id: string, globalStartFrame: number, sceneStartFrame: number): ScheduledClip {
  const t = timings[id];
  const localStartSec = (globalStartFrame - sceneStartFrame) / VIDEO_FPS;
  const activeDur = t.speechEnd || t.duration;
  return {
    id,
    file: t.file,
    speaker: t.speaker,
    globalStartFrame,
    durationFrames: Math.ceil(t.duration * VIDEO_FPS) + 2,
    localStartSec,
    localEndSec: localStartSec + activeDur,
    subtitle: t.subtitle,
    words: t.words,
  };
}

export const SCHEDULED_CLIPS: ScheduledClip[] = [
  // Scene 1 (frame 120 = 4.0s): Patient asks "Doctor, bill mil jayega?"
  scheduleClip('s1_patient', 120, SCENE_WINDOWS.s1.startFrame),
  // Scene 3 (frame 474 = 15.8s): Doctor VO "Phir maine choose kiya Sure+."
  scheduleClip('s3_doctor', 474, SCENE_WINDOWS.s3.startFrame),
  // Scene 5 (frame 1065 = 35.5s): Doctor VO "Less paperwork. More focus on patients. Sure+."
  scheduleClip('s5_doctor', 1065, SCENE_WINDOWS.s5.startFrame),
];

export const SUBTITLE_CUES: SubtitleCue[] = SCHEDULED_CLIPS.map((c) => ({
  id: c.id,
  speaker: c.speaker,
  startSec: c.globalStartFrame / VIDEO_FPS,
  endSec: c.globalStartFrame / VIDEO_FPS + (c.localEndSec - c.localStartSec) + 0.16,
  text: c.subtitle,
}));

export function isSpeakerTalkingAt(clipId: string, localSceneFrame: number): boolean {
  const clip = SCHEDULED_CLIPS.find((c) => c.id === clipId);
  if (!clip) return false;
  const sceneSec = localSceneFrame / VIDEO_FPS;
  const relSec = sceneSec - clip.localStartSec;
  if (relSec < 0 || relSec > clip.localEndSec - clip.localStartSec) return false;
  return clip.words.some((w) => relSec >= w.start - 0.03 && relSec <= w.end + 0.04);
}
