import React from 'react';
import { Composition, Folder } from 'remotion';
// @ts-ignore
import { TIMELINE, TOTAL_FRAMES } from './timing.mjs';
import { SCENES, SmartWaste } from './SmartWaste';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="SmartWaste"
      component={SmartWaste}
      durationInFrames={TOTAL_FRAMES}
      fps={30}
      width={1920}
      height={1080}
      // voice: narasi per kalimat dari public/vo/ (lihat src/vo-durations.mjs).
      // music: nama file musik instrumental di public/ (kosong = tanpa musik).
      defaultProps={{ voice: true, music: '' }}
    />
    <Folder name="Bab">
      {TIMELINE.map((ch: any, i: number) => (
        <Composition key={ch.id} id={`Bab${String(i + 1).padStart(2, '0')}-${ch.id}`} component={SCENES[ch.id]} durationInFrames={ch.frames} fps={30} width={1920} height={1080} />
      ))}
    </Folder>
  </>
);
