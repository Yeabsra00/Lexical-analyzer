# System Architecture Diagram

```mermaid
graph TB
    subgraph "Frontend (Browser)"
        UI["📄 index.html<br/>User Interface"]
        CSS["🎨 style.css<br/>Styling (Dark/Light)"]
        JS["⚡ app.js<br/>Client Logic"]
    end

    subgraph "HTTP Layer"
        API["POST /api/analyze<br/>JSON / multipart"]
        STATIC["Static Files<br/>public/"]
    end

    subgraph "Backend (Node.js + Express)"
        SRV["server.js<br/>Express Server"]
        RT["routes/analyze.js<br/>Route Handler + Multer"]
        FP["utils/file-parser.js<br/>File Parser (.txt, .py, .cpp, .docx)"]
        LX["lexer/lexer.js<br/>Moo.js Lexer Engine"]
    end

    subgraph "Lexer Engine (Moo.js)"
        KW["KEYWORD Rules<br/>Multi-language set"]
        ID["IDENTIFIER Rule<br/>/[a-zA-Z_$][...]*/"]
        NUM["NUMBER Rule<br/>int, float, hex, scientific"]
        OP["OPERATOR Rule<br/>Multi & single char"]
        DEL["DELIMITER Rule<br/>; , { } ( ) [ ] ."]
        STR["STRING Rule<br/>\"...\" '...' `...`"]
        ERR["ERROR Fallback<br/>error: true"]
        WS["WS/NL Skipped<br/>line tracking"]
        COM["COMMENT Skipped<br/>// and /* */"]
    end

    subgraph "Response"
        JSON["JSON Response<br/>{ tokens[], stats }"]
    end

    %% Connections
    UI -->|"Paste code"| JS
    UI -->|"Upload file"| JS
    JS -->|"fetch()"| API
    STATIC --- SRV
    API --> RT
    RT -->|"JSON body"| LX
    RT -->|"File buffer"| FP
    FP -->|"Extracted text"| LX
    LX --> KW
    LX --> ID
    LX --> NUM
    LX --> OP
    LX --> DEL
    LX --> STR
    LX --> ERR
    LX --> WS
    LX --> COM
    KW --> JSON
    ID --> JSON
    NUM --> JSON
    OP --> JSON
    DEL --> JSON
    STR --> JSON
    ERR --> JSON
    JSON -->|"Response"| JS
    JS -->|"Render"| UI

    %% Styling
    classDef frontend fill:#1c2333,stroke:#58a6ff,color:#e6edf3
    classDef backend fill:#161b22,stroke:#3fb950,color:#e6edf3
    classDef lexer fill:#0d1117,stroke:#d2a8ff,color:#e6edf3
    classDef response fill:#1c2333,stroke:#ffa657,color:#e6edf3

    class UI,CSS,JS frontend
    class SRV,RT,FP backend
    class LX,KW,ID,NUM,OP,DEL,STR,ERR,WS,COM lexer
    class JSON,API,STATIC response
```

---

## Data Flow

```
1. User pastes code OR uploads file
       │
       ▼
2. Frontend sends POST /api/analyze
   - JSON: { "code": "..." }
   - OR multipart: file upload
       │
       ▼
3. Backend receives request
   - JSON → passes code directly to lexer
   - File → extracts text via file-parser.js
       │
       ▼
4. Lexer tokenizes the code
   - Moo.js matches rules in priority order
   - Tracks line & column via lineBreaks
   - Skips whitespace & comments
   - ERROR tokens for unrecognized chars
       │
       ▼
5. JSON response returned
   - { tokens: [{lexeme, type, line, col}], stats }
       │
       ▼
6. Frontend renders results
   - Stats panel (total, errors, lines, keywords)
   - Sortable results table
   - ERROR rows highlighted in red
```

---

## Component Responsibilities

| Component | File | Responsibility |
|---|---|---|
| **Express Server** | `server.js` | HTTP server, static files, CORS, route mounting |
| **Analyze Route** | `routes/analyze.js` | Request handling, file upload (multer), response formatting |
| **File Parser** | `utils/file-parser.js` | Text extraction from .txt, .py, .cpp, .docx |
| **Lexer Engine** | `lexer/lexer.js` | Moo.js tokenizer — all token rules, line/col tracking, error handling |
| **Frontend HTML** | `public/index.html` | UI structure — input, upload, results table |
| **Frontend CSS** | `public/style.css` | Dark/light theme, responsive layout, token coloring |
| **Frontend JS** | `public/app.js` | API calls, table rendering, sorting, CSV export |
