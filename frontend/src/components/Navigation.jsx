import React, { useState, useEffect } from "react";
import { Shield } from "lucide-react";
import NavLink from "./NavLink";

const Navigation = ({
  currentPage,
  onNavigate,
  isLoggedIn,
  userName,
  userRole,
  onLogout,
}) => {
  const [pendingCount, setPendingCount] = useState(0);

  // Fetch the number of pending feedbacks to show in the badge
  useEffect(() => {
    if (!isLoggedIn) {
      setPendingCount(0);
      return;
    }

    const fetchPendingCount = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(
          "http://localhost:5000/api/pending-feedback",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.ok) {
          const data = await response.json();
          setPendingCount(data.length); // Count how many trips need feedback
        }
      } catch (err) {
        console.error("Failed to fetch pending feedback count");
      }
    };

    fetchPendingCount();
  }, [isLoggedIn, currentPage]); // Re-run when page changes

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div
            className="flex items-center gap-2 cursor-pointer group"
            onClick={() => onNavigate("landing")}
          >
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center shadow-lg">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              SafeTravel
            </span>
          </div>

          {/* Links and Auth */}
          <div className="hidden md:flex items-center gap-6">
            <NavLink
              onClick={() => onNavigate("rating")}
              active={currentPage === "rating"}
            >
              Check Safety
            </NavLink>

            {/* STRICT ROLE CHECK: Only standard users see Crime Insights */}
            {userRole === "user" && (
              <NavLink
                onClick={() => onNavigate("insights")}
                active={currentPage === "insights"}
              >
                Crime Insights
              </NavLink>
            )}

            <NavLink
              onClick={() => onNavigate("how-it-works")}
              active={currentPage === "how-it-works"}
            >
              How It Works
            </NavLink>
            <NavLink
              onClick={() => onNavigate("about")}
              active={currentPage === "about"}
            >
              About
            </NavLink>

            {/* Feedback Link with Notification Badge */}
            <NavLink
              onClick={() => onNavigate("feedback")}
              active={currentPage === "feedback"}
            >
              <div className="relative inline-block">
                Feedback
                {pendingCount > 0 && (
                  <span className="absolute -top-2 -right-4 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-sm border border-white">
                    {pendingCount}
                  </span>
                )}
              </div>
            </NavLink>

            {/* SPECIAL ADMIN LINK */}
            {userRole === "admin" && (
              <button
                onClick={() => onNavigate("admin-dashboard")}
                className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-colors border ${
                  currentPage === "admin-dashboard"
                    ? "bg-slate-800 text-emerald-400 border-slate-700"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200"
                }`}
              >
                Admin Panel
              </button>
            )}

            {/* SPECIAL EMPLOYEE LINK */}
            {userRole === "employee" && (
              <button
                onClick={() => onNavigate("employee-dashboard")}
                className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-colors border ${
                  currentPage === "employee-dashboard"
                    ? "bg-slate-800 text-blue-400 border-slate-700"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200"
                }`}
              >
                Agent Portal
              </button>
            )}

            {/* Authentication Section */}
            <div className="pl-6 border-l border-slate-200 flex items-center gap-4">
              {isLoggedIn ? (
                <>
                  <span className="text-sm font-semibold text-slate-700">
                    Hi, {userName?.split(" ")[0]}
                  </span>
                  <button
                    onClick={onLogout}
                    className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium text-sm"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <button
                  onClick={() => onNavigate("auth")}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium text-sm"
                >
                  Log In / Sign Up
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
