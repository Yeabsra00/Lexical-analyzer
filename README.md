# Web-Based Lexical Analyzer

> A system that converts source code into lexemes and tokens with maximum accuracy.  
> **Computer Science — Year 3 Group Project** · Team of 5

---

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v16 or higher
- npm (comes with Node.js)

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start
```

The app will be available at **http://localhost:3000**

---

## 🎯 Features

- **Multi-language lexing** — Recognizes keywords from C, C++, Java, JavaScript, TypeScript, Python, Go, Rust, PHP, and more
- **6 token categories**: `KEYWORD`, `IDENTIFIER`, `NUMBER`, `OPERATOR`, `DELIMITER`, `ERROR`
- **Accurate line & column tracking** — Each token reports its exact position
- **File upload support** — `.txt`, `.py`, `.cpp`, `.c`, `.java`, `.js`, `.ts`, `.cs`, `.go`, `.rs`, `.php`, `.rb`, `.swift`, `.kt`, `.docx`
- **Graceful error handling** — Unrecognized characters produce `ERROR` tokens; never crashes
- **Interactive results table** — Sortable columns, CSV export, copy to clipboard
- **Dark/Light theme** — Toggle between themes; preference saved locally

---

## 📖 Usage

### Web Interface

1. Open http://localhost:3000
2. **Paste source code** into the text area, **or upload a file**
3. Click **Convert** (or press `Ctrl+Enter`/`Cmd+Enter`)
4. View the tokenized results in the sortable table

### API

Analyze code via `POST /api/analyze`:

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"code": "int x = 42; return x;"}'
```

Upload a file:

```bash
curl -X POST http://localhost:3000/api/analyze \
  -F "file=@sample.py"
```

---

## 🏗️ Project Structure

```
├── server.js              # Express server entry point
├── lexer/
│   └── lexer.js           # Moo.js tokenizer — all token rules & engine
├── routes/
│   └── analyze.js         # POST /api/analyze route handler
├── utils/
│   └── file-parser.js     # File reading & text extraction
├── public/
│   ├── index.html          # UI — input, upload, results table
│   ├── style.css           # Dark/light theme, responsive styling
│   └── app.js              # Client logic — API calls, rendering, CSV
├── docs/
│   ├── architecture-diagram.md  # System architecture (Mermaid)
│   └── token-spec-table.md      # Token categorization & rules
├── plan.md                # Project plan document
├── task.md                # Task tracker
└── README.md              # This file
```

---

## 🔧 Technology Stack

| Component | Technology | Purpose |
|---|---|---|
| **Backend** | Express.js (Node.js) | HTTP server & routing |
| **Lexer Engine** | Moo.js | Tokenization with line/col tracking |
| **File Parsing** | mammoth.js | .docx text extraction |
| **File Upload** | multer | Multipart form handling |
| **Frontend** | Vanilla HTML/CSS/JS | No framework overhead |

---

## 📊 Token Categories

| Token | Examples | Notes |
|---|---|---|
| **KEYWORD** | `if`, `while`, `int`, `return`, `for`, `class`, `def` | 200+ reserved words from 10+ languages |
| **IDENTIFIER** | `x`, `myVar`, `calcTotal` | Variable and function names |
| **OPERATOR** | `+`, `==`, `+=`, `++`, `&&`, `->`, `=>` | Multi-char operators matched first |
| **NUMBER** | `42`, `3.14`, `0xFF`, `1.5e-3`, `0b1010` | Integer, decimal, hex, binary, octal, scientific |
| **DELIMITER** | `;`, `,`, `{`, `}`, `(`, `)`, `[`, `]`, `.` | Punctuation and grouping |
| **ERROR** | `@`, `#`, `` ` ``, `$` | Unrecognized characters — never crashes |

---



## 👥 Group

| Role | Responsibilities |
|---|---|
| **Lexer Engine Lead** | Moo.js rules, token spec, edge case handling |
| **Backend Developer** | Express server, routes, file upload/parsing |
| **Frontend Developer** | UI design, table rendering, file upload UX |
| **Tester / QA** | Test cases, accuracy validation, multi-language testing |
| **Documentation Lead** | Architecture diagram, token spec, README, demo prep |

---

## 📝 License

MIT
