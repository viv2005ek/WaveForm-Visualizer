import React, { useState } from 'react';
import Header from './components/Header';
import BitInput from './components/BitInput';
import AlgorithmSelector from './components/AlgorithmSelector';
import VisualizationContainer from './components/VisualizationContainer';
import Footer from './components/Footer';
import { EncodingAlgorithm } from './types';

function App() {
  const [inputBits, setInputBits] = useState('1011001');
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<EncodingAlgorithm>('NRZ-L');
  const [showVisualizations, setShowVisualizations] = useState(false);

  const handleGenerate = () => {
    if (inputBits.length > 0) {
      setShowVisualizations(true);
    }
  };

  const handleAlgorithmSelect = (algorithm: EncodingAlgorithm) => {
    setSelectedAlgorithm(algorithm);
    if (showVisualizations && inputBits.length > 0) {
      // Trigger re-render of visualizations
      setShowVisualizations(false);
      setTimeout(() => setShowVisualizations(true), 100);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-slate-900/50 to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Section */}
          <Header />
          
          {/* Main Content */}
          <main className="space-y-8">
            {/* Input Controls */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <BitInput
                value={inputBits}
                onChange={setInputBits}
                onGenerate={handleGenerate}
              />
              <AlgorithmSelector
                selected={selectedAlgorithm}
                onSelect={handleAlgorithmSelect}
              />
            </div>
            
            {/* Visualizations */}
            <VisualizationContainer
              bits={inputBits}
              algorithm={selectedAlgorithm}
              showVisualizations={showVisualizations}
            />
          </main>
          
          {/* Footer */}
          <Footer />
        </div>
      </div>
    </div>
  );
}

export default App;