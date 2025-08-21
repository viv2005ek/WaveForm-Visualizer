import React, { useEffect, useRef, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ScriptableContext,
  ChartOptions,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { generateWaveform, EnhancedWaveformPoint } from '../utils/encodingAlgorithms';
import { Activity } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

interface Waveform2DProps {
  bits: string;
  algorithm: string;
}

const Waveform2D: React.FC<Waveform2DProps> = ({ bits, algorithm }) => {
  const chartRef = useRef<any>(null);

  useEffect(() => {
    if (chartRef.current) {
      const chart = chartRef.current;
      chart.update('none');
      setTimeout(() => chart.update('default'), 100);
    }
  }, [bits, algorithm]);

  const { waveformData, bitAnnotations } = useMemo(() => {
    const waveformData = generateWaveform(bits, algorithm);
    const bitAnnotations: { x: number; y: number; bit: string }[] = [];

    // Create bit annotations at each time interval
    for (let i = 0; i <= bits.length; i++) {
      const x = i;
      // Find the y value at this time
      const point = waveformData.find(p => p.x === x) || waveformData.find(p => p.x > x);
      if (point) {
        bitAnnotations.push({
          x: x,
          y: point.y > 0 ? 1.8 : -1.8, // Position above or below the signal
          bit: i < bits.length ? bits[i] : 'END'
        });
      }
    }

    return { waveformData, bitAnnotations };
  }, [bits, algorithm]);

  // Separate pre-assumption and main data
  const preAssumptionData = waveformData.filter(point => point.isPreAssumption);
  const mainData = waveformData.filter(point => !point.isPreAssumption);

  const datasets: any[] = [];

  // Add pre-assumption dataset if available (in grey)
  if (preAssumptionData.length > 0) {
    datasets.push({
      label: 'Pre-assumption Signal',
      data: preAssumptionData.map(p => ({ x: p.x, y: p.y })),
      borderColor: 'rgba(128, 128, 128, 0.8)', // Grey color
      backgroundColor: 'rgba(128, 128, 128, 0.1)',
      borderWidth: 2,
      borderDash: [5, 5],
      pointRadius: 4,
      pointBackgroundColor: 'rgba(128, 128, 128, 0.8)',
      pointBorderColor: '#ffffff',
      pointBorderWidth: 1,
      tension: 0,
      stepped: 'before' as const,
    });
  }

  // Add main waveform dataset
  datasets.push({
    label: `${algorithm} Encoding`,
    data: mainData.map(p => ({ x: p.x, y: p.y })),
    borderColor: (context: ScriptableContext<'line'>) => {
      const ctx = context.chart.ctx;
      const gradient = ctx.createLinearGradient(0, 0, 0, 400);
      gradient.addColorStop(0, '#00FFFF');
      gradient.addColorStop(0.5, '#CCFF00');
      gradient.addColorStop(1, '#FF00FF');
      return gradient;
    },
    backgroundColor: 'rgba(0, 255, 255, 0.1)',
    borderWidth: 3,
    pointRadius: 4,
    pointBackgroundColor: '#00FFFF',
    pointBorderColor: '#ffffff',
    pointBorderWidth: 2,
    tension: 0,
    stepped: 'before' as const,
  });

  const data = {
    datasets,
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 1000,
      easing: 'linear' as const,
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#e2e8f0',
          font: {
            family: 'monospace',
            size: 12,
          },
        },
      },
      title: {
        display: true,
        text: `${algorithm} Encoding: ${bits}`,
        color: '#ffffff',
        font: {
          size: 16,
          weight: 'bold' as const,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleColor: '#00FFFF',
        bodyColor: '#e2e8f0',
        borderColor: '#334155',
        borderWidth: 1,
        callbacks: {
          title: (items) => {
            const item = items[0];
            return `Time: T${item.parsed.x.toFixed(1)}`;
          },
          label: (context) => {
            const value = context.parsed.y;
            const datasetLabel = context.dataset.label || '';
            
            if (datasetLabel.includes('Pre-assumption')) {
              if (value === 1) return 'Assumption: HIGH';
              if (value === 0) return 'Assumption: ZERO';
              if (value === -1) return 'Assumption: LOW';
              return `Assumption: ${value}`;
            }
            
            if (value === 1) return 'Voltage: HIGH (1)';
            if (value === 0) return 'Voltage: ZERO';
            if (value === -1) return 'Voltage: LOW (0)';
            return `Voltage: ${value}`;
          }
        }
      },
      annotation: {
        annotations: [
          // Bit annotations
          ...bitAnnotations.map((annotation, index) => ({
            type: 'label' as const,
            xValue: annotation.x,
            yValue: annotation.y,
            content: `Bit: ${annotation.bit}`,
            color: '#FFD700', // Gold color for better visibility
            font: {
              size: 12,
              weight: 'bold' as const,
              family: 'monospace',
            },
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            borderColor: '#FFD700',
            borderWidth: 1,
            borderRadius: 4,
            padding: 6,
          })),
          // Time markers for pre-assumption
          ...(preAssumptionData.length > 0 ? [
            {
              type: 'line' as const,
              xValue: -0.5,
              borderColor: 'rgba(128, 128, 128, 0.6)',
              borderWidth: 1,
              borderDash: [3, 3],
              label: {
                display: true,
                content: 'T-0.5',
                position: 'start' as const,
                color: 'rgba(128, 128, 128, 0.8)',
                font: {
                  size: 10,
                  family: 'monospace',
                }
              }
            },
            {
              type: 'line' as const,
              xValue: 0,
              borderColor: 'rgba(128, 128, 128, 0.6)',
              borderWidth: 1,
              borderDash: [3, 3],
              label: {
                display: true,
                content: 'T0',
                position: 'start' as const,
                color: 'rgba(128, 128, 128, 0.8)',
                font: {
                  size: 10,
                  family: 'monospace',
                }
              }
            }
          ] : [])
        ]
      }
    },
    scales: {
      x: {
        type: 'linear' as const,
        title: {
          display: true,
          text: 'Time (Bit Intervals)',
          color: '#94a3b8',
          font: { family: 'monospace', size: 12 },
        },
        grid: { 
          color: 'rgba(148, 163, 184, 0.2)',
        },
        ticks: {
          color: '#94a3b8',
          font: { family: 'monospace', size: 10 },
          stepSize: 1,
          callback: (value) => {
            if (value === -0.5) return 'T-0.5';
            return `T${value}`;
          }
        },
        min: preAssumptionData.length > 0 ? -0.5 : 0, // Start exactly at T-0.5
        max: bits.length,
      },
      y: {
        type: 'linear' as const,
        title: {
          display: true,
          text: 'Voltage Level',
          color: '#94a3b8',
          font: { family: 'monospace', size: 12 },
        },
        min: -2,
        max: 2,
        grid: { 
          color: 'rgba(148, 163, 184, 0.2)',
        },
        ticks: {
          stepSize: 1,
          callback: (value) => {
            if (value === 1) return 'HIGH (1)';
            if (value === 0) return 'ZERO';
            if (value === -1) return 'LOW (0)';
            return value;
          },
          color: '#94a3b8',
          font: { family: 'monospace', size: 10 },
        },
      },
    },
  };

  return (
    <div className="bg-slate-800/70 backdrop-blur-sm rounded-xl p-6 border border-slate-600 shadow-2xl">
      <div className="flex items-center gap-3 mb-4">
        <Activity className="w-5 h-5 text-cyan-400" />
        <h3 className="text-lg font-semibold text-white">2D Waveform Visualization</h3>
      </div>
      <div className="h-80 w-full">
        <Line 
          ref={chartRef} 
          data={data} 
          options={options} 
          key={`${bits}-${algorithm}`}
        />
      </div>
    </div>
  );
};

export default Waveform2D;