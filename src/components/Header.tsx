import React from 'react';
import { Zap } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="text-center py-8 px-4">
      <div className="flex justify-center items-center gap-3 mb-4">
        <Zap className="w-8 h-8 text-cyan-400" />
        <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
          WaveForm Visualizer
        </h1>
        <Zap className="w-8 h-8 text-lime-400" />
      </div>
      <p className="text-slate-300 text-lg md:text-xl max-w-3xl mx-auto leading-relaxed">
        Interactive Digital Line Encoding Simulator
      </p>
    </header>
  );
};

export default Header;