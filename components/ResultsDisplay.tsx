import React, { useRef, useEffect } from 'react';
import type { AnalysisResult } from '../types';
// FIX: Removed 'REQUIRED_EQUIPMENT' from import as it is not exported from '../constants' and was unused in this component.
import { LABEL_COLORS } from '../constants';
import { CheckIcon } from './icons/CheckIcon';
import { XIcon } from './icons/XIcon';

interface ResultsDisplayProps {
  results: AnalysisResult | null;
  imageUrl: string | null;
  isLoading: boolean;
}

const ResultPill: React.FC<{ status: 'PASS' | 'FAIL' }> = ({ status }) => {
  const isPass = status === 'PASS';
  const bgColor = isPass ? 'bg-green-500/20' : 'bg-red-500/20';
  const textColor = isPass ? 'text-green-400' : 'text-red-400';
  const ringColor = isPass ? 'ring-green-500/30' : 'ring-red-500/30';

  return (
    <div className={`inline-flex items-center justify-center px-6 py-2 rounded-full font-bold text-xl ring-1 ring-inset ${bgColor} ${textColor} ${ringColor}`}>
      {status}
    </div>
  );
};

const SkeletonLoader: React.FC = () => (
    <div className="bg-slate-900/30 backdrop-blur-md border border-slate-700 p-6 rounded-lg shadow-lg w-full h-full animate-pulse">
      <div className="h-10 bg-slate-700 rounded-md w-1/3 mx-auto mb-6"></div>
      <div className="h-64 bg-slate-700 rounded-md mb-6"></div>
      <div className="space-y-4">
        <div className="h-6 bg-slate-700 rounded-md w-full"></div>
        <div className="h-6 bg-slate-700 rounded-md w-full"></div>
        <div className="h-6 bg-slate-700 rounded-md w-5/6"></div>
      </div>
    </div>
);


export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ results, imageUrl, isLoading }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const image = imageRef.current;
    const context = canvas?.getContext('2d');

    if (canvas && image && context && results?.detections) {
      const draw = () => {
        const { naturalWidth, naturalHeight, clientWidth, clientHeight } = image;
        canvas.width = clientWidth;
        canvas.height = clientHeight;

        context.clearRect(0, 0, canvas.width, canvas.height);

        results.detections.forEach(detection => {
          const { label, box } = detection;
          const x = box.x_min * canvas.width;
          const y = box.y_min * canvas.height;
          const width = (box.x_max - box.x_min) * canvas.width;
          const height = (box.y_max - box.y_min) * canvas.height;

          const color = LABEL_COLORS[label.toLowerCase()] || LABEL_COLORS['default'];
          
          // Draw bounding box
          context.strokeStyle = color;
          context.lineWidth = 3;
          context.strokeRect(x, y, width, height);

          // Draw label
          context.fillStyle = color;
          context.font = 'bold 16px sans-serif';
          const text = label.toUpperCase();
          const textMetrics = context.measureText(text);
          context.fillRect(x, y - 20, textMetrics.width + 8, 20);
          context.fillStyle = '#fff';
          context.fillText(text, x + 4, y - 5);
        });
      };
      
      if (image.complete) {
        draw();
      } else {
        image.onload = draw;
      }
      
      const resizeObserver = new ResizeObserver(draw);
      resizeObserver.observe(image);

      return () => resizeObserver.disconnect();
    }
  }, [results, imageUrl]);

  if (isLoading) {
    return <SkeletonLoader />;
  }
  
  if (!results) {
    return (
      <div className="bg-slate-900/30 backdrop-blur-md border border-slate-700 p-6 rounded-lg shadow-lg flex items-center justify-center text-slate-400 h-full">
        <p>Analysis results will be displayed here.</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/30 backdrop-blur-md border border-slate-700 p-6 rounded-lg shadow-lg space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Verification Result</h2>
        <ResultPill status={results.status} />
      </div>

      <div className="relative">
        <img ref={imageRef} src={imageUrl!} alt="Analysis subject" className="w-full h-auto rounded-md" />
        <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />
      </div>

      <div>
        <h3 className="text-xl font-semibold mb-3 border-b border-slate-700 pb-2">Required Equipment Checklist</h3>
        <ul className="space-y-2">
          {results.verification.map(({ item, found }) => (
            <li key={item} className={`flex items-center p-2 rounded-md ${found ? 'bg-green-500/10 text-green-300' : 'bg-red-500/10 text-red-300'}`}>
              {found ? <CheckIcon className="w-6 h-6 mr-3 text-green-400" /> : <XIcon className="w-6 h-6 mr-3 text-red-400" />}
              <span className="font-medium">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
