# Student Support Assistant

An AI-powered university student support chatbot with a FastAPI backend + React frontend, running a local LLM via Ollama.

---

## Prerequisites

| Tool | Version | Download |
|---|---|---|
| **Python** | 3.13+ | [python.org](https://www.python.org/downloads/) — check **"Add to PATH"** during install |
| **Node.js** | 20+ | [nodejs.org](https://nodejs.org/) |
| **Ollama** | latest | [ollama.com](https://ollama.com/download) |
| **Git** (optional) | latest | [git-scm.com](https://git-scm.com/downloads/win) |

---

## Setup

### 1. Get the project

```cmd
git clone <repo-url>
cd student-support-llm
```

Or extract the ZIP if not using Git.

### 2. Backend — Python environment

```cmd
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Pull the LLM model

```cmd
ollama pull llama3.2:1b
```

> This downloads ~1.5 GB. A fast internet connection is recommended.

### 4. Start the backend

```cmd
cd backend
python main.py
```

The API runs at **http://localhost:8000**.

### 5. Frontend — install & run

Open a **second terminal**:

```cmd
cd frontend
npm install
npm run dev
```

The app opens at **http://localhost:5173**.

### 6. Register & use

1. Open http://localhost:5173
2. Click **Register** and create a username + password
3. Start chatting about university services

---

## Project structure

```
student-support-llm/
├── backend/
│   ├── main.py          # FastAPI server with auth + chat endpoints
│   ├── auth.py          # User registration, login, token management
│   ├── config.py        # Ollama URL, model name, system prompt
│   ├── llm_client.py    # Streaming client for Ollama API
│   ├── users.json       # Stores registered users (hashed passwords)
│   ├── logs/app.log     # Server logs
│   └── tests/
│       └── test_api.py  # Integration tests
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Auth router (Login / Register / Chat)
│   │   ├── AuthContext.jsx   # Auth state & API calls context
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── ChatPage.jsx  # Full chat UI with sidebar
│   │   ├── App.css
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── requirements.txt
└── README.md
```

---

## API endpoints

| Method | Endpoint | Body / Header | Description |
|---|---|---|---|
| `GET` | `/` | — | Root health check |
| `GET` | `/health` | — | Status + model info |
| `POST` | `/register` | `{ "username", "password" }` | Create an account |
| `POST` | `/login` | `{ "username", "password" }` | Sign in, returns `{ "token", "username" }` |
| `GET` | `/profile` | `Authorization: Bearer <token>` | Get current user |
| `POST` | `/logout` | `Authorization: Bearer <token>` | Invalidate session |
| `POST` | `/ask` | `{ "question" }` | Stream LLM answer (SSE) |

---

## Running tests

```cmd
cd backend
python tests\test_api.py
```

Requires the backend to be running on http://localhost:8000.

---

## Modifying users

Registered users are stored in `backend/users.json`. Passwords are hashed with SHA-256 + random salt — plain text is never saved. To add or remove users, edit the JSON file directly, or use the `/register` endpoint.

---

## Tech stack

- **Backend**: FastAPI, uvicorn, httpx, Pydantic
- **Frontend**: React 19, Vite 8, react-markdown, CSS custom properties
- **LLM**: Ollama + llama3.2:1b
