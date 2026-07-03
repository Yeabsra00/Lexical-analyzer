/**
 * File Parser Utility
 * 
 * Reads source code from uploaded files (.txt, .py, .cpp, .docx)
 * and extracts plain text for lexical analysis.
 */

const mammoth = require('mammoth');
const path = require('path');
const fs = require('fs');

// ─── Supported File Types ────────────────────────────────────────────────

const SUPPORTED_EXTENSIONS = ['.txt', '.py', '.cpp', '.c', '.java', '.js', '.ts', '.cs', '.go', '.rs', '.php', '.rb', '.swift', '.kt', '.docx'];

/**
 * Extracts text content from a file buffer based on its extension.
 * 
 * @param {Buffer} buffer - Raw file buffer
 * @param {string} ext - File extension (e.g., '.txt', '.py', '.docx')
 * @returns {Promise<string>} Extracted text content
 */
async function parseFile(buffer, ext) {
  const extension = ext.toLowerCase();

  switch (extension) {
    case '.txt':
    case '.py':
    case '.cpp':
    case '.c':
    case '.java':
    case '.js':
    case '.ts':
    case '.cs':
    case '.go':
    case '.rs':
    case '.php':
    case '.rb':
    case '.swift':
    case '.kt':
    case '.h':
    case '.hpp':
      return buffer.toString('utf-8');

    case '.docx':
      return await parseDocx(buffer);

    default:
      throw new Error(`Unsupported file type: ${extension}`);
  }
}

/**
 * Extracts text from a .docx file buffer using mammoth.
 * 
 * @param {Buffer} buffer - .docx file buffer
 * @returns {Promise<string>} Extracted plain text
 */
async function parseDocx(buffer) {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  } catch (err) {
    throw new Error(`Failed to parse .docx file: ${err.message}`);
  }
}

/**
 * Validates the file extension against supported types.
 * 
 * @param {string} ext - File extension
 * @returns {boolean}
 */
function isSupportedExtension(ext) {
  return SUPPORTED_EXTENSIONS.includes(ext.toLowerCase());
}

module.exports = { parseFile, isSupportedExtension, SUPPORTED_EXTENSIONS };
