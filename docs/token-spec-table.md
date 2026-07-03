# Token Specification Table

## Token Categories

| # | Token Type | Regex / Rule | Examples | Moo.js Priority |
|---|---|---|---|---|
| 1 | **KEYWORD** | Exact match in multi-language reserved word set (200+ keywords) | `if`, `while`, `int`, `return`, `for`, `class`, `public`, `def`, `var`, `const`, `import`, `true`, `false`, `null`, `this` | **Highest** (matched before identifiers) |
| 2 | **IDENTIFIER** | `/[a-zA-Z_$][a-zA-Z0-9_$]*/` | `x`, `myVar`, `calcTotal`, `_temp`, `$value` | After keywords |
| 3 | **NUMBER** | `/0[xX][0-9a-fA-F](?:[0-9a-fA-F]\|\.(?:[0-9a-fA-F])?)*\| 0[bB][01]+\| 0[oO][0-7]+\| \d+(?:\.\d*)?(?:[eE][+-]?\d+)?\| \.\d+(?:[eE][+-]?\d+)?/` | `42`, `3.14`, `0xFF`, `0b1010`, `1.5e-3`, `0.001`, `.5` | Medium-High |
| 4 | **STRING_DOUBLE** | `/"(?:[^"\\]\|\\.)*"/` | `"hello"`, `"line\nbreak"`, `"tab\there"` | Medium |
| 5 | **STRING_SINGLE** | `/'(?:[^'\\]\|\\.)*'/` | `'hello'`, `'it\'s fine'` | Medium |
| 6 | **STRING_TEMPLATE** | `` /`(?:[^`\\]\|\\.)*`/ `` | `` `hello ${name}` `` | Medium |
| 7 | **OPERATOR** | Multi-char: `++`, `--`, `+=`, `-=`, `*=`, `/=`, `%=`, `&=`, `\|=`, `^=`, `<<=`, `>>=`, `>>>=`, `==`, `!=`, `<=`, `>=`, `&&`, `\|\|`, `<<`, `>>`, `>>>`, `->`, `=>`, `::`, `??`, `?.`, `**`, `//`, `/*` + Single: `+`, `-`, `*`, `/`, `%`, `=`, `!`, `<`, `>`, `&`, `\|`, `^`, `~`, `?`, `:` + Python: `//=`, `**=`, `@=`, `@`, `:=` | `+`, `==`, `!=`, `<=`, `+=`, `++`, `&&`, `->`, `=>`, `::`, `**` | Medium-Low (longest match via array order) |
| 8 | **DELIMITER** | Exact match: `;` `,` `.` `(` `)` `{` `}` `[` `]` `:` `...` `..` | `;`, `{`, `}`, `(`, `)`, `,`, `[`, `]`, `.` | Low |
| 9 | **ERROR** | `{ match: /./, error: true }` — catches any single remaining character | `@`, `#`, `` ` ``, `$`, `¿`, `€` | **Lowest** (fallback) |

## Skipped Tokens (not in output)

| Token Type | Regex | Purpose |
|---|---|---|
| **WS** (Whitespace) | `/[ \t\r]+/` with `lineBreaks: true` | Spaces and tabs — skipped, lines tracked |
| **NL** (Newline) | `/\n/` with `lineBreaks: true` | Newlines — skipped, line counter incremented |
| **COMMENT_SINGLE** | `/\/\/[^\n]*/` | Single-line comments `// ...` |
| **COMMENT_MULTI** | `/\/\*[\s\S]*?\*\//` with `lineBreaks: true` | Multi-line comments `/* ... */` |

## Token Type Color Mapping (Frontend)

| Token Type | CSS Class | Color (Dark Theme) | Color (Light Theme) |
|---|---|---|---|
| KEYWORD | `.type-KEYWORD` | `#ff7b72` (red) | `#cf222e` (red) |
| IDENTIFIER | `.type-IDENTIFIER` | `#79c0ff` (blue) | `#0969da` (blue) |
| NUMBER | `.type-NUMBER` | `#a5d6ff` (light blue) | `#0550ae` (dark blue) |
| OPERATOR | `.type-OPERATOR` | `#d2a8ff` (purple) | `#8250df` (purple) |
| DELIMITER | `.type-DELIMITER` | `#ffa657` (orange) | `#953800` (brown) |
| STRING | `.type-STRING` | `#a5d6ff` (light blue) | `#0a3069` (dark blue) |
| ERROR | `.type-ERROR` | `#f85149` (bright red) | `#cf222e` (red) |

## JSON Response Format

```json
{
  "success": true,
  "tokens": [
    { "lexeme": "int",  "type": "KEYWORD",    "line": 1, "col": 1 },
    { "lexeme": "x",    "type": "IDENTIFIER",  "line": 1, "col": 5 },
    { "lexeme": "=",    "type": "OPERATOR",    "line": 1, "col": 7 },
    { "lexeme": "42",   "type": "NUMBER",      "line": 1, "col": 9 },
    { "lexeme": ";",    "type": "DELIMITER",   "line": 1, "col": 11 }
  ],
  "stats": {
    "totalTokens": 5,
    "errorCount": 0,
    "totalLines": 1
  }
}
```

## Edge Case Handling

| Scenario | Behavior |
|---|---|
| **Empty input** | Returns `{ tokens: [], stats: { totalTokens: 0, errorCount: 0, totalLines: 0 } }` |
| **Only whitespace** | Returns empty tokens (all skipped) |
| **Invalid characters** (`@`, `#`, `` ` ``, `$`) | Each produces a separate `ERROR` token with exact line/col position |
| **Mixed languages** | Keywords from all languages are recognized |
| **Very long input** | Handled efficiently by Moo.js streaming tokenizer |
| **File with BOM** | UTF-8 BOM handled; BOM character itself becomes an ERROR if present |
| **Unicode identifiers** | ASCII-only identifier rule currently; non-ASCII chars become ERROR tokens |
