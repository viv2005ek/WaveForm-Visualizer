import { WaveformPoint } from '../types';

export interface EnhancedWaveformPoint extends WaveformPoint {
  isPreAssumption?: boolean;
}

export const generateWaveform = (bits: string, algorithm: string): EnhancedWaveformPoint[] => {
  const points: EnhancedWaveformPoint[] = [];
  const bitDuration = 1;
  let currentLevel = 1; // used in transition-based schemes

  const addPoint = (x: number, y: number, isPreAssumption: boolean = false) => {
    if (points.length > 0) {
      const last = points[points.length - 1];
      // ensure vertical step instead of diagonal
      if (last.y !== y) {
        points.push({ x: last.x, y: last.y, isPreAssumption: last.isPreAssumption }); // maintain current level
        points.push({ x, y: last.y, isPreAssumption: last.isPreAssumption });         // horizontal line to transition point
        points.push({ x, y, isPreAssumption });                 // vertical transition
        return;
      }
    }
    points.push({ x, y, isPreAssumption });
  };

  // Add pre-assumption signal from T-0.5 to T0 for transition-based schemes
  if (algorithm === 'NRZ-I' || algorithm === 'Differential Manchester') {
    const assumptionLevel = 1; // Assume high level at T-0.5
    addPoint(-0.5, assumptionLevel, true);
    addPoint(0, assumptionLevel, true);
    
    // Set current level to the assumption level for the main algorithm
    currentLevel = assumptionLevel;
  }

  for (let i = 0; i < bits.length; i++) {
    const bit = bits[i];
    const startTime = i * bitDuration;
    const endTime = (i + 1) * bitDuration;
    const halfTime = startTime + bitDuration / 2;

    switch (algorithm) {
      case 'NRZ-L': {
        // 1 = HIGH, 0 = LOW
        const level = bit === '1' ? 1 : -1;
        addPoint(startTime, level);
        addPoint(endTime, level);
        break;
      }

      case 'NRZ-I': {
        // Transition on 1, no transition on 0
        if (i === 0) {
          // We already have the point at T0 from pre-assumption (level = 1)
          // Now handle the first bit
          
          if (bit === '1') {
            // Transition for bit 1: invert the level
            currentLevel = -currentLevel; // becomes -1
            addPoint(startTime, currentLevel);
          }
          // For bit 0: no transition, keep level = 1
          // We need to add the point at startTime to continue the signal
          else {
            addPoint(startTime, currentLevel); // continue at level 1
          }
        } else {
          // For subsequent bits
          addPoint(startTime, currentLevel);
          
          if (bit === '1') {
            currentLevel = -currentLevel; // transition
            addPoint(startTime, currentLevel);
          }
        }
        addPoint(endTime, currentLevel);
        break;
      }

      case 'Polar RZ': {
        // 1 = HIGH, 0 = LOW, return to zero at half period
        const level = bit === '1' ? 1 : -1;
        addPoint(startTime, level);
        addPoint(halfTime, level);
        addPoint(halfTime, 0);
        addPoint(endTime, 0);
        break;
      }

      case 'Manchester': {
        // Manchester: 1 = high-to-low, 0 = low-to-high
        if (bit === '1') {
          addPoint(startTime, 1);
          addPoint(halfTime, 1);
          addPoint(halfTime, -1);
          addPoint(endTime, -1);
        } else {
          addPoint(startTime, -1);
          addPoint(halfTime, -1);
          addPoint(halfTime, 1);
          addPoint(endTime, 1);
        }
        break;
      }

      case 'Differential Manchester': {
        // Differential Manchester encoding rules:
        // - Always transition at the middle of each bit period
        // - Transition at the beginning if the bit is 0
        // - No transition at the beginning if the bit is 1
        
        if (i === 0) {
          // For first bit, we start from the pre-assumption level at T0
          // No need to add point at startTime since we already have it from pre-assumption
        } else {
          addPoint(startTime, currentLevel);
        }

        // Transition at start if bit is 0
        if (bit === '0') {
          currentLevel = -currentLevel;
          addPoint(startTime, currentLevel);
        }

        // Always transition at middle
        addPoint(halfTime, currentLevel);
        currentLevel = -currentLevel;
        addPoint(halfTime, currentLevel);
        addPoint(endTime, currentLevel);
        break;
      }
    }
  }

  return points;
};

export const generateTimeLabels = (bits: string): string[] => {
  const labels: string[] = [];
  
  // Add T-0.5 for transition-based schemes
  if (bits.length > 0) {
    labels.push('T-0.5');
  }
  
  for (let i = 0; i <= bits.length; i++) {
    labels.push(`T${i}`);
  }
  return labels;
};