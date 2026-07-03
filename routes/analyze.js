/**
 * Analyze Route
 * 
 * Handles POST /api/analyze — accepts source code as JSON body
 * or as an uploaded file, runs the lexer, and returns tokenized results.
 */

const express = require('express');
const multer = require('multer');
const path = require('path');
const { tokenize } = require('../lexer/lexer');
const { parseFile, isSupportedExtension, SUPPORTED_EXTENSIONS } = require('../utils/file-parser');

const router = express.Router();

// ─── Multer Setup (in-memory file storage) ──────────────────────────────

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (isSupportedExtension(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type: ${ext}. Supported: ${SUPPORTED_EXTENSIONS.join(', ')}`));
    }
  },
});

// ─── POST /api/analyze ──────────────────────────────────────────────────

router.post('/analyze', (req, res) => {
  // Determine if this is a file upload or JSON body
  const contentType = req.headers['content-type'] || '';

  if (contentType.includes('multipart/form-data')) {
    // ── File Upload Path ──────────────────────────────────────────────
    upload.single('file')(req, res, async (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          return res.status(400).json({
            success: false,
            error: `Upload error: ${err.message}`,
          });
        }
        return res.status(400).json({
          success: false,
          error: err.message,
        });
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No file uploaded. Please select a file.',
        });
      }

      try {
        const ext = path.extname(req.file.originalname);
        const code = await parseFile(req.file.buffer, ext);
        const result = tokenize(code);

        res.json({
          success: true,
          filename: req.file.originalname,
          ...result,
        });
      } catch (parseErr) {
        res.status(400).json({
          success: false,
          error: parseErr.message,
        });
      }
    });
  } else {
    // ── JSON Body Path ────────────────────────────────────────────────
    const { code } = req.body;

    if (code === undefined || code === null) {
      return res.status(400).json({
        success: false,
        error: 'Missing required field: "code". Send JSON: { "code": "your source code here" }',
      });
    }

    if (typeof code !== 'string') {
      return res.status(400).json({
        success: false,
        error: '"code" must be a string.',
      });
    }

    const result = tokenize(code);
    res.json({
      success: true,
      ...result,
    });
  }
});

// ─── Error Handling Middleware ───────────────────────────────────────────

router.use((err, req, res, next) => {
  console.error('Route error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error. Please try again.',
  });
});

module.exports = router;
