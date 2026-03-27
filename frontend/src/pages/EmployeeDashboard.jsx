import React, { useState, useEffect } from "react";
import {
  Building,
  MapPin,
  Calendar,
  FileText,
  Upload,
  ShieldAlert,
  Loader2,
  CheckCircle,
  Clock,
} from "lucide-react";

const EmployeeDashboard = ({ userToken, userRole, onNavigate }) => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [error, setError] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    station_name: "",
    district: "",
    state: "",
    visit_date: "",
    violent_crimes: 0,
    property_crimes: 0,
    sexual_crimes: 0,
    fraud_crimes: 0,
    notes: "",
  });

  // Security Kick-out: Only Employees (and Admins) can access this
  useEffect(() => {
    if (!userToken || (userRole !== "employee" && userRole !== "admin")) {
      onNavigate("auth");
    }
  }, [userToken, userRole, onNavigate]);

  // Fetch past reports submitted by this specific agent
  const fetchReports = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/employee/reports",
        {
          headers: { Authorization: `Bearer ${userToken}` },
        }
      );
      if (response.ok) {
        const data = await response.json();
        setReports(data);
      } else {
        throw new Error("Failed to load history.");
      }
    } catch (err) {
      console.error(err);
      setError("Could not load your previous reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userToken) fetchReports();
  }, [userToken]);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg("");
    setError(null);

    try {
      const response = await fetch(
        "http://localhost:5000/api/employee/reports",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userToken}`,
          },
          body: JSON.stringify(formData),
        }
      );

      if (!response.ok)
        throw new Error("Failed to submit report. Please try again.");

      setSuccessMsg("Station data uploaded successfully!");

      // Reset form to blank
      setFormData({
        station_name: "",
        district: "",
        state: "",
        visit_date: "",
        violent_crimes: 0,
        property_crimes: 0,
        sexual_crimes: 0,
        fraud_crimes: 0,
        notes: "",
      });

      // Refresh the history list on the right
      fetchReports();

      // Hide success message after 4 seconds
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
          <Building className="w-8 h-8 text-blue-600" />
          Field Agent Portal
        </h1>
        <p className="text-slate-600 mt-1">
          Log station visits and upload local ground-truth crime statistics.
        </p>
      </div>

      {error && (
        <div className="mb-8 p-4 bg-red-50 text-red-700 rounded-xl flex items-center gap-3 border border-red-200">
          <ShieldAlert className="w-5 h-5" /> {error}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        {/* LEFT COLUMN: Data Entry Form */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                New Station Report
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Location Info */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Police Station Name
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.station_name}
                    onChange={(e) =>
                      setFormData({ ...formData, station_name: e.target.value })
                    }
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="e.g. Shivaji Nagar Police Station"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    District
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.district}
                    onChange={(e) =>
                      setFormData({ ...formData, district: e.target.value })
                    }
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="e.g. Pune"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    State
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.state}
                    onChange={(e) =>
                      setFormData({ ...formData, state: e.target.value })
                    }
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="e.g. Maharashtra"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Date of Visit
                  </label>
                  <input
                    required
                    type="date"
                    value={formData.visit_date}
                    onChange={(e) =>
                      setFormData({ ...formData, visit_date: e.target.value })
                    }
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              {/* Crime Statistics Input */}
              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">
                  Monthly Crime Statistics Gathered
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-red-600 mb-1">
                      Violent Crimes
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.violent_crimes}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          violent_crimes: parseInt(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 border border-red-200 bg-red-50 rounded-lg focus:ring-2 focus:ring-red-500 outline-none font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-amber-600 mb-1">
                      Property Crimes
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.property_crimes}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          property_crimes: parseInt(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 border border-amber-200 bg-amber-50 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-purple-600 mb-1">
                      Sexual Crimes
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.sexual_crimes}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          sexual_crimes: parseInt(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 border border-purple-200 bg-purple-50 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-emerald-600 mb-1">
                      Fraud/Cyber
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.fraud_crimes}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          fraud_crimes: parseInt(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 border border-emerald-200 bg-emerald-50 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Qualitative Notes */}
              <div className="pt-4 border-t border-slate-100">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Field Observations / Notes
                </label>
                <textarea
                  rows="3"
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                  placeholder="Any specific warnings, trends, or areas of concern mentioned by the station officer..."
                ></textarea>
              </div>

              {/* Success Feedback */}
              {successMsg && (
                <div className="p-3 bg-emerald-50 text-emerald-700 rounded-lg flex items-center gap-2 font-medium border border-emerald-200">
                  <CheckCircle className="w-5 h-5" /> {successMsg}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition flex items-center justify-center disabled:bg-blue-400"
              >
                {submitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Upload className="w-5 h-5 mr-2" /> Upload Station Data
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN: Submission History Log */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 h-[600px] overflow-hidden flex flex-col sticky top-24">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex-shrink-0">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Clock className="w-5 h-5 text-slate-500" />
                Your Recent Uploads
              </h2>
            </div>

            <div className="p-4 flex-1 overflow-y-auto bg-slate-50/50">
              {loading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                </div>
              ) : reports.length === 0 ? (
                <div className="text-center text-slate-500 py-8 text-sm">
                  You haven't uploaded any station reports yet. Your submitted
                  reports will appear here.
                </div>
              ) : (
                <div className="space-y-4">
                  {reports.map((report) => (
                    <div
                      key={report._id}
                      className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-blue-300 transition-colors"
                    >
                      <h4
                        className="font-bold text-slate-800 text-sm mb-1 line-clamp-1"
                        title={report.station_name}
                      >
                        {report.station_name}
                      </h4>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mb-3">
                        <MapPin className="w-3 h-3" /> {report.district},{" "}
                        {report.state}
                      </p>

                      <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                        <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {report.visit_date}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                          {report.status.replace("_", " ")}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
