import { CheckCircle2, FolderTree, Tag, Leaf, Hash } from 'lucide-react';
import type { CategorizationResult } from '../App';

interface ResultsDisplayProps {
  result: CategorizationResult;
}

export default function ResultsDisplay({ result }: ResultsDisplayProps) {
  const { categorization } = result;

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="bg-emerald-600 px-6 py-4 flex items-center gap-3">
        <CheckCircle2 className="w-6 h-6 text-white" />
        <h2 className="text-xl font-bold text-white">Categorization Complete</h2>
      </div>

      <div className="p-6 space-y-6">
        <div className="pb-6 border-b border-gray-200">
          <div className="flex items-start gap-3 mb-2">
            <FolderTree className="w-5 h-5 text-emerald-600 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Primary Category</h3>
              <div className="inline-block bg-emerald-100 text-emerald-800 px-4 py-2 rounded-lg font-semibold">
                {categorization.primaryCategory}
              </div>
            </div>
          </div>
        </div>

        <div className="pb-6 border-b border-gray-200">
          <div className="flex items-start gap-3 mb-2">
            <Hash className="w-5 h-5 text-emerald-600 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Sub-Category</h3>
              <p className="text-gray-800 font-medium">{categorization.subCategory}</p>
            </div>
          </div>
        </div>

        <div className="pb-6 border-b border-gray-200">
          <div className="flex items-start gap-3 mb-3">
            <Tag className="w-5 h-5 text-emerald-600 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">SEO Tags</h3>
              <div className="flex flex-wrap gap-2">
                {categorization.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors"
                  >
                    <span className="text-gray-400">#</span>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-start gap-3 mb-3">
            <Leaf className="w-5 h-5 text-emerald-600 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Sustainability Filters</h3>
              {categorization.sustainabilityFilters.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {categorization.sustainabilityFilters.map((filter, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-800 px-3 py-2 rounded-lg text-sm font-medium"
                    >
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      {filter}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm italic">No sustainability filters detected</p>
              )}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-500">
            Product ID: <span className="font-mono text-gray-700">{result.productId}</span>
          </p>
        </div>
      </div>
    </div>
  );
}