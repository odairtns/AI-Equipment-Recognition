
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ResultsDisplay } from './components/ResultsDisplay';
import { analyzeImageForEquipment } from './services/geminiService';
import type { AnalysisResult } from './types';
import { SparklesIcon } from './components/icons/SparklesIcon';
import { EquipmentManager } from './components/EquipmentManager';

function App() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [results, setResults] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [requiredEquipment, setRequiredEquipment] = useState<string[]>([
    'Hard Hat',
    'Safety Vest',
    'Safety Goggles'
  ]);

  const handleImageUpload = (file: File) => {
    setImageFile(file);
    setResults(null);
    setError(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAddEquipment = (item: string) => {
    if (item && !requiredEquipment.find(i => i.toLowerCase() === item.toLowerCase())) {
      setRequiredEquipment(prev => [...prev, item]);
    }
  };

  const handleRemoveEquipment = (itemToRemove: string) => {
    setRequiredEquipment(prev => prev.filter(item => item !== itemToRemove));
  };

  const handleAnalyzeClick = useCallback(async () => {
    if (!imageUrl) {
      setError("Please upload an image first.");
      return;
    }
    if (requiredEquipment.length === 0) {
        setError("Please add at least one required equipment item before analyzing.");
        return;
    }

    setIsLoading(true);
    setError(null);
    setResults(null);

    try {
      const base64Data = imageUrl.split(',')[1];
      if (!base64Data) {
        throw new Error("Invalid image format.");
      }

      const analysisData = await analyzeImageForEquipment(base64Data);

      if (!analysisData.person_detected) {
        setError("No person was detected in the image. Please try another image.");
        setIsLoading(false);
        return;
      }

      const detectedItems = new Set(analysisData.detections.map(d => d.label.toLowerCase()));
      const verification = requiredEquipment.map(item => ({
        item,
        found: detectedItems.has(item.toLowerCase()),
      }));
      
      const allFound = verification.every(item => item.found);

      setResults({
        detections: analysisData.detections,
        verification,
        status: allFound ? 'PASS' : 'FAIL',
      });

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unknown error occurred during analysis.");
    } finally {
      setIsLoading(false);
    }
  }, [imageUrl, requiredEquipment]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1c122b] to-[#0f0b2b] text-slate-200 font-sans">
      <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        <header className="text-center pt-8 mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
            AI Equipment Recognition
          </h1>
          <p className="mt-2 text-lg text-slate-400">
            Upload an image to verify safety equipment compliance.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="flex flex-col space-y-6">
            <ImageUploader onImageUpload={handleImageUpload} imageUrl={imageUrl} />
            <EquipmentManager 
              requiredEquipment={requiredEquipment}
              onAddEquipment={handleAddEquipment}
              onRemoveEquipment={handleRemoveEquipment}
            />
            <button
              onClick={handleAnalyzeClick}
              disabled={!imageUrl || isLoading}
              className="flex items-center justify-center w-full px-6 py-4 text-lg font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg shadow-lg hover:opacity-90 disabled:bg-slate-500 disabled:bg-none disabled:cursor-not-allowed transition-opacity duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0f0b2b] focus:ring-indigo-500"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analyzing...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-6 h-6 mr-2" />
                  Analyze Equipment
                </>
              )}
            </button>
            {error && <div className="text-center text-red-400 p-3 bg-red-900/50 rounded-lg">{error}</div>}
          </div>

          <ResultsDisplay results={results} imageUrl={imageUrl} isLoading={isLoading} />
        </div>
      </main>
       <footer className="text-center p-4 mt-8 text-slate-500 text-sm">
        <p>Created by Odair Tomaz.</p>
        <p>Powered by Google Gemini. Built with React & Tailwind CSS.</p>
      </footer>
    </div>
  );
}

export default App;
