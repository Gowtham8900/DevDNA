# 🧬 DevDNA

### _We checked your GitHub. We're concerned._

DevDNA takes a GitHub username, analyzes their public profile and repos using the GitHub API, runs it through local AI (Gemma 3 4B via Ollama), and generates a savage, unhinged developer personality type with a shareable card.

**Full unhinged roast. No mercy.**

---

## 🚀 Setup

### Prerequisites
- **Python 3.11+**
- **Node.js 18+**
- **Ollama** installed and running ([download](https://ollama.com/download))

### 1. Pull the AI model
```bash
ollama pull gemma3:4b
```

### 2. Start the backend
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Start the frontend
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** and enter a GitHub username.

---

## 🔥 Sample Roasts

### The Serial Abandoner
> "Congratulations, you have 47 repos and finished exactly zero of them. Impressive commitment to abandonment."
- **Dev Score:** 23/100 — "Sentient Stack Overflow Tab"
- **Threat Level:** CHAOTIC

### The Ghost
> "Your last commit was 8 months ago. The repo is called 'my-portfolio'. We're not going to talk about this."
- **Dev Score:** 11/100 — "Digital Tumbleweeds"
- **Threat Level:** HARMLESS

### The Tutorial Hoarder
> "You've got 30 repos that start with 'learn-' and zero that start with 'shipped-'. The tutorial industrial complex thanks you for your service."
- **Dev Score:** 34/100 — "Perpetual Student"
- **Threat Level:** CONCERNING

---

## 🏗️ Tech Stack

| Layer | Tech |
|-------|------|
| Backend | Python 3.11, FastAPI |
| AI | Ollama (gemma3:4b) |
| Data | GitHub REST API (no auth needed) |
| Frontend | React 18, Vite, TypeScript, Tailwind CSS |
| Shareable Card | html2canvas |

---

## 📝 Notes

- **GitHub API rate limit:** 60 requests/hour without authentication. If you hit it, wait or add a GitHub token.
- **Ollama must be running** on `localhost:11434` before starting the backend.
- The AI model runs locally — no data is sent to any cloud service.

---

## ⚠️ Disclaimer

**For entertainment purposes only.** We're joking. Mostly.

DevDNA is a comedy tool. The roasts are AI-generated satire based on publicly available GitHub data. No developers were permanently harmed in the making of this application (psychologically is another matter).

---

## 📢 Share Your Result!

Got roasted? Share it on X with **#DevDNA** and tag your developer friends. They deserve to suffer too.
