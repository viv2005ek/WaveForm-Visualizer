import React, { useState, useEffect } from 'react';
import { Terminal } from 'lucide-react';

interface BitInputProps {
  value: string;
  onChange: (value: string) => void;
  onGenerate: () => void;
}

const BitInput: React.FC<BitInputProps> = ({ value, onChange, onGenerate }) => {
  const [displayValue, setDisplayValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    if (value !== displayValue) {
      setIsTyping(true);
      let index = 0;
      const timer = setInterval(() => {
        if (index <= value.length) {
          setDisplayValue(value.slice(0, index));
          index++;
        } else {
          setIsTyping(false);
          clearInterval(timer);
        }
      }, 50);
      return () => clearInterval(timer);
    }
  }, [value, displayValue]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    const validBits = inputValue.replace(/[^01]/g, '');
    
    if (inputValue !== validBits && inputValue.length > 0) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
    
    onChange(validBits);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      onGenerate();
    }
  };

  return (
    <div className="bg-slate-800/70 backdrop-blur-sm rounded-xl p-6 border border-slate-600 shadow-2xl">
      <div className="flex items-center gap-3 mb-4">
        <Terminal className="w-5 h-5 text-cyan-400" />
        <h3 className="text-lg font-semibold text-white">Binary Input</h3>
      </div>
      
      <div className={`relative ${shake ? 'animate-pulse' : ''}`}>
        <input
          type="text"
          value={value}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
          placeholder="Enter binary sequence (e.g., 1011001)"
          className="w-full px-4 py-3 bg-slate-900/80 border border-slate-500 rounded-lg 
                   text-lime-400 font-mono text-lg placeholder-slate-400
                   focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20
                   transition-all duration-300"
          maxLength={20}
        />
        {isTyping && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="w-2 h-5 bg-lime-400 animate-pulse"></div>
          </div>
        )}
      </div>
      
      <button
        onClick={onGenerate}
        disabled={!value}
        className="mt-4 w-full px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 
                 text-white font-semibold rounded-lg shadow-lg
                 hover:from-cyan-600 hover:to-blue-600 
                 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed
                 transform hover:scale-[1.02] active:scale-[0.98]
                 transition-all duration-200"
      >
        Generate Waveform
      </button>
    </div>
  );
};

export default BitInput;