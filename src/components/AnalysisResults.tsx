import React, { useState } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Play, Pause, Loader2 } from 'lucide-react';
import { AnalysisResult, generateSpeech } from '../services/gemini';
import Markdown from 'react-markdown';

interface AnalysisResultsProps {
  result: AnalysisResult;
}

export default function AnalysisResults({ result }: AnalysisResultsProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);

  const handlePlayAudio = async () => {
    if (isPlaying && audioElement) {
      audioElement.pause();
      setIsPlaying(false);
      return;
    }

    if (audioUrl && audioElement) {
      audioElement.play();
      setIsPlaying(true);
      return;
    }

    try {
      setIsGeneratingAudio(true);
      const textToRead = result.recommendation || result.comparison || result.products[0]?.summary;
      if (!textToRead) return;

      const url = await generateSpeech(textToRead);
      setAudioUrl(url);
      
      const audio = new Audio(url);
      audio.onended = () => setIsPlaying(false);
      setAudioElement(audio);
      
      audio.play();
      setIsPlaying(true);
    } catch (error) {
      console.error('Failed to generate audio:', error);
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  const getTrustColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 50) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  return (
    <div className="space-y-8">
      {/* Products Grid */}
      <div className={`grid gap-6 ${result.products.length === 1 ? 'grid-cols-1' : result.products.length === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-3'}`}>
        {result.products.map((product, index) => (
          <div key={index} className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden flex flex-col">
            <div className="p-6 border-b border-neutral-100 flex-1">
              <h3 className="text-lg font-semibold text-neutral-900 mb-2 line-clamp-2">{product.name}</h3>
              <p className="text-sm text-neutral-600 mb-4">{product.summary}</p>
              
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-emerald-700 flex items-center gap-1 mb-2">
                    <CheckCircle2 className="h-4 w-4" /> Pros
                  </h4>
                  <ul className="space-y-1">
                    {product.pros.map((pro, i) => (
                      <li key={i} className="text-sm text-neutral-600 flex items-start gap-2">
                        <span className="text-emerald-500 mt-0.5">•</span> {pro}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-red-700 flex items-center gap-1 mb-2">
                    <XCircle className="h-4 w-4" /> Cons
                  </h4>
                  <ul className="space-y-1">
                    {product.cons.map((con, i) => (
                      <li key={i} className="text-sm text-neutral-600 flex items-start gap-2">
                        <span className="text-red-500 mt-0.5">•</span> {con}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            
            <div className={`p-4 border-t border-neutral-100 flex items-center justify-between ${getTrustColor(product.trustScore)}`}>
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                <span className="font-medium">Trust Score: {product.trustScore}/100</span>
              </div>
              <div className="group relative">
                <button className="text-xs underline opacity-80 hover:opacity-100">Why?</button>
                <div className="absolute bottom-full right-0 mb-2 w-64 p-3 bg-neutral-900 text-white text-xs rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                  {product.trustReasoning}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Comparison & Recommendation */}
      {(result.comparison || result.recommendation) && (
        <div className="bg-indigo-50 rounded-2xl p-6 border border-indigo-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-indigo-900">AI Analysis & Recommendation</h3>
            <button
              onClick={handlePlayAudio}
              disabled={isGeneratingAudio}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-full text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
            >
              {isGeneratingAudio ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              {isPlaying ? 'Pause' : 'Listen'}
            </button>
          </div>
          
          <div className="space-y-6">
            {result.comparison && (
              <div>
                <h4 className="text-sm font-semibold text-indigo-800 uppercase tracking-wider mb-2">Comparison</h4>
                <div className="prose prose-indigo prose-sm max-w-none text-indigo-950">
                  <Markdown>{result.comparison}</Markdown>
                </div>
              </div>
            )}
            
            {result.recommendation && (
              <div>
                <h4 className="text-sm font-semibold text-indigo-800 uppercase tracking-wider mb-2">Recommendation</h4>
                <div className="prose prose-indigo prose-sm max-w-none text-indigo-950">
                  <Markdown>{result.recommendation}</Markdown>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
