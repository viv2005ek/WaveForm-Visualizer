import React from 'react';
import { EncodingAlgorithm } from '../types';
import { Cpu, Lock } from 'lucide-react';

interface AlgorithmSelectorProps {
  selected: EncodingAlgorithm;
  onSelect: (algorithm: EncodingAlgorithm) => void;
}

const algorithms: EncodingAlgorithm[] = [
  'NRZ-L',
  'NRZ-I', 
  'Polar RZ',
  'Manchester',
  'Differential Manchester'
];

const algorithmDescriptions: Record<EncodingAlgorithm, string> = {
  'NRZ-L': 'Non-Return-to-Zero Level',
  'NRZ-I': 'Non-Return-to-Zero Inverted',
  'Polar RZ': 'Polar Return-to-Zero',
  'Manchester': 'Manchester Encoding',
  'Differential Manchester': 'Differential Manchester (Locked)'
};

const AlgorithmSelector: React.FC<AlgorithmSelectorProps> = ({ selected, onSelect }) => {
  const isLocked = (algorithm: EncodingAlgorithm) => {
    return algorithm === 'Differential Manchester';
  };

  return (
    <div className="bg-slate-800/70 backdrop-blur-sm rounded-xl p-6 border border-slate-600 shadow-2xl">
      <div className="flex items-center gap-3 mb-4">
        <Cpu className="w-5 h-5 text-lime-400" />
        <h3 className="text-lg font-semibold text-white">Encoding Algorithm</h3>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {algorithms.map((algorithm) => {
          const locked = isLocked(algorithm);
          
          return (
            <button
              key={algorithm}
              onClick={() => !locked && onSelect(algorithm)}
              disabled={locked}
              className={`p-4 rounded-lg border-2 transition-all duration-300 text-left relative
                ${selected === algorithm
                  ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border-cyan-400 text-cyan-300'
                  : locked
                    ? 'bg-slate-900/30 border-slate-600 text-slate-500 cursor-not-allowed'
                    : 'bg-slate-900/50 border-slate-500 text-slate-300 hover:border-slate-400 hover:bg-slate-900/70'
                }
                ${!locked ? 'transform hover:scale-[1.02] active:scale-[0.98]' : ''}
              `}
            >
              {locked && (
                <div className="absolute top-2 right-2">
                  <Lock className="w-3 h-3 text-slate-500" />
                </div>
              )}
              
              <div className={`font-mono font-semibold text-sm mb-1 ${locked ? 'text-slate-500' : ''}`}>
                {algorithm}
                {locked && ' 🔒'}
              </div>
              <div className={`text-xs ${locked ? 'text-slate-500' : 'text-slate-400'}`}>
                {algorithmDescriptions[algorithm]}
              </div>
              
           
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default AlgorithmSelector;