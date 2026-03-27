import React, { useState, useEffect } from "react";
import {
  Mail,
  Lock,
  User,
  ChevronRight,
  AlertCircle,
  Loader2,
  MapPin,
} from "lucide-react";

const AuthPage = ({ onNavigate, onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Dynamic Location State
  const [locationData, setLocationData] = useState({});
  const [availableStates, setAvailableStates] = useState([]);
  const [isLoadingLocations, setIsLoadingLocations] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    state: "", // <-- NEW
    district: "", // <-- NEW
  });

  // Fetch locations for the dropdowns (Only needed if they are signing up)
  useEffect(() => {
    if (isLogin) return;

    const fetchLocations = async () => {
      setIsLoadingLocations(true);
      try {
        const response = await fetch("http://localhost:5000/api/locations");
        if (response.ok) {
          const data = await response.json();
          setLocationData(data);
          setAvailableStates(Object.keys(data).sort());
        }
      } catch (err) {
        console.error("Error fetching locations:", err);
      } finally {
        setIsLoadingLocations(false);
      }
    };
    fetchLocations();
  }, [isLogin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    const endpoint = isLogin ? "/api/login" : "/api/register";
    const payload = isLogin
      ? { email: formData.email, password: formData.password }
      : formData; // Sends the whole form, including state & district

    try {
      const response = await fetch(`http://localhost:5000${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      if (isLogin) {
        // Save to localStorage
        localStorage.setItem("token", data.token);
        localStorage.setItem("userName", data.name);
        localStorage.setItem("userRole", data.role);
        localStorage.setItem("userState", data.state); // <-- NEW
        localStorage.setItem("userDistrict", data.district); // <-- NEW

        // Pass up to App.js
        onLogin(data.name, data.token, data.role, data.state, data.district);

        // Route correctly
        if (data.role === "admin") {
          onNavigate("admin-dashboard");
        } else if (data.role === "employee") {
          onNavigate("employee-dashboard");
        } else {
          onNavigate("rating");
        }
      } else {
        setSuccessMsg("Account created successfully! Please log in.");
        setIsLogin(true);
        setFormData({ ...formData, password: "" });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h1>
          <p className="text-slate-600">
            {isLogin
              ? "Log in to check and save safety ratings"
              : "Join the community safety platform"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* SIGNUP ONLY FIELDS */}
          {!isLogin && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    placeholder="John Doe"
                  />
                </div>
              </div>

              {/* Home State */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Home State
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                  <select
                    required
                    disabled={isLoadingLocations}
                    value={formData.state}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        state: e.target.value,
                        district: "",
                      })
                    }
                    className="w-full pl-10 pr-4 py-3 border rounded-lg appearance-none bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value="">
                      {isLoadingLocations ? "Loading..." : "Select State"}
                    </option>
                    {availableStates.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Home District */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Home District
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                  <select
                    required
                    disabled={!formData.state || isLoadingLocations}
                    value={formData.district}
                    onChange={(e) =>
                      setFormData({ ...formData, district: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-3 border rounded-lg appearance-none bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value="">
                      {formData.state
                        ? "Select District"
                        : "Select State First"}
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
            </>
          )}

          {/* ALWAYS VISIBLE FIELDS */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
              <input
                required
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
              <input
                required
                type="password"
                minLength="6"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="••••••••"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-700 rounded-lg flex items-center gap-2 text-sm">
              <AlertCircle className="w-4 h-4" /> {error}
            </div>
          )}
          {successMsg && (
            <div className="p-3 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-medium">
              {successMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 text-white py-3 rounded-xl font-semibold hover:bg-emerald-700 transition flex items-center justify-center disabled:bg-emerald-400"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : isLogin ? (
              "Log In"
            ) : (
              "Sign Up"
            )}
            {!loading && <ChevronRight className="w-5 h-5 ml-1" />}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-600">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError(null);
              setSuccessMsg(null);
            }}
            className="text-emerald-600 font-semibold hover:underline"
          >
            {isLogin ? "Sign up here" : "Log in instead"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
