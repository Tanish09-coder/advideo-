import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Poppins';
import {AD_SCHEDULE, isSpeakerTalkingAt} from '../assets/audio/schedule';
import {SceneTransition} from '../components/SceneTransition';
import {Subtitle} from '../components/Subtitle';
import {Scene01Morning} from '../scenes/Scene01Morning';
import {Scene02Missed} from '../scenes/Scene02Missed';
import {Scene03Realisation} from '../scenes/Scene03Realisation';
import {Scene04SurePlus} from '../scenes/Scene04SurePlus';
import {Scene05Difference} from '../scenes/Scene05Difference';
import {Scene06BrandEnding} from '../scenes/Scene06BrandEnding';

const {fontFamily} = loadFont('normal', {
  weights: ['500', '600', '700', '800', '900'],
  subsets: ['latin'],
});

const Scene1Wrap: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const clip = AD_SCHEDULE.scenes.s1.clips[0];
  return (
    <SceneTransition type="fadeScale" transitionFrames={8}>
      <Scene01Morning durationInFrames={dur} doctorTalking={isSpeakerTalkingAt(clip, f)} />
    </SceneTransition>
  );
};

const Scene2Wrap: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const [c1, c2] = AD_SCHEDULE.scenes.s2.clips;
  const talking = isSpeakerTalkingAt(c1, f) || isSpeakerTalkingAt(c2, f);
  return (
    <SceneTransition type="slideLeft" transitionFrames={10}>
      <Scene02Missed durationInFrames={dur} doctorTalking={talking} />
    </SceneTransition>
  );
};

const Scene3Wrap: React.FC = () => {
  const f = useCurrentFrame();
  const clip = AD_SCHEDULE.scenes.s3.clips[0];
  return (
    <SceneTransition type="slideLeft" transitionFrames={10}>
      <Scene03Realisation doctorTalking={isSpeakerTalkingAt(clip, f)} />
    </SceneTransition>
  );
};

const Scene4Wrap: React.FC = () => {
  const f = useCurrentFrame();
  const clip = AD_SCHEDULE.scenes.s4.clips[0];
  return (
    <SceneTransition type="wipeUp" transitionFrames={12}>
      <Scene04SurePlus doctorTalking={isSpeakerTalkingAt(clip, f)} />
    </SceneTransition>
  );
};

const Scene5Wrap: React.FC = () => {
  const f = useCurrentFrame();
  const clip = AD_SCHEDULE.scenes.s5.clips[0];
  return (
    <SceneTransition type="slideLeft" transitionFrames={10}>
      <Scene05Difference doctorTalking={isSpeakerTalkingAt(clip, f)} />
    </SceneTransition>
  );
};

const Scene6Wrap: React.FC = () => {
  const f = useCurrentFrame();
  const clip = AD_SCHEDULE.scenes.s6.clips[0];
  return (
    <SceneTransition type="fadeScale" transitionFrames={10}>
      <Scene06BrandEnding doctorTalking={isSpeakerTalkingAt(clip, f)} />
    </SceneTransition>
  );
};

export const SurePlusLostTime: React.FC = () => {
  const {fps, durationInFrames} = useVideoConfig();
  const {s1, s2, s3, s4, s5, s6} = AD_SCHEDULE.scenes;

  return (
    <AbsoluteFill style={{fontFamily, backgroundColor: '#FFFFFF'}}>
      {/* Emotional -> Uplifting Background Score ducked below Doctor VO */}
      <Audio
        src={staticFile('audio/bgm_clinic_story.wav')}
        loop
        volume={(f) => {
          const t = f / fps;
          const anySpeech = AD_SCHEDULE.subtitleCues.some(
            (c) => t >= c.startSec - 0.1 && t <= c.endSec + 0.1,
          );
          const fadeOut = interpolate(
            f,
            [durationInFrames - 36, durationInFrames],
            [1, 0],
            {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
          );
          return (anySpeech ? 0.14 : 0.28) * fadeOut;
        }}
      />

      {/* Doctor's Hinglish Voiceover & Soft Dialogue */}
      {AD_SCHEDULE.allClips.map((clip) => (
        <Sequence key={clip.id} from={clip.globalStartFrame} durationInFrames={clip.durationFrames}>
          <Audio src={staticFile(clip.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* Storytelling Sound Effects */}
      {/* Scene 1: Morning door chime & footsteps */}
      <Sequence from={4} durationInFrames={24}>
        <Audio src={staticFile('audio/sfx_door_chime.wav')} volume={0.38} />
      </Sequence>
      <Sequence from={10} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_footsteps.wav')} volume={0.28} />
      </Sequence>

      {/* Scene 2: Wall clock ticking during empty wait */}
      <Sequence from={s2.startFrame + 48} durationInFrames={50}>
        <Audio src={staticFile('audio/sfx_clock_tick.wav')} volume={0.35} />
      </Sequence>
      <Sequence from={s2.startFrame + 145} durationInFrames={48}>
        <Audio src={staticFile('audio/sfx_clock_tick.wav')} volume={0.38} />
      </Sequence>

      {/* Scene 4: Sure+ dashboard sparkle, patient call ring & WhatsApp alert */}
      <Sequence from={s4.startFrame + 8} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_sparkle.wav')} volume={0.42} />
      </Sequence>
      <Sequence from={s4.startFrame + 112} durationInFrames={40}>
        <Audio src={staticFile('audio/sfx_phone_ring.wav')} volume={0.38} />
      </Sequence>
      <Sequence from={s4.startFrame + 184} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_notification.wav')} volume={0.48} />
      </Sequence>

      {/* Scene 5: Patient arrival chime & footsteps */}
      <Sequence from={s5.startFrame + 4} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_door_chime.wav')} volume={0.36} />
      </Sequence>

      {/* Transition Whooshes */}
      {[s2.startFrame, s3.startFrame, s4.startFrame, s5.startFrame, s6.startFrame].map((sf, idx) => (
        <Sequence key={`w_${idx}`} from={Math.max(0, sf - 4)} durationInFrames={15}>
          <Audio src={staticFile('audio/sfx_whoosh.wav')} volume={0.24} />
        </Sequence>
      ))}

      {/* Scene 6 Brand Reveal Sparkle */}
      <Sequence from={s6.startFrame + 50} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_sparkle.wav')} volume={0.48} />
      </Sequence>

      {/* VISUAL SCENES */}
      <Sequence from={s1.startFrame} durationInFrames={s1.durationFrames}>
        <Scene1Wrap dur={s1.durationFrames} />
      </Sequence>

      <Sequence from={s2.startFrame} durationInFrames={s2.durationFrames}>
        <Scene2Wrap dur={s2.durationFrames} />
      </Sequence>

      <Sequence from={s3.startFrame} durationInFrames={s3.durationFrames}>
        <Scene3Wrap />
      </Sequence>

      <Sequence from={s4.startFrame} durationInFrames={s4.durationFrames}>
        <Scene4Wrap />
      </Sequence>

      <Sequence from={s5.startFrame} durationInFrames={s5.durationFrames}>
        <Scene5Wrap />
      </Sequence>

      <Sequence from={s6.startFrame} durationInFrames={s6.durationFrames}>
        <Scene6Wrap />
      </Sequence>

      {/* Synchronized Hinglish Subtitles */}
      <Subtitle cues={AD_SCHEDULE.subtitleCues} fps={fps} />
    </AbsoluteFill>
  );
};
