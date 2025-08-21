export type EncodingAlgorithm = 'NRZ-L' | 'NRZ-I' | 'Polar RZ' | 'Manchester' | 'Differential Manchester';

export interface WaveformPoint {
  x: number;
  y: number;
}

export interface EncodingData {
  algorithm: EncodingAlgorithm;
  bits: string;
  points: WaveformPoint[];
  timeLabels: string[];
}