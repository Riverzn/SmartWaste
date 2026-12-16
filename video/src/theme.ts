import { loadFont } from '@remotion/fonts';
import { Easing, staticFile } from 'remotion';

// Token dari DESIGN.md aplikasi (arah "Kota Mini").
export const C = {
  asphalt: '#1F2933',
  asphalt950: '#111820',
  asphalt700: '#3E4C59',
  asphalt600: '#52606D',
  asphalt200: '#CBD2D9',
  asphalt100: '#E4E7EB',
  sky: '#EAF3FB',
  sky200: '#D6E8F7',
  sky700: '#22577D',
  grass: '#2F9E5B',
  grass600: '#26844B',
  grass300: '#7CC79A',
  grass50: '#EAF6EF',
  bin: '#F2B705',
  bin100: '#FFF4C7',
  brick: '#E4572E',
  brick50: '#FDEDE8',
  blue: '#2563A8',
  white: '#FFFFFF',
};
export const STATUS = { ok: C.grass, warn: C.bin, full: C.brick };
export const statusOf = (v: number) => (v >= 80 ? 'full' : v >= 55 ? 'warn' : 'ok');

export const FONT = 'Plus Jakarta Sans';
loadFont({ family: FONT, url: staticFile('fonts/pjs.woff2'), weight: '200 800' });

export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
