/**
 * Lexical Analyzer Engine
 * 
 * Uses Moo.js to tokenize source code into structured tokens
 * with line and column tracking, multi-language keyword support,
 * and graceful error handling.
 */

const moo = require('moo');

// ─── Multi-language Keyword Set ──────────────────────────────────────────
// Covers: C, C++, Java, JavaScript, Python, TypeScript, Go, Rust, PHP
//
// Using a plain Set + post-processing instead of moo.keywords()
// because moo.keywords() has had inconsistent behavior across versions.
const KEYWORDS = new Set([
  // C / C++
  'auto', 'break', 'case', 'char', 'const', 'continue', 'default', 'do',
  'double', 'else', 'enum', 'extern', 'float', 'for', 'goto', 'if',
  'int', 'long', 'register', 'return', 'short', 'signed', 'sizeof', 'static',
  'struct', 'switch', 'typedef', 'union', 'unsigned', 'void', 'volatile', 'while',
  'include', 'define', 'class', 'namespace', 'using', 'virtual', 'public', 'private',
  'protected', 'friend', 'inline', 'template', 'typename', 'throw', 'try', 'catch',
  'new', 'delete', 'this', 'operator', 'explicit', 'mutable', 'override', 'final',
  'nullptr', 'constexpr', 'static_cast', 'dynamic_cast', 'reinterpret_cast', 'const_cast',

  // Java
  'abstract', 'boolean', 'byte', 'extends', 'implements', 'import', 'instanceof',
  'interface', 'native', 'package', 'strictfp', 'super', 'synchronized', 'transient',
  'true', 'false', 'null',

  // JavaScript / TypeScript
  'var', 'let', 'function', 'typeof', 'yield', 'debugger', 'export', 'with',
  'async', 'await', 'of', 'in', 'as', 'from', 'any', 'never', 'unknown',
  'readonly', 'keyof', 'string', 'number', 'boolean', 'symbol', 'undefined', 'bigint',

  // Python
  'def', 'elif', 'except', 'finally', 'global', 'lambda', 'nonlocal', 'pass',
  'raise', 'with', 'yield', 'print', 'self', 'None', 'True', 'False',
  'and', 'or', 'not', 'is',

  // Go
  'range', 'select', 'type', 'go', 'goroutine', 'chan', 'map', 'defer',
  'fallthrough', 'nil', 'func',

  // Rust
  'fn', 'match', 'mod', 'mut', 'pub', 'ref', 'impl', 'trait', 'where',
  'use', 'crate', 'Some', 'None', 'Ok', 'Err',

  // PHP
  'echo', 'require', 'require_once', 'include_once', 'declare', 'endforeach',
  'endwhile', 'endfor', 'endforeach', 'endif', 'array', 'list', 'unset',
  'isset', 'empty', 'die', 'exit', '__FILE__', '__LINE__', '__CLASS__',
  '__FUNCTION__', '__METHOD__', '__NAMESPACE__',

  // Common / Additional
  'foreach', 'when', 'ensure', 'then', 'otherwise',
]);

// ─── Lexer Compilation ───────────────────────────────────────────────────
// Order matters: rules defined first have higher priority on ties.
const lexer = moo.compile({
  // 1. Whitespace — skipped, but newlines tracked for line counting
  WS: { match: /[ \t\r]+/, lineBreaks: true },

  // 2. Newlines — tracked separately to ensure accurate line numbers
  NL: { match: /\n/, lineBreaks: true },

  // 3. Single-line comments
  COMMENT_SINGLE: /\/\/[^\n]*/,

  // 4. Multi-line comments (with line break tracking)
  COMMENT_MULTI: { match: /\/\*[\s\S]*?\*\//, lineBreaks: true },

  // 5. String literals (double-quoted — handles escape sequences)
  STRING_DOUBLE: /"(?:[^"\\]|\\.)*"/,

  // 6. String literals (single-quoted — handles escape sequences)
  STRING_SINGLE: /'(?:[^'\\]|\\.)*'/,

  // 7. Backtick template literals (JavaScript/TypeScript)
  STRING_TEMPLATE: /`(?:[^`\\]|\\.)*`/,

  // 8. Numbers — hex, binary, octal, decimal, scientific, dot-start
  // NOTE: \\.\\d+ (requires at least one digit after dot) so that '0..10'
  // tokenizes as NUMBER(0) DELIMITER(..) NUMBER(10) not NUMBER(0.) NUMBER(.10)
  NUMBER: {
    match: new RegExp(
      '0[xX][0-9a-fA-F](?:[0-9a-fA-F]|\\.(?:[0-9a-fA-F])?)*|' +
      '0[bB][01]+|' +
      '0[oO][0-7]+|' +
      '\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?|' +
      '\\.\\d+(?:[eE][+-]?\\d+)?'
    ),
    type: 'NUMBER',
  },

  // 9. Operators — multi-char first, single-char second.
  // Moo.js uses a trie for arrays, automatically matching the longest string.
  // NOTE: '@' is deliberately NOT included — it's an invalid char in most languages,
  // so it falls through to the ERROR rule.
  OPERATOR: {
    match: [
      // Assignment operators (3 char)
      '<<=', '>>=', '>>>=',
      // Compound assignment (2 char)
      '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '**=', '//=',
      // Comparison / logical (2 char)
      '==', '!=', '<=', '>=', '&&', '||',
      // Shift (2 char)
      '<<', '>>', '>>>',
      // Increment / decrement
      '++', '--',
      // Arrow / scope / nullish
      '->', '=>', '::', '??', '?.', ':=',
      // Single-character operators
      '+', '-', '*', '/', '%', '=', '!', '<', '>', '&', '|', '^', '~', '?', ':',
    ],
    type: 'OPERATOR',
  },

  // 10. Delimiters — punctuation and grouping symbols
  DELIMITER: {
    match: [
      ';', ',', '.', '(', ')', '{', '}', '[', ']', ':', '...', '..',
    ],
    type: 'DELIMITER',
  },

  // 11. Identifiers — keywords are resolved via post-processing in tokenize()
  IDENTIFIER: {
    match: /[a-zA-Z_$][a-zA-Z0-9_$]*/,
  },

  // 12. Error fallback — any character not matched above becomes an ERROR token
  ERROR: { match: /./, error: true },
});

// ─── Tokenize Function ───────────────────────────────────────────────────

/**
 * Tokenizes source code and returns an array of tokens with stats.
 * 
 * @param {string} sourceCode - The source code to tokenize
 * @returns {{ tokens: Array, stats: Object }}
 * 
 * Each token: { lexeme: string, type: string, line: number, col: number }
 * Stats: { totalTokens: number, errorCount: number, totalLines: number }
 */
function tokenize(sourceCode) {
  // Handle empty input
  if (!sourceCode || typeof sourceCode !== 'string') {
    return {
      tokens: [],
      stats: { totalTokens: 0, errorCount: 0, totalLines: 0 },
    };
  }

  const tokens = [];
  const skipTypes = new Set(['WS', 'NL', 'COMMENT_SINGLE', 'COMMENT_MULTI']);
  let errorCount = 0;
  let maxLine = 0;

  try {
    lexer.reset(sourceCode);

    for (let tok of lexer) {
      // Skip whitespace and comments
      if (skipTypes.has(tok.type)) {
        if (tok.line > maxLine) maxLine = tok.line;
        continue;
      }

      // Post-process: check if IDENTIFIERs are actually keywords
      const tokenType = (tok.type === 'IDENTIFIER' && KEYWORDS.has(tok.value))
        ? 'KEYWORD'
        : tok.type;

      tokens.push({
        lexeme: tok.value,
        type: tokenType,
        line: tok.line,
        col: tok.col,
      });

      if (tok.line > maxLine) maxLine = tok.line;

      if (tokenType === 'ERROR') {
        errorCount++;
      }
    }
  } catch (err) {
    // Safety net — Moo.js should never throw due to error tokens,
    // but if something unexpected happens, return a structured error.
    return {
      tokens: [{
        lexeme: `[Internal Error: ${err.message}]`,
        type: 'ERROR',
        line: 1,
        col: 1,
      }],
      stats: {
        totalTokens: 1,
        errorCount: 1,
        totalLines: 1,
      },
    };
  }

  return {
    tokens,
    stats: {
      totalTokens: tokens.length,
      errorCount,
      totalLines: maxLine || 0,
    },
  };
}

module.exports = { tokenize };
