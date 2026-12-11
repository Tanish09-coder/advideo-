import React from 'react';
import {Composition} from 'remotion';
import {SCENE_WINDOWS} from './assets/audio/schedule';
import {SurePlusDigitalBilling} from './compositions/SurePlusDigitalBilling';
import {VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH} from './constants/theme';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="SurePlusDigitalBilling"
      component={SurePlusDigitalBilling}
      durationInFrames={SCENE_WINDOWS.totalFrames}
      fps={VIDEO_FPS}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
    />
  );
};
