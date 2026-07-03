/**
 * Web-Based Lexical Analyzer — Express Server
 * 
 * Serves the frontend and provides the /api/analyze endpoint
 * for lexical analysis of source code.
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const analyzeRouter = require('./routes/analyze');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ──────────────────────────────────────────────────────────

// CORS — allow cross-origin requests from frontend dev servers
app.use(cors());

// JSON body parser
app.use(express.json({ limit: '5mb' }));

// URL-encoded body parser
app.use(express.urlencoded({ extended: true }));

// Static file serving for the frontend
app.use(express.static(path.join(__dirname, 'public')));

// ─── API Routes ─────────────────────────────────────────────────────────

app.use('/api', analyzeRouter);

// ─── Fallback: Serve index.html for any unmatched route ─────────────────

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── Server Start ───────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\n  ╔══════════════════════════════════╗`);
  console.log(`  ║   Web Lexical Analyzer Server    ║`);
  console.log(`  ╠══════════════════════════════════╣`);
  console.log(`  ║  http://localhost:${PORT}           ║`);
  console.log(`  ╚══════════════════════════════════╝\n`);
  console.log(`  API endpoint: POST http://localhost:${PORT}/api/analyze`);
  console.log(`  Frontend:     http://localhost:${PORT}\n`);
});

module.exports = app;
