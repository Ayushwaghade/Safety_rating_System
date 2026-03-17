import React from 'react';
import {
  BarChart3,
  TrendingUp,
  Users,
  Shield,
  ArrowRight,
} from 'lucide-react';

const HowItWorksPage = ({ onNavigate }) => {
  const steps = [
    {
      number: '01',
      title: 'Data Collection',
      description:
        'We gather comprehensive historical crime data from official government sources, police records, and verified databases across multiple regions.',
      icon: <BarChart3 className="w-8 h-8" />,
      color: 'from-blue-500 to-cyan-500',
    },
    {
      number: '02',
      title: 'Machine Learning Analysis',
      description:
        'Advanced algorithms analyze patterns, cluster locations by safety characteristics, and identify key risk factors that impact traveler safety.',
      icon: <TrendingUp className="w-8 h-8" />,
      color: 'from-violet-500 to-purple-500',
    },
    {
      number: '03',
      title: 'Personalization',
      description:
        'Your group composition, travel time, and specific circumstances are factored in to create a tailored safety assessment unique to your situation.',
      icon: <Users className="w-8 h-8" />,
      color: 'from-emerald-500 to-teal-500',
    },
    {
      number: '04',
      title: 'Actionable Results',
      description:
        'Receive a clear safety score, risk level classification, and practical recommendations to help you make informed travel decisions.',
      icon: <Shield className="w-8 h-8" />,
      color: 'from-amber-500 to-orange-500',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">
          How It Works
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Our platform combines data science, machine learning, and personalization
          to provide accurate safety assessments
        </p>
      </div>

      <div className="space-y-12 mb-16">
        {steps.map((step, index) => (
          <div
            key={index}
            className="flex flex-col md:flex-row gap-8 items-start"
          >
            <div className="flex-shrink-0">
              <div
                className={`w-20 h-20 bg-gradient-to-br ${step.color} rounded-2xl flex items-center justify-center text-white shadow-lg`}
              >
                {step.icon}
              </div>
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-4 mb-3">
                <span className="text-4xl font-bold text-slate-200">
                  {step.number}
                </span>
                <h3 className="text-2xl font-bold text-slate-900">
                  {step.title}
                </h3>
              </div>
              <p className="text-slate-600 text-lg leading-relaxed">
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-2xl p-8 text-center text-white">
        <h2 className="text-2xl font-bold mb-4">
          Ready to Get Started?
        </h2>
        <p className="text-emerald-100 mb-6 max-w-2xl mx-auto">
          Check your destination's safety rating now and travel with confidence
        </p>
        <button
          onClick={() => onNavigate('rating')}
          className="px-8 py-4 bg-white text-emerald-600 rounded-xl hover:bg-emerald-50 transition-colors font-semibold inline-flex items-center gap-2 shadow-xl"
        >
          Check Safety Rating
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default HowItWorksPage;
