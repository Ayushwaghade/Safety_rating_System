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
import AuthPage from "./pages/AuthPage"; // <-- 1. Import Auth Page
import Chatbot from "./components/ChatBot";

const App = () => {
  const [currentPage, setCurrentPage] = useState("landing");
  const [safetyResult, setSafetyResult] = useState(null);

  // 2. Add Authentication State
  const [userToken, setUserToken] = useState(
    localStorage.getItem("token") || null
  );
  const [userName, setUserName] = useState(
    localStorage.getItem("userName") || null
  );

  // 3. Handlers for Login and Logout
  const handleLogin = (name, token) => {
    setUserName(name);
    setUserToken(token);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    setUserToken(null);
    setUserName(null);
    setCurrentPage("landing"); // Send back to home page after logging out
  };

  const renderPage = () => {
    switch (currentPage) {
      case "rating":
        // Pass the token so the page can make authenticated API calls!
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
        return <CrimeInsightsPage onNavigate={setCurrentPage} />;
      case "how-it-works":
        return <HowItWorksPage onNavigate={setCurrentPage} />;
      case "feedback":
        return (
          <FeedbackPage onNavigate={setCurrentPage} userToken={userToken} />
        );
      case "about":
        return <AboutPage onNavigate={setCurrentPage} />;
      case "auth":
        // Render the Auth Page
        return <AuthPage onNavigate={setCurrentPage} onLogin={handleLogin} />;
      default:
        return <LandingPage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        isLoggedIn={!!userToken} // Pass auth status to Nav
        userName={userName} // Pass user name to Nav
        onLogout={handleLogout} // Pass logout function to Nav
      />
      {renderPage()}
      <Footer onNavigate={setCurrentPage} />
      <Chatbot />
    </div>
  );
};

export default App;
