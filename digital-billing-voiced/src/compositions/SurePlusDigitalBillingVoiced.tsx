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
import {Scene01Struggle} from '../scenes/Scene01Struggle';
import {Scene02Frustration} from '../scenes/Scene02Frustration';
import {Scene03Solution} from '../scenes/Scene03Solution';
import {Scene04Transformation} from '../scenes/Scene04Transformation';
import {Scene05BrandEnding} from '../scenes/Scene05BrandEnding';

const {fontFamily} = loadFont('normal', {
  weights: ['500', '600', '700', '800', '900'],
  subsets: ['latin'],
});

const Scene1Wrap: React.FC = () => {
  const f = useCurrentFrame();
  const [cDoc1, cPat, cDoc2] = AD_SCHEDULE.scenes.s1.clips;
  return (
    <SceneTransition type="fadeScale" transitionFrames={8}>
      <Scene01Struggle
        doctorTalking={isSpeakerTalkingAt(cDoc1, f) || isSpeakerTalkingAt(cDoc2, f)}
        patientTalking={isSpeakerTalkingAt(cPat, f)}
      />
    </SceneTransition>
  );
};

const Scene2Wrap: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <SceneTransition type="slideLeft" transitionFrames={8}>
      <Scene02Frustration doctorTalking={isSpeakerTalkingAt(AD_SCHEDULE.scenes.s2.clips[0], f)} />
    </SceneTransition>
  );
};

const Scene3Wrap: React.FC = () => {
  const f = useCurrentFrame();
  const [c1, c2] = AD_SCHEDULE.scenes.s3.clips;
  return (
    <SceneTransition type="wipeUp" transitionFrames={10}>
      <Scene03Solution doctorTalking={isSpeakerTalkingAt(c1, f) || isSpeakerTalkingAt(c2, f)} />
    </SceneTransition>
  );
};

const Scene4Wrap: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <SceneTransition type="slideLeft" transitionFrames={10}>
      <Scene04Transformation doctorTalking={isSpeakerTalkingAt(AD_SCHEDULE.scenes.s4.clips[0], f)} />
    </SceneTransition>
  );
};

const Scene5Wrap: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <SceneTransition type="fadeScale" transitionFrames={10}>
      <Scene05BrandEnding doctorTalking={isSpeakerTalkingAt(AD_SCHEDULE.scenes.s5.clips[0], f)} />
    </SceneTransition>
  );
};

export const SurePlusDigitalBillingVoiced: React.FC = () => {
  const {fps, durationInFrames} = useVideoConfig();
  const {s1, s2, s3, s4, s5} = AD_SCHEDULE.scenes;

  return (
    <AbsoluteFill style={{fontFamily, backgroundColor: '#FFFFFF'}}>
      <Audio
        src={staticFile('audio/bgm_billing_story.wav')}
        volume={(f) => {
          const t = f / fps;
          const anySpeech = AD_SCHEDULE.subtitleCues.some((c) => t >= c.startSec - 0.1 && t <= c.endSec + 0.1);
          const fadeOut = interpolate(f, [durationInFrames - 30, durationInFrames], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (anySpeech ? 0.14 : 0.28) * fadeOut;
        }}
      />

      {AD_SCHEDULE.allClips.map((clip) => (
        <Sequence key={clip.id} from={clip.globalStartFrame} durationInFrames={clip.durationFrames}>
          <Audio src={staticFile(clip.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* SFX */}
      <Sequence from={0} durationInFrames={280}>
        <Audio src={staticFile('audio/sfx_clinic_ambience.wav')} volume={0.22} />
      </Sequence>
      <Sequence from={28} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_footsteps.wav')} volume={0.25} />
      </Sequence>
      <Sequence from={75} durationInFrames={42}>
        <Audio src={staticFile('audio/sfx_printer.wav')} volume={0.26} />
      </Sequence>
      <Sequence from={235} durationInFrames={36}>
        <Audio src={staticFile('audio/sfx_paper.wav')} volume={0.42} />
      </Sequence>
      <Sequence from={s2.startFrame + 15} durationInFrames={60}>
        <Audio src={staticFile('audio/sfx_clock_tick.wav')} volume={0.34} />
      </Sequence>
      <Sequence from={s3.startFrame + 64} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_sparkle.wav')} volume={0.44} />
      </Sequence>
      <Sequence from={s3.startFrame + 144} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_notification.wav')} volume={0.52} />
      </Sequence>
      <Sequence from={s4.startFrame + 48} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_notification.wav')} volume={0.44} />
      </Sequence>
      {[s2.startFrame, s3.startFrame, s4.startFrame, s5.startFrame].map((sf, idx) => (
        <Sequence key={`w_${idx}`} from={Math.max(0, sf - 4)} durationInFrames={14}>
          <Audio src={staticFile('audio/sfx_whoosh.wav')} volume={0.22} />
        </Sequence>
      ))}
      <Sequence from={s5.startFrame + 54} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_sparkle.wav')} volume={0.46} />
      </Sequence>

      <Sequence from={s1.startFrame} durationInFrames={s1.durationFrames}>
        <Scene1Wrap />
      </Sequence>
      <Sequence from={s2.startFrame} durationInFrames={s2.durationFrames}>
        <Scene2Wrap />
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

      <Subtitle cues={AD_SCHEDULE.subtitleCues} fps={fps} />
    </AbsoluteFill>
  );
};
