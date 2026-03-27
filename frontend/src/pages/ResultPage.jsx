import React from "react";
import {
  ArrowLeft,
  MapPin,
  Star,
  ShieldAlert,
  ShieldCheck,
  Info,
  ExternalLink,
  Siren,
  PlusCircle, // <-- Imported for the Hospital button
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

  // Updated Magic Function: Now accepts what to search for (Police or Hospital)
  const openGoogleMaps = (facilityType) => {
    const searchQuery = encodeURIComponent(
      `${facilityType} near ${result.location}`
    );
    // Fixed standard Google Maps Search URL
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${searchQuery}`;

    // Open in a new tab (or the native Maps app on mobile)
    window.open(mapsUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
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
        className={`bg-white rounded-2xl shadow-xl border-t-8 ${styles.border} overflow-hidden mb-8`}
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

      {/* UPDATED: Emergency Action Card */}
      <div className="bg-white rounded-2xl shadow-xl border border-blue-100 p-8 flex flex-col lg:flex-row items-center justify-between gap-6 overflow-hidden relative">
        {/* Background decorative element */}
        <div className="absolute -right-8 -top-8 w-32 h-32 bg-blue-50 rounded-full blur-2xl opacity-60"></div>

        <div className="relative z-10 flex-1 text-center lg:text-left">
          <h3 className="text-xl font-bold text-slate-900 flex items-center justify-center lg:justify-start gap-2 mb-2">
            <Siren className="w-6 h-6 text-blue-600" />
            Local Emergency Assistance
          </h3>
          <p className="text-slate-600">
            Instantly locate the nearest police stations and hospitals to{" "}
            <span className="font-semibold text-slate-800">
              {result.location.split(",")[0]}
            </span>{" "}
            using Google Maps.
          </p>
        </div>

        {/* Buttons Container */}
        <div className="relative z-10 flex flex-col sm:flex-row gap-4 w-full lg:w-auto mt-4 lg:mt-0 flex-shrink-0">
          <button
            onClick={() => openGoogleMaps("Police Station")}
            className="flex-1 sm:flex-none px-6 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-5 h-5" />
            Police
            <ExternalLink className="w-4 h-4 ml-1 opacity-80" />
          </button>

          <button
            onClick={() => openGoogleMaps("Hospital")}
            className="flex-1 sm:flex-none px-6 py-4 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
          >
            <PlusCircle className="w-5 h-5" />
            Hospital
            <ExternalLink className="w-4 h-4 ml-1 opacity-80" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultPage;
