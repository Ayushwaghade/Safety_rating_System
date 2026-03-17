import React, { useState, useEffect } from "react";
import {
  AlertCircle,
  Users,
  Clock,
  MapPin,
  ChevronRight,
  Loader2,
  Lock,
} from "lucide-react";

// 1. Added userToken as a prop
const SafetyRatingPage = ({ onNavigate, setSafetyResult, userToken }) => {
  const [formData, setFormData] = useState({
    state: "",
    district: "",
    address: "",
    males: 0,
    females: 0,
    children: 0,
    totalPeople: 0,
    travelDate: "",
    travelTime: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [locationData, setLocationData] = useState({});
  const [availableStates, setAvailableStates] = useState([]);
  const [isLoadingLocations, setIsLoadingLocations] = useState(true);

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      totalPeople: prev.males + prev.females + prev.children,
    }));
  }, [formData.males, formData.females, formData.children]);

  useEffect(() => {
    // Only fetch locations if the user is logged in
    if (!userToken) return;

    const fetchLocations = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/locations");
        if (!response.ok) throw new Error("Failed to load locations");

        const data = await response.json();
        setLocationData(data);
        setAvailableStates(Object.keys(data).sort());
      } catch (err) {
        console.error("Error fetching locations:", err);
        setError(
          "Could not load states and districts. Please ensure the backend is running."
        );
      } finally {
        setIsLoadingLocations(false);
      }
    };

    fetchLocations();
  }, [userToken]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    let isNight = false;
    if (formData.travelTime) {
      const hour = parseInt(formData.travelTime.split(":")[0], 10);
      if (hour >= 20 || hour <= 5) {
        isNight = true;
      }
    }

    const payload = {
      state: formData.state,
      district: formData.district,
      address: formData.address,
      time: formData.travelTime,
      date: formData.travelDate, // 2. Added date for the MongoDB feedback system!
      group_info: {
        males: formData.males,
        females: formData.females,
        children: formData.children,
        night: isNight,
      },
    };

    try {
      const response = await fetch("http://localhost:5000/api/predict-safety", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userToken}`, // 3. Send the JWT token securely
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errData = await response.json();
        // If token expired, force logout
        if (response.status === 401) {
          throw new Error("Session expired. Please log in again.");
        }
        throw new Error(
          errData.error || "Failed to fetch safety rating from the server."
        );
      }

      const result = await response.json();

      const formattedResult = {
        final_score: result.final_score,
        safety_level: result.safety_level,
        advice: result.advice,
        reasons: result.reasons || [],
        location: `${formData.address}, ${formData.district}, ${formData.state}`,
      };

      setSafetyResult(formattedResult);
      onNavigate("result");
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to connect to the backend server.");
    } finally {
      setLoading(false);
    }
  };

  // 4. Check if user is logged in. If not, show a beautiful lock screen!
  if (!userToken) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            Authentication Required
          </h2>
          <p className="text-slate-600 mb-8">
            Please log in or create an account to check safety ratings and track
            your travel history.
          </p>
          <button
            onClick={() => onNavigate("auth")}
            className="w-full bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-emerald-700 transition"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">
          Check Safety Rating
        </h1>
        <p className="text-lg text-slate-600">
          Enter your travel details to get a personalized safety assessment
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Location Details */}
          <div>
            <h3 className="font-semibold flex items-center gap-2 mb-4">
              <MapPin className="text-emerald-600" /> Location Details
            </h3>

            <input
              required
              placeholder="Full Address / Area / Landmark"
              value={formData.address}
              onChange={(e) =>
                setFormData({ ...formData, address: e.target.value })
              }
              className="w-full mb-4 px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
            />

            <div className="grid md:grid-cols-2 gap-4">
              {/* Dynamic State Dropdown */}
              <div className="relative">
                <select
                  required
                  disabled={isLoadingLocations}
                  value={formData.state}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      state: e.target.value,
                      district: "", // Reset district when state changes
                    })
                  }
                  className="w-full px-4 py-3 border rounded-lg appearance-none bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all disabled:bg-slate-100 disabled:text-slate-400"
                >
                  <option value="">
                    {isLoadingLocations ? "Loading States..." : "Select State"}
                  </option>
                  {availableStates.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {isLoadingLocations && (
                  <Loader2 className="absolute right-3 top-3.5 w-5 h-5 animate-spin text-slate-400" />
                )}
              </div>

              {/* Dynamic District Dropdown */}
              <select
                required
                disabled={!formData.state || isLoadingLocations}
                value={formData.district}
                onChange={(e) =>
                  setFormData({ ...formData, district: e.target.value })
                }
                className="w-full px-4 py-3 border rounded-lg bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
              >
                <option value="">
                  {formData.state ? "Select District" : "Select State First"}
                </option>
                {formData.state &&
                  locationData[formData.state] &&
                  locationData[formData.state].map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {/* Group Composition */}
          <div>
            <h3 className="font-semibold flex items-center gap-2 mb-4 mt-8">
              <Users className="text-emerald-600" /> Group Composition
            </h3>

            <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
              {/* Males */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Males
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.males}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      males: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              {/* Females */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Females
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.females}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      females: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              {/* Children */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Children
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.children}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      children: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              {/* Total */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Total
                </label>
                <input
                  disabled
                  value={`Total: ${formData.totalPeople}`}
                  className="w-full px-4 py-3 border rounded-lg bg-slate-100 text-slate-600 font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Date & Time */}
          <div>
            <h3 className="font-semibold flex items-center gap-2 mb-4 mt-8">
              <Clock className="text-emerald-600" /> Travel Date & Time
            </h3>

            <div className="grid md:grid-cols-2 gap-4">
              <input
                type="date"
                required
                value={formData.travelDate}
                onChange={(e) =>
                  setFormData({ ...formData, travelDate: e.target.value })
                }
                className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />

              <input
                type="time"
                required
                value={formData.travelTime}
                onChange={(e) =>
                  setFormData({ ...formData, travelTime: e.target.value })
                }
                className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          {/* Error Message Display */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3 items-start mt-6">
              <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-800 font-medium">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={
              loading || formData.totalPeople === 0 || isLoadingLocations
            }
            className="w-full mt-8 bg-emerald-600 text-white py-4 rounded-xl font-semibold hover:bg-emerald-700 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                Analyzing Data...
              </>
            ) : (
              <>
                Get Safety Rating
                <ChevronRight className="ml-2 w-5 h-5" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SafetyRatingPage;
