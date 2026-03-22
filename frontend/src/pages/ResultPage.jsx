import React from "react";
import {
  ArrowLeft,
  MapPin,
  Star,
  ShieldAlert,
  ShieldCheck,
  Info,
} from "lucide-react";

const ResultPage = ({ result, onNavigate }) => {
  // Fallback in case a user navigates here directly without filling the form
  if (!result) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <ShieldAlert className="w-16 h-16 text-slate-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          No Data Found
        </h2>
        <p className="text-slate-600 mb-8">
          Please fill out the safety check form first.
        </p>
        <button
          onClick={() => onNavigate("rating")}
          className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-emerald-700 transition"
        >
          Go to Safety Check
        </button>
      </div>
    );
  }

  // Convert the 0-100 score into a 1-5 star rating
  // e.g., 85/20 = 4.25 -> rounds to 4 stars. 95/20 = 4.75 -> rounds to 5 stars.
  const starRating = Math.max(1, Math.round(result.final_score / 20));

  // Dynamic styling based on the AI's safety level
  const getLevelStyles = (level) => {
    switch (level?.toUpperCase()) {
      case "VERY_SAFE":
      case "SAFE":
        return {
          color: "text-emerald-600",
          bg: "bg-emerald-50",
          border: "border-emerald-200",
          icon: ShieldCheck,
        };
      case "MODERATE":
        return {
          color: "text-amber-500",
          bg: "bg-amber-50",
          border: "border-amber-200",
          icon: Info,
        };
      case "RISKY":
      case "DANGEROUS":
        return {
          color: "text-red-600",
          bg: "bg-red-50",
          border: "border-red-200",
          icon: ShieldAlert,
        };
      default:
        return {
          color: "text-slate-600",
          bg: "bg-slate-50",
          border: "border-slate-200",
          icon: Info,
        };
    }
  };

  const styles = getLevelStyles(result.safety_level);
  const StatusIcon = styles.icon;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Back Button */}
      <button
        onClick={() => onNavigate("rating")}
        className="flex items-center text-slate-500 hover:text-emerald-600 transition-colors font-medium mb-8"
      >
        <ArrowLeft className="w-5 h-5 mr-2" />
        Check Another Location
      </button>

      {/* Main Result Card */}
      <div
        className={`bg-white rounded-2xl shadow-xl border-t-8 ${styles.border} overflow-hidden`}
      >
        <div
          className={`p-8 ${styles.bg} border-b border-slate-100 text-center`}
        >
          <StatusIcon className={`w-16 h-16 mx-auto mb-4 ${styles.color}`} />

          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            {result.safety_level.replace("_", " ")}
          </h1>

          <div className="flex items-center justify-center text-slate-600 font-medium mt-4">
            <MapPin className="w-5 h-5 mr-1" />
            {result.location}
          </div>

          {/* THE STAR RATING DISPLAY */}
          <div className="mt-8">
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">
              Overall Safety Rating
            </p>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-10 h-10 ${
                    star <= starRating
                      ? "fill-amber-400 text-amber-400 drop-shadow-sm"
                      : "text-slate-300 fill-slate-100"
                  }`}
                />
              ))}
            </div>
            <p className="text-sm text-slate-500 mt-2">
              Score: {result.final_score} / 100
            </p>
          </div>
        </div>

        {/* AI Analysis Section */}
        <div className="p-8 space-y-8">
          {/* AI Advice */}
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-3 border-b pb-2">
              AI Travel Advisory
            </h3>
            <p className="text-slate-700 leading-relaxed">{result.advice}</p>
          </div>

          {/* Key Reasons */}
          {result.reasons && result.reasons.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-3 border-b pb-2">
                Key Risk Factors
              </h3>
              <ul className="space-y-3">
                {result.reasons.map((reason, index) => (
                  <li key={index} className="flex items-start text-slate-700">
                    <span className="h-6 w-6 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center flex-shrink-0 text-sm font-bold mr-3 mt-0.5">
                      {index + 1}
                    </span>
                    <span className="leading-relaxed">{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResultPage;
