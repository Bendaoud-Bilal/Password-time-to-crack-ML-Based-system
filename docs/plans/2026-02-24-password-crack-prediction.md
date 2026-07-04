# Time-to-Crack Prediction Engine - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a minimal, fast password analysis web app that estimates time-to-crack, analyzes password strength, and generates secure passwords.

**Architecture:** Bun-native server with EJS templating, SQLite for history, clean vanilla CSS inspired by shadcn/ui aesthetics.

**Tech Stack:** Bun, EJS, SQLite (better-sqlite3), zxcvbn (password strength estimation)

---

## Project Structure

```
passwordfreeze/
├── src/
│   ├── index.ts          # Main Bun server
│   ├── db.ts             # SQLite database setup
│   ├── routes/
│   │   ├── index.ts      # Main page routes
│   │   └── api.ts        # API endpoints
│   ├── lib/
│   │   ├── password.ts   # Password analysis logic
│   │   └── generator.ts  # Password generator
│   └── views/
│       └── index.ejs     # Main HTML template
├── static/
│   └── style.css         # Minimal shadcn-inspired CSS
├── database.sqlite       # SQLite DB file
├── package.json
└── README.md
```

---

## Task 1: Project Setup

**Files:**
- Create: `package.json`
- Create: `src/index.ts`
- Create: `src/db.ts`
- Create: `static/style.css`

**Step 1: Create package.json**

```json
{
  "name": "passwordfreeze",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "bun run src/index.ts",
    "dev": "bun --watch src/index.ts"
  },
  "dependencies": {
    "ejs": "^3.1.9",
    "better-sqlite3": "^9.4.0",
    "zxcvbn": "^2.1.1"
  }
}
```

**Step 2: Install dependencies**

```bash
bun install
```

**Step 3: Create minimal Bun server (src/index.ts)**

```typescript
import { Database } from "./db.ts";
import { analyzePassword } from "./lib/password.ts";
import { generatePassword } from "./lib/generator.ts";
import { readFileSync } from "fs";

const db = new Database();

const server = Bun.serve({
  port: 3000,
  async fetch(req) {
    const url = new URL(req.url);
    
    // Serve static files
    if (url.pathname === "/style.css") {
      const css = readFileSync("./static/style.css");
      return new Response(css, { headers: { "Content-Type": "text/css" } });
    }
    
    if (url.pathname === "/" || url.pathname === "/index") {
      const html = await Bun.file("./src/views/index.ejs").text();
      return new Response(html, { headers: { "Content-Type": "text/html" } });
    }
    
    if (url.pathname === "/api/analyze" && req.method === "POST") {
      const await req.json();
 { password } =      const result = analyzePassword(password);
      db.saveAnalysis(password, result);
      return Response.json(result);
    }
    
    if (url.pathname === "/api/generate" && req.method === "POST") {
      const { length, options } = await req.json();
      const password = generatePassword(length, options);
      return Response.json({ password });
    }
    
    if (url.pathname === "/api/history" && req.method === "GET") {
      const history = db.getHistory();
      return Response.json(history);
    }
    
    return new Response("Not Found", { status: 404 });
  }
});

console.log(`Server running at http://localhost:${server.port}`);
```

**Step 4: Create SQLite database (src/db.ts)**

```typescript
import Database from "better-sqlite3";

export class DB {
  db: Database.Database;
  
  constructor() {
    this.db = new Database("./database.sqlite");
    this.init();
  }
  
  init() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS analyses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        password TEXT,
        crack_time TEXT,
        score INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }
  
  saveAnalysis(password: string, result: any) {
    const stmt = this.db.prepare(
      "INSERT INTO analyses (password, crack_time, score) VALUES (?, ?, ?)"
    );
    stmt.run(password, result.crack_time, result.score);
  }
  
  getHistory(limit = 10) {
    const stmt = this.db.prepare(
      "SELECT * FROM analyses ORDER BY created_at DESC LIMIT ?"
    );
    return stmt.all(limit);
  }
}
```

**Step 5: Create shadcn-inspired CSS (static/style.css)**

```css
:root {
  --background: #ffffff;
  --foreground: #0f172a;
  --card: #f8fafc;
  --card-foreground: #0f172a;
  --primary: #0f172a;
  --primary-foreground: #f8fafc;
  --muted: #f1f5f9;
  --muted-foreground: #64748b;
  --border: #e2e8f0;
  --radius: 0.5rem;
  --font-sans: system-ui, -apple-system, sans-serif;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: var(--font-sans);
  background: var(--background);
  color: var(--foreground);
  line-height: 1.6;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem;
}

.container {
  max-width: 640px;
  width: 100%;
}

.card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.5rem;
  margin-bottom: 1rem;
}

.input {
  width: 100%;
  padding: 0.75rem;
  font-size: 1rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--background);
  transition: border-color 0.2s;
}

.input:focus {
  outline: none;
  border-color: var(--primary);
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.75rem 1.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  border-radius: var(--radius);
  cursor: pointer;
  transition: opacity 0.2s;
  border: none;
}

.btn-primary {
  background: var(--primary);
  color: var(--primary-foreground);
}

.btn-primary:hover {
  opacity: 0.9;
}

.strength-bar {
  height: 4px;
  background: var(--border);
  border-radius: 2px;
  margin-top: 0.5rem;
  overflow: hidden;
}

.strength-fill {
  height: 100%;
  transition: width 0.3s, background 0.3s;
}

.score-0 { background: #ef4444; }
.score-1 { background: #f97316; }
.score-2 { background: #eab308; }
.score-3 { background: #22c55e; }
.score-4 { background: #15803d; }

.result-time {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--primary);
}
```

---

## Task 2: Password Analysis Logic

**Files:**
- Create: `src/lib/password.ts`
- Create: `src/lib/generator.ts`

**Step 1: Create password analysis (src/lib/password.ts)**

```typescript
import zxcvbn from "zxcvbn";

export interface PasswordResult {
  score: number;
  crack_time: string;
  crack_time_seconds: number;
  feedback: {
    warning: string;
    suggestions: string[];
  };
  sequence: any[];
}

export function analyzePassword(password: string): PasswordResult {
  const result = zxcvbn(password);
  
  return {
    score: result.score,
    crack_time: result.crack_times_display.offline_slow_hashing_1e4_per_second,
    crack_time_seconds: result.crack_times_seconds.offline_slow_hashing_1e4_per_second,
    feedback: {
      warning: result.feedback.warning || "",
      suggestions: result.feedback.suggestions || []
    },
    sequence: result.sequence
  };
}

export function getScoreLabel(score: number): string {
  const labels = ["Very Weak", "Weak", "Fair", "Strong", "Very Strong"];
  return labels[score] || "Unknown";
}
```

**Step 2: Create password generator (src/lib/generator.ts)**

```typescript
export interface GeneratorOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}

const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()_+-=[]{}|;:,.<>?";

export function generatePassword(options: GeneratorOptions): string {
  let chars = "";
  let password = "";
  
  if (options.uppercase) chars += UPPERCASE;
  if (options.lowercase) chars += LOWERCASE;
  if (options.numbers) chars += NUMBERS;
  if (options.symbols) chars += SYMBOLS;
  
  if (chars.length === 0) chars = LOWERCASE;
  
  // Ensure at least one of each selected type
  const required: string[] = [];
  if (options.uppercase) required.push(UPPERCASE[Math.floor(Math.random() * UPPERCASE.length)]);
  if (options.lowercase) required.push(LOWERCASE[Math.floor(Math.random() * LOWERCASE.length)]);
  if (options.numbers) required.push(NUMBERS[Math.floor(Math.random() * NUMBERS.length)]);
  if (options.symbols) required.push(SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]);
  
  // Fill the rest randomly
  for (let i = required.length; i < options.length; i++) {
    password += chars[Math.floor(Math.random() * chars.length)];
  }
  
  // Shuffle
  const arr = (password + required.join("")).split("");
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  
  return arr.join("").slice(0, options.length);
}
```

---

## Task 3: Frontend Interface

**Files:**
- Create: `src/views/index.ejs`

**Step 1: Create main HTML template (src/views/index.ejs)**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Password Freeze - Time-to-Crack Prediction</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <div class="container">
    <header style="margin-bottom: 2rem;">
      <h1 style="font-size: 1.5rem; font-weight: 600;">Password Freeze</h1>
      <p style="color: var(--muted-foreground); margin-top: 0.25rem;">Time-to-Crack Prediction Engine</p>
    </header>

    <!-- Password Analyzer -->
    <div class="card">
      <h2 style="font-size: 1rem; margin-bottom: 1rem;">Analyze Password</h2>
      <input 
        type="text" 
        id="passwordInput" 
        class="input" 
        placeholder="Enter password to analyze..."
        autocomplete="off"
      >
      
      <div id="result" style="display: none; margin-top: 1.5rem;">
        <div class="strength-bar">
          <div id="strengthFill" class="strength-fill" style="width: 0%;"></div>
        </div>
        
        <div style="display: flex; justify-content: space-between; margin-top: 0.5rem;">
          <span id="scoreLabel" style="font-size: 0.875rem; font-weight: 500;"></span>
          <span id="crackTime" class="result-time"></span>
        </div>
        
        <div id="feedback" style="margin-top: 1rem; font-size: 0.875rem; color: var(--muted-foreground);"></div>
      </div>
    </div>

    <!-- Password Generator -->
    <div class="card">
      <h2 style="font-size: 1rem; margin-bottom: 1rem;">Generate Secure Password</h2>
      
      <div style="display: flex; gap: 0.5rem; margin-bottom: 1rem;">
        <input 
          type="number" 
          id="length" 
          class="input" 
          value="16" 
          min="8" 
          max="64"
          style="width: 80px;"
        >
        <button id="generateBtn" class="btn btn-primary">Generate</button>
      </div>
      
      <div style="display: flex; gap: 1rem; flex-wrap: wrap; margin-bottom: 1rem;">
        <label style="display: flex; align-items: center; gap: 0.25rem; font-size: 0.875rem;">
          <input type="checkbox" id="optUppercase" checked> Uppercase
        </label>
        <label style="display: flex; align-items: center; gap: 0.25rem; font-size: 0.875rem;">
          <input type="checkbox" id="optLowercase" checked> Lowercase
        </label>
        <label style="display: flex; align-items: center; gap: 0.25rem; font-size: 0.875rem;">
          <input type="checkbox" id="optNumbers" checked> Numbers
        </label>
        <label style="display: flex; align-items: center; gap: 0.25rem; font-size: 0.875rem;">
          <input type="checkbox" id="optSymbols" checked> Symbols
        </label>
      </div>
      
      <div id="generatedPassword" style="font-family: monospace; font-size: 1.25rem; padding: 0.75rem; background: var(--muted); border-radius: var(--radius); word-break: break-all;"></div>
    </div>

    <!-- Recent Analyses -->
    <div class="card">
      <h2 style="font-size: 1rem; margin-bottom: 1rem;">Recent Analyses</h2>
      <div id="history" style="font-size: 0.875rem; color: var(--muted-foreground);">
        No analyses yet
      </div>
    </div>
  </div>

  <script>
    const passwordInput = document.getElementById("passwordInput");
    const result = document.getElementById("result");
    const strengthFill = document.getElementById("strengthFill");
    const scoreLabel = document.getElementById("scoreLabel");
    const crackTime = document.getElementById("crackTime");
    const feedback = document.getElementById("feedback");
    
    let debounceTimer;
    passwordInput.addEventListener("input", () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(analyze, 300);
    });
    
    async function analyze() {
      const password = passwordInput.value;
      if (!password) {
        result.style.display = "none";
        return;
      }
      
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });
      
      const data = await res.json();
      
      result.style.display = "block";
      strengthFill.style.width = ((data.score + 1) * 20) + "%";
      strengthFill.className = "strength-fill score-" + data.score;
      
      const labels = ["Very Weak", "Weak", "Fair", "Strong", "Very Strong"];
      scoreLabel.textContent = labels[data.score];
      crackTime.textContent = data.crack_time;
      
      let feedbackHtml = "";
      if (data.feedback.warning) {
        feedbackHtml += "<strong>" + data.feedback.warning + "</strong><br>";
      }
      feedbackHtml += data.feedback.suggestions.join("<br>");
      feedback.innerHTML = feedbackHtml || "No specific suggestions";
    }
    
    // Generator
    const generateBtn = document.getElementById("generateBtn");
    generateBtn.addEventListener("click", async () => {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          length: parseInt(document.getElementById("length").value),
          options: {
            uppercase: document.getElementById("optUppercase").checked,
            lowercase: document.getElementById("optLowercase").checked,
            numbers: document.getElementById("optNumbers").checked,
            symbols: document.getElementById("optSymbols").checked
          }
        })
      });
      
      const data = await res.json();
      document.getElementById("generatedPassword").textContent = data.password;
    });
    
    // Load history on page load
    (async () => {
      try {
        const res = await fetch("/api/history");
        const history = await res.json();
        if (history.length > 0) {
          document.getElementById("history").innerHTML = history.map(h => 
            `<div style="padding: 0.5rem 0; border-bottom: 1px solid var(--border);">
              <span style="font-family: monospace;">${h.password.substring(0, 20)}${h.password.length > 20 ? '...' : ''}</span>
              <span style="color: var(--muted-foreground); margin-left: 1rem;">${h.crack_time}</span>
            </div>`
          ).join('');
        }
      } catch (e) {}
    })();
  </script>
</body>
</html>
```

---

## Task 4: Testing & Verification

**Step 1: Test the server**

```bash
bun run src/index.ts
# Expected: Server running at http://localhost:3000
```

**Step 2: Verify endpoints**

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"password": "password123"}'
# Expected: JSON with score, crack_time, etc.

curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"length": 16, "options": {"uppercase": true, "lowercase": true, "numbers": true, "symbols": true}}'
# Expected: JSON with generated password
```

---

## Task 5: Documentation

**Files:**
- Create: `README.md`

```markdown
# Password Freeze

Time-to-Crack Prediction Engine - A minimal, fast password analysis tool.

## Features

- **Time-to-Crack Prediction** - Estimate how long it would take to crack a password
- **Password Strength Analysis** - Get detailed feedback on password strength
- **Secure Password Generator** - Generate cryptographically strong passwords

## Quick Start

```bash
# Install dependencies
bun install

# Run the server
bun run src/index.ts
```

Open http://localhost:3000

## Tech Stack

- Bun runtime
- EJS templating
- SQLite (better-sqlite3)
- zxcvbn for password analysis
```

---

## Summary

| Task | Description |
|------|-------------|
| 1 | Project setup with Bun, EJS, SQLite, zxcvbn |
| 2 | Password analysis & generator logic |
| 3 | Frontend UI with shadcn-inspired design |
| 4 | Test and verify all endpoints |
| 5 | Add README documentation |
