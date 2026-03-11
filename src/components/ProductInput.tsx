import React, { useState, useRef } from 'react';
import { Camera, Link as LinkIcon, Plus, Trash2, Search, Loader2 } from 'lucide-react';

interface ProductInputProps {
  onAnalyze: (urls: string[], imageBase64?: string, preferences?: string) => void;
  isLoading: boolean;
}

export default function ProductInput({ onAnalyze, isLoading }: ProductInputProps) {
  const [urls, setUrls] = useState<string[]>(['']);
  const [preferences, setPreferences] = useState('');
  const [imageBase64, setImageBase64] = useState<string | undefined>();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddUrl = () => {
    if (urls.length < 3) {
      setUrls([...urls, '']);
    }
  };

  const handleRemoveUrl = (index: number) => {
    const newUrls = urls.filter((_, i) => i !== index);
    if (newUrls.length === 0) newUrls.push('');
    setUrls(newUrls);
  };

  const handleUrlChange = (index: number, value: string) => {
    const newUrls = [...urls];
    newUrls[index] = value;
    setUrls(newUrls);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validUrls = urls.filter(url => url.trim() !== '');
    if (validUrls.length === 0 && !imageBase64) return;
    onAnalyze(validUrls, imageBase64, preferences);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6">
      <h2 className="text-xl font-semibold text-neutral-900 mb-4">Analyze Products</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-3">
          <label className="block text-sm font-medium text-neutral-700">Product URLs (Up to 3)</label>
          {urls.map((url, index) => (
            <div key={index} className="flex items-center gap-2">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <LinkIcon className="h-5 w-5 text-neutral-400" />
                </div>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => handleUrlChange(index, e.target.value)}
                  placeholder="https://amazon.com/..."
                  className="block w-full pl-10 pr-3 py-2 border border-neutral-300 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
              {urls.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveUrl(index)}
                  className="p-2 text-neutral-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              )}
            </div>
          ))}
          {urls.length < 3 && (
            <button
              type="button"
              onClick={handleAddUrl}
              className="flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              <Plus className="h-4 w-4" /> Add another product
            </button>
          )}
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-medium text-neutral-700">Or Upload a Product Image</label>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 border border-neutral-300 rounded-xl text-sm font-medium text-neutral-700 bg-white hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <Camera className="h-5 w-5 text-neutral-400" />
              {imageBase64 ? 'Change Image' : 'Upload Image'}
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              className="hidden"
            />
            {imageBase64 && (
              <div className="relative h-12 w-12 rounded-lg overflow-hidden border border-neutral-200">
                <img src={imageBase64} alt="Preview" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImageBase64(undefined)}
                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <label htmlFor="preferences" className="block text-sm font-medium text-neutral-700">
            Your Preferences (Optional)
          </label>
          <textarea
            id="preferences"
            rows={2}
            value={preferences}
            onChange={(e) => setPreferences(e.target.value)}
            placeholder="E.g., I need a laptop for video editing under $1500, battery life is important."
            className="block w-full border border-neutral-300 rounded-xl shadow-sm py-2 px-3 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading || (urls.every(u => !u) && !imageBase64)}
          className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Search className="h-5 w-5" />
              Analyze & Compare
            </>
          )}
        </button>
      </form>
    </div>
  );
}
