import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {ClinicReceptionLobbyBg} from '../assets/backgrounds/ClinicStoryBackgrounds';
import {ClinicCharacter} from '../components/ClinicCharacter';

interface Scene01Props {
  durationInFrames: number;
  doctorTalking: boolean;
}

export const Scene01Morning: React.FC<Scene01Props> = ({durationInFrames, doctorTalking}) => {
  const frame = useCurrentFrame();

  // Morning entrance: door opens (0..22), Doctor walks in (6..68), puts on lab coat (82..118), checks diary (118..end)
  const doorOpen = interpolate(frame, [0, 22, 68, 90], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const docWalkProg = interpolate(frame, [4, 72], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const docX = interpolate(docWalkProg, [0, 1], [-10, 115]);
  const docArrived = frame >= 72;
  const wearingCoat = frame >= 98;
  const coatPopScale = frame >= 94 && frame <= 112 ? 1 + Math.sin(((frame - 94) / 18) * Math.PI) * 0.06 : 1;

  // Receptionist typing/checking schedule gently
  const recNod = Math.sin(frame * 0.14) * 2;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <ClinicReceptionLobbyBg doorOpen={doorOpen} />

      {/* Waiting Area Patients sitting squarely on waiting bench */}
      <div style={{position: 'absolute', bottom: 525, left: 315}}>
        <ClinicCharacter
          characterId="waiting_elder"
          action="sit"
          expression="neutral"
          facing="right"
          scale={0.86}
          phaseOffset={12}
        />
      </div>
      <div style={{position: 'absolute', bottom: 525, left: 460}}>
        <ClinicCharacter
          characterId="patient_m"
          action="sit"
          expression="neutral"
          facing="right"
          scale={0.86}
          phaseOffset={31}
        />
      </div>

      {/* Receptionist behind reception desk */}
      <div style={{position: 'absolute', bottom: 455, left: 750, transform: `translateY(${recNod}px)`}}>
        <ClinicCharacter
          characterId="receptionist"
          action="checkDiary"
          expression="happy"
          facing="left"
          scale={0.96}
          phaseOffset={7}
        />
      </div>

      {/* Doctor entering in morning, putting on coat, checking diary */}
      <div style={{position: 'absolute', bottom: 325, left: docX, transform: `scale(${coatPopScale})`, transformOrigin: 'bottom center'}}>
        <ClinicCharacter
          characterId="doctor"
          action={!docArrived ? 'walk' : frame >= 115 ? 'checkDiary' : 'stand'}
          expression="happy"
          facing={docArrived ? 'front' : 'right'}
          wearingCoat={wearingCoat}
          isTalking={doctorTalking}
          scale={1.38}
        />
      </div>
    </AbsoluteFill>
  );
};
