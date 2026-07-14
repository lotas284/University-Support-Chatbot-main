import { useState } from "react";
import { AuthProvider, useAuth } from "./AuthContext";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ChatPage from "./pages/ChatPage";
import SettingsPage from "./pages/SettingsPage";
import "./App.css";

function AppContent() {
  const { user, loading } = useAuth();
  const [page, setPage] = useState("login");

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="auth-loading-spinner" />
      </div>
    );
  }

  if (user) {
    if (page === "settings") {
      return <SettingsPage onBack={() => setPage("chat")} />;
    }
    return <ChatPage onNavigateSettings={() => setPage("settings")} />;
  }

  if (page === "register") {
    return <RegisterPage onNavigateLogin={() => setPage("login")} />;
  }

  return <LoginPage onNavigateRegister={() => setPage("register")} />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
