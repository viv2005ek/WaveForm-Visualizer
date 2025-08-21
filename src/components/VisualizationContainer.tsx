import React from 'react';
import Waveform2D from './Waveform2D';
import { EncodingAlgorithm } from '../types';

interface VisualizationContainerProps {
  bits: string;
  algorithm: EncodingAlgorithm;
  showVisualizations: boolean;
}

const VisualizationContainer: React.FC<VisualizationContainerProps> = ({
  bits,
  algorithm,
  showVisualizations
}) => {
  if (!showVisualizations || !bits) {
    return (
      <div className="bg-slate-800/70 backdrop-blur-sm rounded-xl p-12 border border-slate-600 shadow-2xl">
        <div className="text-center text-slate-400">
          <div className="w-24 h-24 mx-auto mb-4 border-4 border-slate-600 rounded-lg flex items-center justify-center">
            <span className="text-2xl">📊</span>
          </div>
          <h3 className="text-xl font-semibold mb-2">Visualization Ready</h3>
          <p className="text-slate-500">Enter a binary sequence and click generate to see the waveforms</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Waveform2D bits={bits} algorithm={algorithm} />
    </div>
  );
};

export default VisualizationContainer;