import React from 'react';
import { AlertCircle, ArrowRight } from 'lucide-react';

const AboutPage = ({ onNavigate }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">
          About SafeTravel
        </h1>
        <p className="text-lg text-slate-600">
          Empowering travelers with data-driven safety insights
        </p>
      </div>

      <div className="space-y-8 mb-12">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">
            Our Mission
          </h2>
          <p className="text-slate-600 text-lg leading-relaxed mb-4">
            SafeTravel was created to help tourists make informed decisions about
            their travel destinations. We believe that everyone deserves to explore
            the world safely, and access to accurate, personalized safety
            information is the first step.
          </p>
          <p className="text-slate-600 text-lg leading-relaxed">
            By leveraging historical crime data, advanced analytics, and machine
            learning, we provide tailored safety assessments that consider your
            unique circumstances—from group composition to travel timing.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">
            How We Work
          </h2>
          <div className="space-y-4 text-slate-600 text-lg leading-relaxed">
            <p>
              Our platform analyzes comprehensive historical crime data from
              verified government sources and official databases. We use clustering
              algorithms and pattern recognition to identify safety characteristics
              across different regions.
            </p>
            <p>Each safety assessment is personalized based on factors like:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Group size and composition</li>
              <li>Presence of vulnerable travelers (children, elderly)</li>
              <li>Time of travel (day vs. night)</li>
              <li>Historical crime patterns in the destination</li>
              <li>Regional safety trends and anomalies</li>
            </ul>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-8">
          <h3 className="font-bold text-amber-900 mb-3 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Important Disclaimer
          </h3>
          <p className="text-amber-800 leading-relaxed">
            This platform provides guidance based on historical data and
            statistical analysis. It does not guarantee safety or predict specific
            incidents. Safety conditions can change rapidly, and unforeseen events
            may occur. Always exercise personal judgment, follow local advisories,
            and take appropriate precautions when traveling.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">
            Data Sources
          </h2>
          <p className="text-slate-600 text-lg leading-relaxed">
            We compile data from official government crime statistics, verified law
            enforcement records, and reputable research institutions. Our data is
            regularly updated to ensure accuracy and relevance.
          </p>
        </div>
      </div>

      <div className="text-center">
        <button
          onClick={() => onNavigate('rating')}
          className="px-8 py-4 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-semibold text-lg shadow-lg inline-flex items-center gap-2"
        >
          Check Your Destination
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default AboutPage;
