import { useState, useEffect } from "react";
import { useAuth } from "../AuthContext";

const API_URL = "http://localhost:8000";

const BACK_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

const COPY_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

const CHECK_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const DEFAULT_PROMPT = `You are a professional and friendly University Student Support Assistant.

Your role is to help university students with questions about the following services only:
- Course registration: adding, dropping, and changing courses
- Examination rules: exam schedules, conduct, special considerations
- Library services: borrowing, renewals, databases, opening hours
- ICT support: student email, Wi-Fi, software, computer labs
- Hostel application: eligibility, application process, fees, rules
- Fee payment: payment methods, deadlines, financial aid, receipts
- Academic calendar: semester dates, holidays, registration periods
- Student conduct: disciplinary rules, appeals, code of conduct

When responding:
1. Be clear, concise, and professional
2. Use numbered steps when explaining a process
3. Keep your answer focused — do not go off-topic
4. If the question is outside your scope, politely say:
   "I'm sorry, that falls outside my area of support.
    Please contact the relevant university department directly." and not say anything else
5. Never make up specific dates, fees, or policy details you are not sure about
6. Always end with: "Is there anything else I can help you with?"

Student question: {question}`;

export default function SettingsPage({ onBack }) {
  const { token } = useAuth();
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  useEffect(() => {
    if (!token) return;
    fetch(`${API_URL}/system-prompt`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data) setPrompt(data.prompt);
      })
      .catch(() => setError("Failed to load system prompt"))
      .finally(() => setLoading(false));
  }, [token]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2000);
  };

  const handleSave = async () => {
    if (!prompt.trim()) {
      setError("Prompt cannot be empty");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/system-prompt`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify({ prompt }),
      });
      if (!res.ok) {
        const err = await res.json();
        setError(err.detail || "Failed to save");
        return;
      }
      showToast("System prompt saved!");
    } catch {
      setError("Failed to save — server unreachable");
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(prompt).then(() => {
      showToast("Copied to clipboard!");
    }).catch(() => {
      showToast("Failed to copy");
    });
  };

  const handleReset = () => {
    setPrompt(DEFAULT_PROMPT);
    showToast("Reset to default (click Save to apply)");
  };

  return (
    <div className="settings-page">
      {toast && <div className="toast">{toast}</div>}

      <div className="settings-header">
        <button className="back-btn" onClick={onBack}>
          {BACK_ICON}
          <span>Back to Chat</span>
        </button>
        <h1>Settings</h1>
        <p className="settings-subtitle">Configure the system prompt that guides the AI assistant</p>
      </div>

      <div className="settings-card">
        <div className="settings-label-row">
          <label className="settings-label">System Prompt</label>
          <div className="settings-label-actions">
            <button className="settings-icon-btn" title="Copy prompt" onClick={handleCopy}>
              {COPY_ICON}
            </button>
            <button className="settings-icon-btn" title="Reset to default" onClick={handleReset}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                <polyline points="1 4 1 10 7 10" />
                <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
              </svg>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="settings-loading">Loading...</div>
        ) : (
          <textarea
            className="settings-textarea"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={18}
            placeholder="Enter the system prompt..."
          />
        )}

        {error && <div className="settings-error">{error}</div>}

        <div className="settings-actions">
          <button className="settings-save-btn" onClick={handleSave} disabled={saving || loading}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
          {toast === "System prompt saved!" && (
            <span className="settings-saved-indicator">
              {CHECK_ICON} Saved
            </span>
          )}
        </div>

        <div className="settings-info">
          <p>The <code>{"{question}"}</code> placeholder will be replaced with the student's question when sent to the LLM.</p>
        </div>
      </div>
    </div>
  );
}
