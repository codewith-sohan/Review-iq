import React, { useState } from 'react';
import { ShoppingBag, Sparkles } from 'lucide-react';
import ProductInput from './components/ProductInput';
import AnalysisResults from './components/AnalysisResults';
import Chatbot from './components/Chatbot';
import LiveAudio from './components/LiveAudio';
import { analyzeProducts, AnalysisResult } from './services/gemini';

export default function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (urls: string[], imageBase64?: string, preferences?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const analysis = await analyzeProducts(urls, imageBase64, preferences);
      setResult(analysis);
    } catch (err) {
      console.error('Analysis failed:', err);
      setError('Failed to analyze products. Please try again or check your URLs.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans">
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-xl">
              <ShoppingBag className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-neutral-900 tracking-tight">ReviewIQ</h1>
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full">
            <Sparkles className="h-4 w-4" />
            AI-Powered
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-3xl mx-auto mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl mb-4">
            Shop smarter, not harder.
          </h2>
          <p className="text-lg text-neutral-600">
            Paste up to 3 product links or upload an image. Our AI will analyze reviews, detect fakes, and give you the bottom line.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <div className="sticky top-24">
              <ProductInput onAnalyze={handleAnalyze} isLoading={isLoading} />
              
              {error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                  {error}
                </div>
              )}
            </div>
          </div>
          
          <div className="lg:col-span-8">
            {result ? (
              <AnalysisResults result={result} />
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 bg-white rounded-2xl border border-neutral-200 border-dashed">
                <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mb-4">
                  <ShoppingBag className="h-8 w-8 text-neutral-400" />
                </div>
                <h3 className="text-lg font-medium text-neutral-900 mb-2">No products analyzed yet</h3>
                <p className="text-neutral-500 max-w-sm">
                  Enter product URLs or upload an image on the left to get started with your AI-powered analysis.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Chatbot />
      <LiveAudio />
    </div>
  );
}
