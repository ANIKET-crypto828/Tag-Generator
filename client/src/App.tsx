import { useState } from 'react';
import { Sparkles, Tag, Leaf, ArrowRight, Loader2 } from 'lucide-react';
import ProductForm from './components/ProductForm';
import ResultsDisplay from './components/ResultsDisplay';
import type { CategorizationResult } from './types';

export type { CategorizationResult };

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function App() {
  const [result, setResult] = useState<CategorizationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCategorize = async (name: string, description: string) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`${API_URL}/categorize-product`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to categorize product');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-emerald-600 rounded-2xl shadow-lg">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">
              AI Product Categorizer
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Automatically generate categories, tags, and sustainability filters for your products using AI
          </p>
        </header>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="lg:sticky lg:top-8 h-fit">
            <ProductForm
              onSubmit={handleCategorize}
              loading={loading}
              onReset={handleReset}
              hasResult={!!result}
            />

            {error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800 text-sm font-medium">{error}</p>
              </div>
            )}

            <div className="mt-8 grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <Tag className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
                <p className="text-xs text-gray-600">Auto Tags</p>
              </div>
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <Leaf className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
                <p className="text-xs text-gray-600">Sustainability</p>
              </div>
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <ArrowRight className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
                <p className="text-xs text-gray-600">Categories</p>
              </div>
            </div>
          </div>

          <div>
            {loading && (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <Loader2 className="w-12 h-12 text-emerald-600 mx-auto mb-4 animate-spin" />
                <p className="text-gray-600 font-medium">Analyzing your product...</p>
                <p className="text-sm text-gray-500 mt-2">This may take a few seconds</p>
              </div>
            )}

            {!loading && result && <ResultsDisplay result={result} />}

            {!loading && !result && !error && (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center border-2 border-dashed border-gray-200">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-500 font-medium">Enter product details to get started</p>
                <p className="text-sm text-gray-400 mt-2">
                  AI will analyze and categorize your product automatically
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;