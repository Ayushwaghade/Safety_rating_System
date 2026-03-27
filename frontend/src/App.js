import React, { useState, useEffect } from "react";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";

import LandingPage from "./pages/LandingPage";
import SafetyRatingPage from "./pages/SafetyRatingPage";
import ResultPage from "./pages/ResultPage";
import CrimeInsightsPage from "./pages/CrimeInsightsPage";
import HowItWorksPage from "./pages/HowItWorksPage";
import FeedbackPage from "./pages/FeedbackPage";
import AboutPage from "./pages/AboutPage";
import AuthPage from "./pages/AuthPage";
import AdminDashboard from "./pages/AdminDashboard";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import Chatbot from "./components/ChatBot";

const App = () => {
  const [currentPage, setCurrentPage] = useState("landing");
  const [safetyResult, setSafetyResult] = useState(null);

  // Authentication, Role, and Location State
  const [userToken, setUserToken] = useState(
    localStorage.getItem("token") || null
  );
  const [userName, setUserName] = useState(
    localStorage.getItem("userName") || null
  );
  const [userRole, setUserRole] = useState(
    localStorage.getItem("userRole") || "user"
  );
  const [userState, setUserState] = useState(
    localStorage.getItem("userState") || ""
  );
  const [userDistrict, setUserDistrict] = useState(
    localStorage.getItem("userDistrict") || ""
  );

  // ==========================================
  // THE FIX: Scroll to top on page change
  // ==========================================
  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth", // Gives it a nice, fluid glide to the top
    });
  }, [currentPage]);
  // ==========================================

  // Handlers for Login and Logout
  const handleLogin = (name, token, role, state, district) => {
    setUserName(name);
    setUserToken(token);
    setUserRole(role);
    setUserState(state);
    setUserDistrict(district);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userState");
    localStorage.removeItem("userDistrict");
    setUserToken(null);
    setUserName(null);
    setUserRole("user");
    setUserState("");
    setUserDistrict("");
    setCurrentPage("landing");
  };

  const renderPage = () => {
    switch (currentPage) {
      case "rating":
        return (
          <SafetyRatingPage
            onNavigate={setCurrentPage}
            setSafetyResult={setSafetyResult}
            userToken={userToken}
          />
        );
      case "result":
        return <ResultPage result={safetyResult} onNavigate={setCurrentPage} />;

      case "insights":
        if (userRole === "user" && userToken) {
          return (
            <CrimeInsightsPage
              onNavigate={setCurrentPage}
              userToken={userToken}
            />
          );
        } else {
          return <AuthPage onNavigate={setCurrentPage} onLogin={handleLogin} />;
        }

      case "how-it-works":
        return <HowItWorksPage onNavigate={setCurrentPage} />;
      case "feedback":
        return (
          <FeedbackPage onNavigate={setCurrentPage} userToken={userToken} />
        );
      case "about":
        return <AboutPage onNavigate={setCurrentPage} />;
      case "auth":
        return <AuthPage onNavigate={setCurrentPage} onLogin={handleLogin} />;

      case "admin-dashboard":
        return (
          <AdminDashboard
            onNavigate={setCurrentPage}
            userToken={userToken}
            userRole={userRole}
          />
        );

      case "employee-dashboard":
        return (
          <EmployeeDashboard
            onNavigate={setCurrentPage}
            userToken={userToken}
            userRole={userRole}
          />
        );

      default:
        return <LandingPage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 relative">
      <Navigation
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        isLoggedIn={!!userToken}
        userName={userName}
        userRole={userRole}
        onLogout={handleLogout}
      />
      {renderPage()}
      <Footer onNavigate={setCurrentPage} />
      <Chatbot />
    </div>
  );
};

export default App;
