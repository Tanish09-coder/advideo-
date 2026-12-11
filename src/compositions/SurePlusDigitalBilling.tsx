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
import {
  SCENE_WINDOWS,
  SCHEDULED_CLIPS,
  SUBTITLE_CUES,
  isSpeakerTalkingAt,
} from '../assets/audio/schedule';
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
  return (
    <SceneTransition type="fadeScale" transitionFrames={8}>
      <Scene01Struggle patientTalking={isSpeakerTalkingAt('s1_patient', f)} />
    </SceneTransition>
  );
};

const Scene3Wrap: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <SceneTransition type="wipeUp" transitionFrames={10}>
      <Scene03Solution doctorTalking={isSpeakerTalkingAt('s3_doctor', f)} />
    </SceneTransition>
  );
};

const Scene5Wrap: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <SceneTransition type="fadeScale" transitionFrames={10}>
      <Scene05BrandEnding doctorTalking={isSpeakerTalkingAt('s5_doctor', f)} />
    </SceneTransition>
  );
};

export const SurePlusDigitalBilling: React.FC = () => {
  const {fps, durationInFrames} = useVideoConfig();
  const {s1, s2, s3, s4, s5} = SCENE_WINDOWS;

  return (
    <AbsoluteFill style={{fontFamily, backgroundColor: '#FFFFFF'}}>
      {/* 3-Act Music Score: Comedic (0-9s) -> Dramatic (9-15s) -> Upbeat (15-40s), ducked on speech */}
      <Audio
        src={staticFile('audio/bgm_billing_story.wav')}
        volume={(f) => {
          const t = f / fps;
          const anySpeech = SUBTITLE_CUES.some((c) => t >= c.startSec - 0.1 && t <= c.endSec + 0.1);
          const fadeOut = interpolate(f, [durationInFrames - 30, durationInFrames], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (anySpeech ? 0.16 : 0.34) * fadeOut;
        }}
      />

      {/* Voiceover & Patient Dialogue */}
      {SCHEDULED_CLIPS.map((clip) => (
        <Sequence key={clip.id} from={clip.globalStartFrame} durationInFrames={clip.durationFrames}>
          <Audio src={staticFile(clip.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* Scene 1 SFX: Busy clinic ambience, footsteps, printer, paper rustle & fall */}
      <Sequence from={0} durationInFrames={270}>
        <Audio src={staticFile('audio/sfx_clinic_ambience.wav')} volume={0.32} />
      </Sequence>
      <Sequence from={22} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_footsteps.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={85} durationInFrames={42}>
        <Audio src={staticFile('audio/sfx_printer.wav')} volume={0.34} />
      </Sequence>
      <Sequence from={165} durationInFrames={36}>
        <Audio src={staticFile('audio/sfx_paper.wav')} volume={0.48} />
      </Sequence>
      <Sequence from={205} durationInFrames={36}>
        <Audio src={staticFile('audio/sfx_paper.wav')} volume={0.42} />
      </Sequence>

      {/* Scene 2 SFX: Clock ticks & paper search */}
      <Sequence from={s2.startFrame + 15} durationInFrames={60}>
        <Audio src={staticFile('audio/sfx_clock_tick.wav')} volume={0.4} />
      </Sequence>
      <Sequence from={s2.startFrame + 80} durationInFrames={36}>
        <Audio src={staticFile('audio/sfx_paper.wav')} volume={0.35} />
      </Sequence>

      {/* Scene 3 SFX: Sure+ dashboard sparkle + WhatsApp bill notification */}
      <Sequence from={s3.startFrame + 68} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_sparkle.wav')} volume={0.45} />
      </Sequence>
      <Sequence from={s3.startFrame + 145} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_notification.wav')} volume={0.55} />
      </Sequence>

      {/* Scene 4 SFX: WhatsApp bill notification + footsteps */}
      <Sequence from={s4.startFrame + 65} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_notification.wav')} volume={0.48} />
      </Sequence>
      <Sequence from={s4.startFrame + 135} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_footsteps.wav')} volume={0.28} />
      </Sequence>

      {/* Transition Whooshes */}
      {[s2.startFrame, s3.startFrame, s4.startFrame, s5.startFrame].map((sf, idx) => (
        <Sequence key={`w_${idx}`} from={Math.max(0, sf - 4)} durationInFrames={14}>
          <Audio src={staticFile('audio/sfx_whoosh.wav')} volume={0.25} />
        </Sequence>
      ))}

      {/* Scene 5 Brand Reveal Sparkle */}
      <Sequence from={s5.startFrame + 52} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_sparkle.wav')} volume={0.48} />
      </Sequence>

      {/* 5 SCENES */}
      <Sequence from={s1.startFrame} durationInFrames={s1.durationFrames}>
        <Scene1Wrap />
      </Sequence>

      <Sequence from={s2.startFrame} durationInFrames={s2.durationFrames}>
        <SceneTransition type="slideLeft" transitionFrames={8}>
          <Scene02Frustration />
        </SceneTransition>
      </Sequence>

      <Sequence from={s3.startFrame} durationInFrames={s3.durationFrames}>
        <Scene3Wrap />
      </Sequence>

      <Sequence from={s4.startFrame} durationInFrames={s4.durationFrames}>
        <SceneTransition type="slideLeft" transitionFrames={10}>
          <Scene04Transformation />
        </SceneTransition>
      </Sequence>

      <Sequence from={s5.startFrame} durationInFrames={s5.durationFrames}>
        <Scene5Wrap />
      </Sequence>

      {/* Synchronized Subtitles */}
      <Subtitle cues={SUBTITLE_CUES} fps={fps} />
    </AbsoluteFill>
  );
};
