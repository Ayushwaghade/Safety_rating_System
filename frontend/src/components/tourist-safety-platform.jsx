import React, { useState } from 'react';
import { AlertCircle, Shield, TrendingUp, Users, Clock, MapPin, ChevronRight, Star, CheckCircle, BarChart3, Info, ArrowRight, Moon, Sun } from 'lucide-react';

// Main App Component with Routing
const TouristSafetyPlatform = () => {
  const [currentPage, setCurrentPage] = useState('landing');
  const [safetyResult, setSafetyResult] = useState(null);

  const renderPage = () => {
    switch(currentPage) {
      case 'landing': return <LandingPage onNavigate={setCurrentPage} />;
      case 'rating': return <SafetyRatingPage onNavigate={setCurrentPage} setSafetyResult={setSafetyResult} />;
      case 'result': return <ResultPage result={safetyResult} onNavigate={setCurrentPage} />;
      case 'insights': return <CrimeInsightsPage onNavigate={setCurrentPage} />;
      case 'how-it-works': return <HowItWorksPage onNavigate={setCurrentPage} />;
      case 'feedback': return <FeedbackPage onNavigate={setCurrentPage} />;
      case 'about': return <AboutPage onNavigate={setCurrentPage} />;
      default: return <LandingPage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation currentPage={currentPage} onNavigate={setCurrentPage} />
      {renderPage()}
      <Footer onNavigate={setCurrentPage} />
    </div>
  );
};

// Navigation Component
const Navigation = ({ currentPage, onNavigate }) => {
  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div 
            className="flex items-center gap-2 cursor-pointer group"
            onClick={() => onNavigate('landing')}
          >
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              SafeTravel
            </span>
          </div>
          
          <div className="hidden md:flex items-center gap-6">
            <NavLink onClick={() => onNavigate('rating')} active={currentPage === 'rating'}>
              Check Safety
            </NavLink>
            <NavLink onClick={() => onNavigate('insights')} active={currentPage === 'insights'}>
              Crime Insights
            </NavLink>
            <NavLink onClick={() => onNavigate('how-it-works')} active={currentPage === 'how-it-works'}>
              How It Works
            </NavLink>
            <NavLink onClick={() => onNavigate('about')} active={currentPage === 'about'}>
              About
            </NavLink>
            <button 
              onClick={() => onNavigate('feedback')}
              className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
            >
              Feedback
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

const NavLink = ({ children, onClick, active }) => (
  <button
    onClick={onClick}
    className={`font-medium transition-colors ${
      active 
        ? 'text-emerald-600' 
        : 'text-slate-600 hover:text-emerald-600'
    }`}
  >
    {children}
  </button>
);

// Landing Page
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
              Make informed travel decisions with personalized safety ratings based on comprehensive crime data analysis and your group's unique profile.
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

const FeatureCard = ({ icon, title, description, gradient }) => (
  <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow border border-slate-100">
    <div className={`w-16 h-16 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center text-white mb-6 shadow-lg`}>
      {icon}
    </div>
    <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
    <p className="text-slate-600 leading-relaxed">{description}</p>
  </div>
);

// Safety Rating Page
const SafetyRatingPage = ({ onNavigate, setSafetyResult }) => {
  const [formData, setFormData] = useState({
    state: '',
    district: '',
    totalPeople: 1,
    males: 0,
    females: 0,
    children: 0,
    travelTime: 'day'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const states = ['Maharashtra', 'Karnataka', 'Delhi', 'Tamil Nadu', 'Uttar Pradesh', 'West Bengal'];
  const districts = {
    'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik'],
    'Karnataka': ['Bangalore', 'Mysore', 'Mangalore', 'Hubli'],
    'Delhi': ['Central Delhi', 'South Delhi', 'North Delhi', 'East Delhi'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli'],
    'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Varanasi'],
    'West Bengal': ['Kolkata', 'Darjeeling', 'Siliguri', 'Asansol']
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock response - in production, this would be an actual API call
      const mockResult = generateMockResult(formData);
      setSafetyResult(mockResult);
      onNavigate('result');
    } catch (err) {
      setError('Failed to fetch safety rating. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const generateMockResult = (data) => {
    let score = 75;
    const reasons = [];
    
    // Adjust score based on inputs
    if (data.travelTime === 'night') {
      score -= 15;
      reasons.push('Night travel increases risk in this area');
    }
    
    if (data.children > 0) {
      score -= 10;
      reasons.push('Presence of children requires extra caution');
    }
    
    if (data.females > data.males) {
      score -= 5;
      reasons.push('Higher female-to-male ratio may require additional safety measures');
    }
    
    if (data.totalPeople > 5) {
      score += 5;
      reasons.push('Larger group size provides safety in numbers');
    }

    // Location-specific adjustments
    if (data.district.includes('Mumbai') || data.district.includes('Delhi')) {
      score -= 10;
      reasons.push('Urban metro areas have higher crime density');
    }

    let safetyLevel;
    let advice;
    
    if (score >= 80) {
      safetyLevel = 'VERY SAFE';
      advice = 'Proceed with normal precautions. Enjoy your visit!';
    } else if (score >= 65) {
      safetyLevel = 'SAFE';
      advice = 'Exercise standard safety precautions. Stay aware of your surroundings.';
    } else if (score >= 50) {
      safetyLevel = 'MODERATE';
      advice = 'Be cautious in crowded areas. Avoid displaying valuables openly.';
    } else if (score >= 35) {
      safetyLevel = 'RISKY';
      advice = 'Avoid late-night travel and isolated areas. Stay in well-lit, populated zones.';
    } else {
      safetyLevel = 'VERY RISKY';
      advice = 'Consider alternative destinations or postponing travel. If necessary, hire local security.';
    }

    return {
      final_score: Math.max(0, Math.min(100, score)),
      safety_level: safetyLevel,
      reasons,
      advice,
      location: `${data.district}, ${data.state}`
    };
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">Check Safety Rating</h1>
        <p className="text-lg text-slate-600">
          Enter your travel details to get a personalized safety assessment
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Location Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-emerald-600" />
              Location Details
            </h3>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  State
                </label>
                <select
                  required
                  value={formData.state}
                  onChange={(e) => setFormData({...formData, state: e.target.value, district: ''})}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                >
                  <option value="">Select State</option>
                  {states.map(state => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  District / City
                </label>
                <select
                  required
                  value={formData.district}
                  onChange={(e) => setFormData({...formData, district: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  disabled={!formData.state}
                >
                  <option value="">Select District</option>
                  {formData.state && districts[formData.state]?.map(district => (
                    <option key={district} value={district}>{district}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Group Details Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-600" />
              Group Composition
            </h3>
            
            <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Total People
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.totalPeople}
                  onChange={(e) => setFormData({...formData, totalPeople: parseInt(e.target.value) || 1})}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Males
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.males}
                  onChange={(e) => setFormData({...formData, males: parseInt(e.target.value) || 0})}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Females
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.females}
                  onChange={(e) => setFormData({...formData, females: parseInt(e.target.value) || 0})}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Children
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.children}
                  onChange={(e) => setFormData({...formData, children: parseInt(e.target.value) || 0})}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Travel Time Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-emerald-600" />
              Travel Time
            </h3>
            
            <div className="flex gap-4">
              <label className="flex-1 relative">
                <input
                  type="radio"
                  name="travelTime"
                  value="day"
                  checked={formData.travelTime === 'day'}
                  onChange={(e) => setFormData({...formData, travelTime: e.target.value})}
                  className="peer sr-only"
                />
                <div className="w-full px-6 py-4 border-2 border-slate-300 rounded-lg cursor-pointer peer-checked:border-emerald-600 peer-checked:bg-emerald-50 transition-all flex items-center justify-center gap-3">
                  <Sun className="w-5 h-5 text-amber-500" />
                  <span className="font-medium text-slate-700 peer-checked:text-emerald-700">
                    Day Travel
                  </span>
                </div>
              </label>

              <label className="flex-1 relative">
                <input
                  type="radio"
                  name="travelTime"
                  value="night"
                  checked={formData.travelTime === 'night'}
                  onChange={(e) => setFormData({...formData, travelTime: e.target.value})}
                  className="peer sr-only"
                />
                <div className="w-full px-6 py-4 border-2 border-slate-300 rounded-lg cursor-pointer peer-checked:border-emerald-600 peer-checked:bg-emerald-50 transition-all flex items-center justify-center gap-3">
                  <Moon className="w-5 h-5 text-indigo-500" />
                  <span className="font-medium text-slate-700 peer-checked:text-emerald-700">
                    Night Travel
                  </span>
                </div>
              </label>
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full px-8 py-4 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors font-semibold text-lg shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                Get Safety Rating
                <ChevronRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

// Result Page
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
    if (score >= 80) return { bg: 'bg-emerald-500', text: 'text-emerald-600', ring: 'stroke-emerald-500' };
    if (score >= 65) return { bg: 'bg-green-500', text: 'text-green-600', ring: 'stroke-green-500' };
    if (score >= 50) return { bg: 'bg-amber-500', text: 'text-amber-600', ring: 'stroke-amber-500' };
    if (score >= 35) return { bg: 'bg-orange-500', text: 'text-orange-600', ring: 'stroke-orange-500' };
    return { bg: 'bg-red-500', text: 'text-red-600', ring: 'stroke-red-500' };
  };

  const colors = getScoreColor(result.final_score);
  const circumference = 2 * Math.PI * 90;
  const strokeDashoffset = circumference - (result.final_score / 100) * circumference;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Safety Assessment Results</h1>
        <p className="text-slate-600">{result.location}</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        {/* Safety Score Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 text-center">
          <h2 className="text-xl font-semibold text-slate-900 mb-6">Safety Score</h2>
          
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

          <div className={`inline-flex items-center gap-2 px-6 py-3 ${colors.bg} bg-opacity-10 rounded-full`}>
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
                <p className="text-slate-500 italic">No specific risk factors identified</p>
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

// Crime Insights Page
const CrimeInsightsPage = ({ onNavigate }) => {
  const crimeData = {
    violent: [
      { name: 'Jan', value: 45 },
      { name: 'Feb', value: 52 },
      { name: 'Mar', value: 48 },
      { name: 'Apr', value: 61 },
      { name: 'May', value: 55 },
      { name: 'Jun', value: 67 }
    ],
    sexual: [
      { name: 'Jan', value: 23 },
      { name: 'Feb', value: 28 },
      { name: 'Mar', value: 25 },
      { name: 'Apr', value: 31 },
      { name: 'May', value: 29 },
      { name: 'Jun', value: 34 }
    ],
    property: [
      { name: 'Jan', value: 78 },
      { name: 'Feb', value: 82 },
      { name: 'Mar', value: 75 },
      { name: 'Apr', value: 88 },
      { name: 'May', value: 91 },
      { name: 'Jun', value: 85 }
    ],
    fraud: [
      { name: 'Jan', value: 34 },
      { name: 'Feb', value: 41 },
      { name: 'Mar', value: 38 },
      { name: 'Apr', value: 45 },
      { name: 'May', value: 42 },
      { name: 'Jun', value: 48 }
    ]
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">Crime Insights</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Historical crime patterns and trends based on comprehensive data analysis
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-8">
        <ChartCard 
          title="Violent Crime Index"
          data={crimeData.violent}
          color="#ef4444"
          icon={<AlertCircle className="w-6 h-6" />}
        />
        <ChartCard 
          title="Sexual Crime Index"
          data={crimeData.sexual}
          color="#f97316"
          icon={<Shield className="w-6 h-6" />}
        />
        <ChartCard 
          title="Property Crime Index"
          data={crimeData.property}
          color="#eab308"
          icon={<TrendingUp className="w-6 h-6" />}
        />
        <ChartCard 
          title="Fraud Crime Index"
          data={crimeData.fraud}
          color="#8b5cf6"
          icon={<BarChart3 className="w-6 h-6" />}
        />
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 flex items-start gap-4">
        <Info className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
        <div>
          <h3 className="font-semibold text-blue-900 mb-2">About These Insights</h3>
          <p className="text-blue-800 leading-relaxed">
            All crime insights are based on historical crime patterns from official sources. 
            Data is continuously updated and analyzed using machine learning algorithms to identify 
            safety trends and patterns. These insights inform our safety scoring system.
          </p>
        </div>
      </div>
    </div>
  );
};

const ChartCard = ({ title, data, color, icon }) => {
  const maxValue = Math.max(...data.map(d => d.value));
  
  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg" style={{ backgroundColor: `${color}20` }}>
          <div style={{ color }}>{icon}</div>
        </div>
        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      </div>
      
      <div className="space-y-3">
        {data.map((item, index) => (
          <div key={index}>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-600">{item.name}</span>
              <span className="font-medium text-slate-900">{item.value}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div 
                className="h-full rounded-full transition-all duration-500"
                style={{ 
                  width: `${(item.value / maxValue) * 100}%`,
                  backgroundColor: color
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// How It Works Page
const HowItWorksPage = ({ onNavigate }) => {
  const steps = [
    {
      number: '01',
      title: 'Data Collection',
      description: 'We gather comprehensive historical crime data from official government sources, police records, and verified databases across multiple regions.',
      icon: <BarChart3 className="w-8 h-8" />,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      number: '02',
      title: 'Machine Learning Analysis',
      description: 'Advanced algorithms analyze patterns, cluster locations by safety characteristics, and identify key risk factors that impact traveler safety.',
      icon: <TrendingUp className="w-8 h-8" />,
      color: 'from-violet-500 to-purple-500'
    },
    {
      number: '03',
      title: 'Personalization',
      description: 'Your group composition, travel time, and specific circumstances are factored in to create a tailored safety assessment unique to your situation.',
      icon: <Users className="w-8 h-8" />,
      color: 'from-emerald-500 to-teal-500'
    },
    {
      number: '04',
      title: 'Actionable Results',
      description: 'Receive a clear safety score, risk level classification, and practical recommendations to help you make informed travel decisions.',
      icon: <Shield className="w-8 h-8" />,
      color: 'from-amber-500 to-orange-500'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">How It Works</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Our platform combines data science, machine learning, and personalization 
          to provide accurate safety assessments
        </p>
      </div>

      <div className="space-y-12 mb-16">
        {steps.map((step, index) => (
          <div key={index} className="flex flex-col md:flex-row gap-8 items-start">
            <div className="flex-shrink-0">
              <div className={`w-20 h-20 bg-gradient-to-br ${step.color} rounded-2xl flex items-center justify-center text-white shadow-lg`}>
                {step.icon}
              </div>
            </div>
            
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-3">
                <span className="text-4xl font-bold text-slate-200">{step.number}</span>
                <h3 className="text-2xl font-bold text-slate-900">{step.title}</h3>
              </div>
              <p className="text-slate-600 text-lg leading-relaxed">
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-2xl p-8 text-center text-white">
        <h2 className="text-2xl font-bold mb-4">Ready to Get Started?</h2>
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

// Feedback Page
const FeedbackPage = ({ onNavigate }) => {
  const [rating, setRating] = useState(0);
  const [helpful, setHelpful] = useState('');
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Here you would send feedback to your backend
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setRating(0);
      setHelpful('');
      setFeedback('');
    }, 3000);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">We Value Your Feedback</h1>
        <p className="text-lg text-slate-600">
          Help us improve SafeTravel by sharing your experience
        </p>
      </div>

      {submitted ? (
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-12 text-center">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-3">Thank You!</h2>
          <p className="text-slate-600 text-lg">
            Your feedback has been submitted successfully. We appreciate your input!
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Star Rating */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-3">
                How would you rate your experience?
              </label>
              <div className="flex gap-2 justify-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star 
                      className={`w-10 h-10 ${
                        star <= rating 
                          ? 'fill-amber-400 text-amber-400' 
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Helpful Dropdown */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Was this information helpful?
              </label>
              <select
                required
                value={helpful}
                onChange={(e) => setHelpful(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
              >
                <option value="">Select an option</option>
                <option value="very-helpful">Very Helpful</option>
                <option value="helpful">Helpful</option>
                <option value="somewhat-helpful">Somewhat Helpful</option>
                <option value="not-helpful">Not Helpful</option>
              </select>
            </div>

            {/* Feedback Text */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Additional Comments (Optional)
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows="5"
                placeholder="Tell us more about your experience..."
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full px-8 py-4 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-semibold text-lg shadow-lg hover:shadow-xl"
            >
              Submit Feedback
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

// About Page
const AboutPage = ({ onNavigate }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">About SafeTravel</h1>
        <p className="text-lg text-slate-600">
          Empowering travelers with data-driven safety insights
        </p>
      </div>

      <div className="space-y-8 mb-12">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Our Mission</h2>
          <p className="text-slate-600 text-lg leading-relaxed mb-4">
            SafeTravel was created to help tourists make informed decisions about their travel destinations. 
            We believe that everyone deserves to explore the world safely, and access to accurate, 
            personalized safety information is the first step.
          </p>
          <p className="text-slate-600 text-lg leading-relaxed">
            By leveraging historical crime data, advanced analytics, and machine learning, we provide 
            tailored safety assessments that consider your unique circumstances—from group composition 
            to travel timing.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">How We Work</h2>
          <div className="space-y-4 text-slate-600 text-lg leading-relaxed">
            <p>
              Our platform analyzes comprehensive historical crime data from verified government sources 
              and official databases. We use clustering algorithms and pattern recognition to identify 
              safety characteristics across different regions.
            </p>
            <p>
              Each safety assessment is personalized based on factors like:
            </p>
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
            This platform provides guidance based on historical data and statistical analysis. 
            It does not guarantee safety or predict specific incidents. Safety conditions can change 
            rapidly, and unforeseen events may occur. Always exercise personal judgment, follow local 
            advisories, and take appropriate precautions when traveling. This tool should complement, 
            not replace, other safety resources and your own research.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Data Sources</h2>
          <p className="text-slate-600 text-lg leading-relaxed">
            We compile data from official government crime statistics, verified law enforcement records, 
            and reputable research institutions. Our data is regularly updated to ensure accuracy and 
            relevance. All sources are vetted for reliability and authenticity.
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

// Footer Component
const Footer = ({ onNavigate }) => {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">SafeTravel</span>
            </div>
            <p className="text-sm leading-relaxed">
              Data-driven safety insights for informed travel decisions.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Platform</h4>
            <div className="space-y-2">
              <button onClick={() => onNavigate('rating')} className="block text-sm hover:text-emerald-400 transition-colors">
                Check Safety
              </button>
              <button onClick={() => onNavigate('insights')} className="block text-sm hover:text-emerald-400 transition-colors">
                Crime Insights
              </button>
              <button onClick={() => onNavigate('how-it-works')} className="block text-sm hover:text-emerald-400 transition-colors">
                How It Works
              </button>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Company</h4>
            <div className="space-y-2">
              <button onClick={() => onNavigate('about')} className="block text-sm hover:text-emerald-400 transition-colors">
                About Us
              </button>
              <button onClick={() => onNavigate('feedback')} className="block text-sm hover:text-emerald-400 transition-colors">
                Feedback
              </button>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Legal</h4>
            <div className="space-y-2">
              <button className="block text-sm hover:text-emerald-400 transition-colors text-left">Privacy Policy</button>
              <button className="block text-sm hover:text-emerald-400 transition-colors text-left">Terms of Service</button>
              <button className="block text-sm hover:text-emerald-400 transition-colors text-left">Data Sources</button>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 text-center text-sm">
          <p>© 2024 SafeTravel. All rights reserved. Information provided for guidance only.</p>
        </div>
      </div>
    </footer>
  );
};

// Export the main app
export default TouristSafetyPlatform;
