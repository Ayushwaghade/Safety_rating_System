import React from 'react';
import {
  Shield,
  Info,
  BarChart3,
  ChevronRight,
} from 'lucide-react';

const ResultPage = ({ result, onNavigate }) => {
  if (!result) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <p className="text-slate-600 mb-4">No results to display</p>
        <button
          onClick={() => onNavigate('rating')}
          className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
        >
          Check Safety Rating
        </button>
      </div>
    );
  }

  const getScoreColor = (score) => {
    if (score >= 80)
      return {
        bg: 'bg-emerald-500',
        text: 'text-emerald-600',
        ring: 'stroke-emerald-500',
      };
    if (score >= 65)
      return {
        bg: 'bg-green-500',
        text: 'text-green-600',
        ring: 'stroke-green-500',
      };
    if (score >= 50)
      return {
        bg: 'bg-amber-500',
        text: 'text-amber-600',
        ring: 'stroke-amber-500',
      };
    if (score >= 35)
      return {
        bg: 'bg-orange-500',
        text: 'text-orange-600',
        ring: 'stroke-orange-500',
      };
    return {
      bg: 'bg-red-500',
      text: 'text-red-600',
      ring: 'stroke-red-500',
    };
  };

  const colors = getScoreColor(result.final_score);
  const circumference = 2 * Math.PI * 90;
  const strokeDashoffset =
    circumference - (result.final_score / 100) * circumference;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">
          Safety Assessment Results
        </h1>
        <p className="text-slate-600">{result.location}</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        {/* Safety Score Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 text-center">
          <h2 className="text-xl font-semibold text-slate-900 mb-6">
            Safety Score
          </h2>

          <div className="relative w-64 h-64 mx-auto mb-6">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="128"
                cy="128"
                r="90"
                stroke="#e2e8f0"
                strokeWidth="20"
                fill="none"
              />
              <circle
                cx="128"
                cy="128"
                r="90"
                className={colors.ring}
                strokeWidth="20"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 1s ease-out' }}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-6xl font-bold ${colors.text}`}>
                {result.final_score}
              </span>
              <span className="text-slate-500 text-lg">out of 100</span>
            </div>
          </div>

          <div
            className={`inline-flex items-center gap-2 px-6 py-3 ${colors.bg} bg-opacity-10 rounded-full`}
          >
            <Shield className={`w-5 h-5 ${colors.text}`} />
            <span className={`font-bold text-lg ${colors.text}`}>
              {result.safety_level}
            </span>
          </div>
        </div>

        {/* Advice Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
          <h2 className="text-xl font-semibold text-slate-900 mb-6 flex items-center gap-2">
            <Info className="w-6 h-6 text-emerald-600" />
            Recommendations
          </h2>

          <div className="mb-6">
            <div className="p-4 bg-emerald-50 border-l-4 border-emerald-600 rounded">
              <p className="text-slate-700 font-medium leading-relaxed">
                {result.advice}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-3">
              Key Factors
            </h3>

            <div className="space-y-3">
              {result.reasons.map((reason, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-2 flex-shrink-0" />
                  <p className="text-slate-600 leading-relaxed">{reason}</p>
                </div>
              ))}

              {result.reasons.length === 0 && (
                <p className="text-slate-500 italic">
                  No specific risk factors identified
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button
          onClick={() => onNavigate('insights')}
          className="px-6 py-3 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors font-medium flex items-center justify-center gap-2"
        >
          <BarChart3 className="w-5 h-5" />
          View Crime Insights
        </button>

        <button
          onClick={() => onNavigate('rating')}
          className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium flex items-center justify-center gap-2"
        >
          Check Another Location
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default ResultPage;
