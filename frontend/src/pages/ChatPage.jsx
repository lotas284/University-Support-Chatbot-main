import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { useAuth } from "../AuthContext";

const API_URL = "http://localhost:8000";

const ROBOT_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="5" width="16" height="13" rx="3" />
    <circle cx="9" cy="11" r="2" fill="currentColor" stroke="none" />
    <circle cx="15" cy="11" r="2" fill="currentColor" stroke="none" />
    <rect x="8" y="14.5" width="8" height="1.5" rx="0.75" fill="currentColor" stroke="none" />
    <path d="M12 5V2" />
    <circle cx="12" cy="2" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const HISTORY_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const SEND_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

const NEW_CHAT_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const MENU_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);

const LOGOUT_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

const COPY_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

const EDIT_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const CHECK_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const X_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const SETTINGS_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const TOPICS = [
  "Course Registration", "Exam Rules", "Library Services",
  "ICT Support", "Hostel Application", "Fee Payment",
  "Academic Calendar", "Student Conduct",
];

export default function ChatPage({ onNavigateSettings }) {
  const { user, token, logout } = useAuth();
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [editText, setEditText] = useState("");
  const [toast, setToast] = useState("");
  const chatEndRef = useRef(null);
  const editInputRef = useRef(null);

  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  useEffect(() => {
    if (token) {
      fetch(`${API_URL}/chats`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.ok ? r.json() : [])
        .then(data => setChatHistory(data))
        .catch(() => {});
    }
  }, [token]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (editingIndex !== null && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.setSelectionRange(editInputRef.current.value.length, editInputRef.current.value.length);
    }
  }, [editingIndex]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2000);
  };

  const syncChatToServer = (chatId, title, msgs, ts) => {
    if (!token) return;
    fetch(`${API_URL}/chats`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders },
      body: JSON.stringify({ chat_id: String(chatId), title, messages: msgs, timestamp: ts }),
    }).catch(() => {});
  };

  const handleNewChat = () => {
    saveCurrentToHistory();
    setMessages([]);
    setCurrentChatId(null);
    setError("");
    setSidebarOpen(false);
  };

  const saveCurrentToHistory = () => {
    if (messages.length === 0) return;
    const title = messages.find(m => m.role === "user")?.content.slice(0, 45) || "Chat";
    const ts = Date.now();
    setChatHistory(prev => {
      const exists = prev.find(c => c.id === currentChatId);
      let updated;
      if (exists) {
        updated = prev.map(c => c.id === currentChatId ? { ...c, messages: [...messages], timestamp: ts } : c);
      } else {
        const newEntry = { id: currentChatId || ts, title: title + (title.length >= 45 ? "..." : ""), messages: [...messages], timestamp: ts };
        updated = [newEntry, ...prev];
      }
      return updated;
    });
    syncChatToServer(currentChatId || ts, title + (title.length >= 45 ? "..." : ""), messages, ts);
  };

  const handleSelectChat = (chatId) => {
    if (chatId === currentChatId) return;
    saveCurrentToHistory();
    setSidebarOpen(false);

    const local = chatHistory.find(c => c.id === chatId);
    if (local && local.messages) {
      setMessages(local.messages);
      setCurrentChatId(chatId);
      setError("");
      return;
    }

    if (token) {
      fetch(`${API_URL}/chats/${chatId}`, { headers: authHeaders })
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (data) {
            setMessages(data.messages);
            setCurrentChatId(chatId);
            setError("");
          }
        })
        .catch(() => {});
    }
  };

  const handleDeleteChat = (chatId, e) => {
    e.stopPropagation();
    setChatHistory(prev => prev.filter(c => c.id !== chatId));
    if (chatId === currentChatId) {
      setMessages([]);
      setCurrentChatId(null);
    }
    if (token) {
      fetch(`${API_URL}/chats/${chatId}`, {
        method: "DELETE",
        headers: authHeaders,
      }).catch(() => {});
    }
  };

  const handleSubmit = async () => {
    if (!question.trim()) return;

    setError("");
    const userMessage = { role: "user", content: question.trim(), timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setQuestion("");
    setLoading(true);

    const assistantMessage = { role: "assistant", content: "", timestamp: new Date() };
    setMessages(prev => [...prev, assistantMessage]);

    let chatId = currentChatId;
    if (!chatId) {
      chatId = Date.now();
      setCurrentChatId(chatId);
    }

    try {
      const response = await fetch(`${API_URL}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userMessage.content, chat_id: chatId ? String(chatId) : null, token: token || null }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({ detail: "Request failed" }));
        setError(`Server error: ${errData.detail}`);
        setMessages(prev => prev.slice(0, -1));
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6).trim();
          if (!payload) continue;
          try {
            const parsed = JSON.parse(payload);
            if (parsed.token) {
              setMessages(prev => {
                const updated = [...prev];
                const last = updated[updated.length - 1];
                if (last && last.role === "assistant") {
                  updated[updated.length - 1] = { ...last, content: last.content + parsed.token };
                }
                return updated;
              });
            } else if (parsed.error) {
              setError(parsed.error);
              setMessages(prev => prev.slice(0, -1));
            }
          } catch {}
        }
      }
    } catch (err) {
      setError(err.message?.includes("fetch") ? "Cannot connect to the server." : "An unexpected error occurred.");
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !loading) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleCopyMessage = (content) => {
    navigator.clipboard.writeText(content).then(() => {
      showToast("Copied to clipboard!");
    }).catch(() => {
      showToast("Failed to copy");
    });
  };

  const handleStartEdit = (index, content) => {
    setEditingIndex(index);
    setEditText(content);
  };

  const handleSaveEdit = () => {
    if (editingIndex === null) return;
    const trimmed = editText.trim();
    if (!trimmed) {
      setEditingIndex(null);
      setEditText("");
      return;
    }

    setMessages(prev => {
      const updated = [...prev];
      updated[editingIndex] = { ...updated[editingIndex], content: trimmed };
      return updated;
    });

    setEditingIndex(null);
    setEditText("");
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    setEditText("");
  };

  const handleEditKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSaveEdit();
    }
    if (e.key === "Escape") {
      handleCancelEdit();
    }
  };

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  const recentHistory = chatHistory.slice(0, 30);

  return (
    <div className="app-layout">
      {toast && <div className="toast">{toast}</div>}

      <button className="sidebar-toggle" onClick={() => setSidebarOpen(prev => !prev)}>
        {MENU_ICON}
      </button>

      <div className={`sidebar-overlay ${sidebarOpen ? "open" : ""}`} onClick={() => setSidebarOpen(false)} />

      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            {ROBOT_ICON}
            <span>Student Assist</span>
          </div>
          <button className="new-chat-btn" onClick={handleNewChat}>
            {NEW_CHAT_ICON}
            New Chat
          </button>
        </div>

        <div className="chat-history">
          {recentHistory.length === 0 && (
            <div className="history-empty">No chat history yet</div>
          )}
          {recentHistory.map(chat => (
            <div
              key={chat.id}
              className={`chat-history-item ${chat.id === currentChatId ? "active" : ""}`}
              onClick={() => handleSelectChat(chat.id)}
            >
              {HISTORY_ICON}
              <span>{chat.title}</span>
              <button
                className="chat-delete-btn"
                title="Delete chat"
                onClick={(e) => handleDeleteChat(chat.id, e)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="12" height="12">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="user-profile-row">
            <div className="user-profile" onClick={logout}>
              <div className="user-avatar">{user ? user[0].toUpperCase() : "?"}</div>
              <div className="user-info">
                <div className="user-name">{user || "Student"}</div>
              </div>
              <button className="logout-btn" title="Log out">
                {LOGOUT_ICON}
              </button>
            </div>
            <button className="settings-btn" title="Settings" onClick={onNavigateSettings}>
              {SETTINGS_ICON}
            </button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <div className="topics-bar">
          {TOPICS.map(topic => (
            <span key={topic} className="topic-tag" onClick={() => setQuestion(`Tell me about ${topic}`)}>
              {topic}
            </span>
          ))}
        </div>

        <div className="chat-container">
          {messages.length === 0 && !loading && (
            <div className="empty-state">
              {ROBOT_ICON}
              <h2>Student Support Assistant</h2>
              <p>Ask me anything about university services</p>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`message ${msg.role}`}>
              {msg.role === "assistant" && (
                <span className="avatar assistant-avatar">{ROBOT_ICON}</span>
              )}
              <div className="bubble">
                {editingIndex === i ? (
                  <div className="edit-container">
                    <textarea
                      ref={editInputRef}
                      className="edit-textarea"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={handleEditKeyDown}
                      rows={3}
                    />
                    <div className="edit-actions">
                      <button className="edit-action-btn save" onClick={handleSaveEdit} title="Save (Enter)">
                        {CHECK_ICON}
                      </button>
                      <button className="edit-action-btn cancel" onClick={handleCancelEdit} title="Cancel (Esc)">
                        {X_ICON}
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {msg.role === "assistant" ? (
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    ) : (
                      <p>{msg.content}</p>
                    )}
                    <span className="timestamp">{formatTime(msg.timestamp)}</span>
                  </>
                )}
              </div>
              {editingIndex !== i && (
                <div className="message-actions">
                  <button className="action-btn" title="Copy" onClick={() => handleCopyMessage(msg.content)}>
                    {COPY_ICON}
                  </button>
                  {msg.role === "user" && (
                    <button className="action-btn" title="Edit" onClick={() => handleStartEdit(i, msg.content)}>
                      {EDIT_ICON}
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="message assistant">
              <span className="avatar assistant-avatar">{ROBOT_ICON}</span>
              <div className="bubble typing">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
              </div>
            </div>
          )}

          {error && <div className="error-msg"><span>{error}</span></div>}

          <div ref={chatEndRef} />
        </div>

        <div className="input-area">
          <div className="input-wrapper">
            <textarea
              className="question-input"
              placeholder="Ask a question..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              disabled={loading}
            />
            <button className="submit-btn" onClick={handleSubmit} disabled={loading || !question.trim()}>
              {SEND_ICON}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
