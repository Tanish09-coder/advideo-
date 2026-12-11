import React from 'react';
import {Composition} from 'remotion';
import {AD_SCHEDULE} from './assets/audio/schedule';
import {SurePlusLostTime} from './compositions/SurePlusLostTime';
import {VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH} from './constants/theme';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="SurePlusLostTime"
      component={SurePlusLostTime}
      durationInFrames={AD_SCHEDULE.totalFrames}
      fps={VIDEO_FPS}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
    />
  );
};
