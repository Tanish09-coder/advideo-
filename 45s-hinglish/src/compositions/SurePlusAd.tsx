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
import {Scene01Opening} from '../scenes/Scene01Opening';
import {Scene02Riya} from '../scenes/Scene02Riya';
import {Scene03Priya} from '../scenes/Scene03Priya';
import {Scene04Jiya} from '../scenes/Scene04Jiya';
import {Scene05Bill} from '../scenes/Scene05Bill';
import {Scene06Transformation} from '../scenes/Scene06Transformation';
import {Scene07BrandReveal} from '../scenes/Scene07BrandReveal';

const {fontFamily} = loadFont('normal', {
  weights: ['500', '600', '700', '800', '900'],
  subsets: ['latin'],
});

const Scene2Wrapper: React.FC = () => {
  const frame = useCurrentFrame();
  const s2 = AD_SCHEDULE.scenes.s2;
  const riyaClip = s2.clips.find((c) => c.id === 's2_riya');
  return (
    <SceneTransition type="slideLeft" transitionFrames={10}>
      <Scene02Riya
        solutionStartFrame={s2.solutionLocalFrame}
        riyaTalking={isSpeakerTalkingAt(riyaClip, frame)}
      />
    </SceneTransition>
  );
};

const Scene3Wrapper: React.FC = () => {
  const frame = useCurrentFrame();
  const s3 = AD_SCHEDULE.scenes.s3;
  const priyaClip = s3.clips.find((c) => c.id === 's3_priya');
  return (
    <SceneTransition type="slideLeft" transitionFrames={10}>
      <Scene03Priya
        solutionStartFrame={s3.solutionLocalFrame}
        priyaTalking={isSpeakerTalkingAt(priyaClip, frame)}
      />
    </SceneTransition>
  );
};

const Scene4Wrapper: React.FC = () => {
  const frame = useCurrentFrame();
  const s4 = AD_SCHEDULE.scenes.s4;
  const docClip = s4.clips.find((c) => c.id === 's4_doctor');
  const jiyaClip = s4.clips.find((c) => c.id === 's4_jiya');
  return (
    <SceneTransition type="slideLeft" transitionFrames={10}>
      <Scene04Jiya
        solutionStartFrame={s4.solutionLocalFrame}
        doctorTalking={isSpeakerTalkingAt(docClip, frame)}
        jiyaTalking={isSpeakerTalkingAt(jiyaClip, frame)}
      />
    </SceneTransition>
  );
};

const Scene5Wrapper: React.FC = () => {
  const frame = useCurrentFrame();
  const s5 = AD_SCHEDULE.scenes.s5;
  const billClip = s5.clips.find((c) => c.id === 's5_bill');
  return (
    <SceneTransition type="slideLeft" transitionFrames={10}>
      <Scene05Bill
        solutionStartFrame={s5.solutionLocalFrame}
        billTalking={isSpeakerTalkingAt(billClip, frame)}
      />
    </SceneTransition>
  );
};

export const SurePlusHinglishAd: React.FC = () => {
  const {fps, durationInFrames} = useVideoConfig();
  const {s1, s2, s3, s4, s5, s6, s7} = AD_SCHEDULE.scenes;

  return (
    <AbsoluteFill style={{fontFamily, backgroundColor: '#FFFFFF'}}>
      {/* Cheerful BGM bed ducked cleanly below Hinglish VO */}
      <Audio
        src={staticFile('audio/bgm_cheerful.wav')}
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

      {/* Voiceover & Character Dialogue */}
      {AD_SCHEDULE.allClips.map((clip) => (
        <Sequence key={clip.id} from={clip.globalStartFrame} durationInFrames={clip.durationFrames}>
          <Audio src={staticFile(clip.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* Subtle Movie Sound Effects */}
      {/* Scene 1 footsteps */}
      <Sequence from={12} durationInFrames={24}>
        <Audio src={staticFile('audio/sfx_footsteps.wav')} volume={0.28} />
      </Sequence>

      {/* Scene 2: Phone ring & WhatsApp reminder */}
      <Sequence from={s2.startFrame + s2.solutionLocalFrame + 4} durationInFrames={40}>
        <Audio src={staticFile('audio/sfx_phone_ring.wav')} volume={0.42} />
      </Sequence>
      <Sequence from={s2.startFrame + s2.solutionLocalFrame + 66} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_notification.wav')} volume={0.5} />
      </Sequence>

      {/* Scene 3: Bag/drawer rustle & Digital Rx sparkle */}
      <Sequence from={s3.startFrame + 8} durationInFrames={26}>
        <Audio src={staticFile('audio/sfx_paper.wav')} volume={0.35} />
      </Sequence>
      <Sequence from={s3.startFrame + s3.solutionLocalFrame + 18} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_sparkle.wav')} volume={0.45} />
      </Sequence>

      {/* Scene 4: Jiya footsteps, paper shuffle & Medical report chime */}
      <Sequence from={s4.startFrame + 2} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_footsteps.wav')} volume={0.25} />
      </Sequence>
      <Sequence from={s4.startFrame + 54} durationInFrames={26}>
        <Audio src={staticFile('audio/sfx_paper.wav')} volume={0.32} />
      </Sequence>
      <Sequence from={s4.startFrame + s4.solutionLocalFrame + 18} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_sparkle.wav')} volume={0.45} />
      </Sequence>

      {/* Scene 5: Wallet/paper rustle & WhatsApp bill notification */}
      <Sequence from={s5.startFrame + 6} durationInFrames={26}>
        <Audio src={staticFile('audio/sfx_paper.wav')} volume={0.32} />
      </Sequence>
      <Sequence from={s5.startFrame + s5.solutionLocalFrame + 6} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_notification.wav')} volume={0.5} />
      </Sequence>

      {/* Transition Whooshes */}
      {[s2.startFrame, s3.startFrame, s4.startFrame, s5.startFrame, s6.startFrame, s7.startFrame].map(
        (sf, idx) => (
          <Sequence key={`whoosh_${idx}`} from={Math.max(0, sf - 4)} durationInFrames={15}>
            <Audio src={staticFile('audio/sfx_whoosh.wav')} volume={0.26} />
          </Sequence>
        ),
      )}

      {/* Scene 7 Brand Sparkle */}
      <Sequence from={s7.startFrame + 4} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_sparkle.wav')} volume={0.48} />
      </Sequence>

      {/* 7 Continuous Animated Movie Scenes */}
      <Sequence from={s1.startFrame} durationInFrames={s1.durationFrames}>
        <SceneTransition type="fadeScale" transitionFrames={8}>
          <Scene01Opening durationInFrames={s1.durationFrames} />
        </SceneTransition>
      </Sequence>

      <Sequence from={s2.startFrame} durationInFrames={s2.durationFrames}>
        <Scene2Wrapper />
      </Sequence>

      <Sequence from={s3.startFrame} durationInFrames={s3.durationFrames}>
        <Scene3Wrapper />
      </Sequence>

      <Sequence from={s4.startFrame} durationInFrames={s4.durationFrames}>
        <Scene4Wrapper />
      </Sequence>

      <Sequence from={s5.startFrame} durationInFrames={s5.durationFrames}>
        <Scene5Wrapper />
      </Sequence>

      <Sequence from={s6.startFrame} durationInFrames={s6.durationFrames}>
        <SceneTransition type="wipeUp" transitionFrames={12}>
          <Scene06Transformation durationInFrames={s6.durationFrames} />
        </SceneTransition>
      </Sequence>

      <Sequence from={s7.startFrame} durationInFrames={s7.durationFrames}>
        <SceneTransition type="fadeScale" transitionFrames={12}>
          <Scene07BrandReveal />
        </SceneTransition>
      </Sequence>

      {/* Synchronized Romanized Hinglish Subtitles */}
      <Subtitle cues={AD_SCHEDULE.subtitleCues} fps={fps} />
    </AbsoluteFill>
  );
};
