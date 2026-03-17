import React from 'react';
import {
  Shield,
  ChevronRight,
  ArrowRight,
  Info,
  BarChart3,
  Users,
} from 'lucide-react';

import FeatureCard from '../components/FeatureCard';

const LandingPage = ({ onNavigate }) => {
  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-emerald-50 via-teal-50 to-slate-50">
        <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] bg-[size:20px_20px]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium mb-8 animate-[fadeIn_0.6s_ease-out]">
              <Shield className="w-4 h-4" />
              Powered by Historical Crime Analysis
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-slate-900 mb-6 leading-tight animate-[fadeIn_0.8s_ease-out]">
              Know How Safe Your <br />
              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Destination Is
              </span>
              <br />
              Before You Travel
            </h1>

            <p className="text-xl text-slate-600 mb-12 max-w-2xl mx-auto leading-relaxed animate-[fadeIn_1s_ease-out]">
              Make informed travel decisions with personalized safety ratings
              based on comprehensive crime data analysis and your group's unique
              profile.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-[fadeIn_1.2s_ease-out]">
              <button
                onClick={() => onNavigate('rating')}
                className="group px-8 py-4 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all font-semibold text-lg shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                Check Safety Rating
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => onNavigate('how-it-works')}
                className="px-8 py-4 bg-white text-slate-700 rounded-xl hover:bg-slate-50 transition-colors font-semibold text-lg border-2 border-slate-200 flex items-center justify-center gap-2"
              >
                <Info className="w-5 h-5" />
                How It Works
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid md:grid-cols-3 gap-8">
          <FeatureCard
            icon={<BarChart3 className="w-8 h-8" />}
            title="Data-Driven Insights"
            description="Comprehensive analysis of historical crime patterns and safety trends across regions"
            gradient="from-blue-500 to-cyan-500"
          />
          <FeatureCard
            icon={<Users className="w-8 h-8" />}
            title="Personalized Analysis"
            description="Safety ratings tailored to your group size, composition, and travel time"
            gradient="from-emerald-500 to-teal-500"
          />
          <FeatureCard
            icon={<Shield className="w-8 h-8" />}
            title="Actionable Advice"
            description="Clear, practical recommendations to help you travel safely and confidently"
            gradient="from-violet-500 to-purple-500"
          />
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-br from-emerald-600 to-teal-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to Check Your Destination?
          </h2>
          <p className="text-emerald-100 text-lg mb-8 max-w-2xl mx-auto">
            Get your personalized safety rating in seconds
          </p>
          <button
            onClick={() => onNavigate('rating')}
            className="px-8 py-4 bg-white text-emerald-600 rounded-xl hover:bg-emerald-50 transition-colors font-semibold text-lg shadow-xl inline-flex items-center gap-2"
          >
            Get Started Now
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
