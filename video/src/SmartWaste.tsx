import React from 'react';
import { AbsoluteFill, interpolate, Sequence, Series, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
// @ts-ignore
import { TIMELINE, TOTAL_FRAMES, subtitleCues } from './timing.mjs';
import { C, FONT, clamp } from './theme';
import { S1Pembuka } from './scenes/S1Pembuka';
import { S2Masalah } from './scenes/S2Masalah';
import { S3Lokasi } from './scenes/S3Lokasi';
import { S4Alat } from './scenes/S4Alat';
import { S5Arsitektur } from './scenes/S5Arsitektur';
import { S6Warga } from './scenes/S6Warga';
import { S7Petugas } from './scenes/S7Petugas';
import { S8Skenario } from './scenes/S8Skenario';
import { S9Manfaat } from './scenes/S9Manfaat';
import { S10Penutup } from './scenes/S10Penutup';

export const SCENES: Record<string, React.FC> = {
  pembuka: S1Pembuka, masalah: S2Masalah, lokasi: S3Lokasi, alat: S4Alat, arsitektur: S5Arsitektur,
  warga: S6Warga, petugas: S7Petugas, skenario: S8Skenario, manfaat: S9Manfaat, penutup: S10Penutup,
};

const SUBS = subtitleCues();

// Subtitle tertanam: pita gelap semi-transparan di area aman bawah.
export const Subtitles: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const cue = SUBS.find((s: any) => t >= s.start && t < s.end + 0.05);
  if (!cue) return null;
  const o = interpolate(t, [cue.start, cue.start + 0.12], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 46, pointerEvents: 'none' }}>
      <div style={{ maxWidth: 1560, textAlign: 'center', fontFamily: FONT, fontSize: 42, lineHeight: 1.32, fontWeight: 600, color: '#fff',
        background: 'rgba(17,24,32,.82)', padding: '12px 28px', borderRadius: 16, opacity: o }}>{cue.text}</div>
    </AbsoluteFill>
  );
};

const Progress: React.FC = () => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 0, bottom: 0, height: 6, width: `${(f / TOTAL_FRAMES) * 100}%`, background: C.grass }} />;
};

export type Props = { voice: boolean; music: string };

export const SmartWaste: React.FC<Props> = ({ voice, music }) => (
  <AbsoluteFill style={{ background: C.asphalt950 }}>
    <Series>
      {TIMELINE.map((ch: any, i: number) => {
        const S = SCENES[ch.id];
        return (
          <Series.Sequence key={ch.id} name={`${String(i + 1).padStart(2, '0')} ${ch.label}`} durationInFrames={ch.frames}>
            <S />
            {voice && ch.cues.filter((q: any) => q.audio).map((q: any) => (
              <Sequence key={q.audio} name={`Narasi ${q.audio}`} from={Math.round(q.start * 30)} layout="none">
                <Audio src={staticFile(q.audio)} />
              </Sequence>
            ))}
          </Series.Sequence>
        );
      })}
    </Series>
    {music && <Audio src={staticFile(music)} volume={0.1} loop />}
    <Subtitles />
    <Progress />
  </AbsoluteFill>
);
