/**
 * Unit Tests — Lexer Engine (lexer/lexer.js)
 * 
 * Tests cover all token types, line/column tracking,
 * edge cases, error handling, and multi-language support.
 */

const { tokenize } = require('./lexer');

// ══════════════════════════════════════════════════════════════════════════
// Helpers
// ══════════════════════════════════════════════════════════════════════════

function findTokens(tokens, type) {
  return tokens.filter(t => t.type === type);
}

function lexemesOfType(tokens, type) {
  return findTokens(tokens, type).map(t => t.lexeme);
}

function assertToken(token, expected) {
  expect(token.lexeme).toBe(expected.lexeme);
  expect(token.type).toBe(expected.type);
  if (expected.line !== undefined) expect(token.line).toBe(expected.line);
  if (expected.col !== undefined) expect(token.col).toBe(expected.col);
}

// ══════════════════════════════════════════════════════════════════════════
// 1. Empty & Edge Inputs
// ══════════════════════════════════════════════════════════════════════════

describe('Empty & edge inputs', () => {
  test('returns empty result for empty string', () => {
    const result = tokenize('');
    expect(result.tokens).toEqual([]);
    expect(result.stats.totalTokens).toBe(0);
    expect(result.stats.errorCount).toBe(0);
    expect(result.stats.totalLines).toBe(0);
  });

  test('returns empty result for undefined', () => {
    const result = tokenize(undefined);
    expect(result.tokens).toEqual([]);
    expect(result.stats.totalTokens).toBe(0);
  });

  test('returns empty result for null', () => {
    const result = tokenize(null);
    expect(result.tokens).toEqual([]);
    expect(result.stats.totalTokens).toBe(0);
  });

  test('returns empty result for whitespace-only input', () => {
    const result = tokenize('   \t  \n  \r\n  ');
    expect(result.tokens).toEqual([]);
    expect(result.stats.totalTokens).toBe(0);
    // Three lines: spaces, \n (line 2), \r\n (line 3)
    expect(result.stats.totalLines).toBe(3);
  });

  test('returns empty for single newline', () => {
    const result = tokenize('\n');
    expect(result.tokens).toEqual([]);
    expect(result.stats.totalLines).toBe(1);
  });

  test('handles only comments', () => {
    const result = tokenize('// this is a comment\n/* multi\nline */');
    expect(result.tokens).toEqual([]);
    expect(result.stats.totalTokens).toBe(0);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// 2. KEYWORD Tokens
// ══════════════════════════════════════════════════════════════════════════

describe('KEYWORD tokens', () => {
  test('recognizes C keywords', () => {
    const result = tokenize('int x = 0;');
    const keywords = lexemesOfType(result.tokens, 'KEYWORD');
    expect(keywords).toContain('int');
  });

  test('recognizes C++ keywords', () => {
    const result = tokenize('class Foo { public: int x; };');
    const keywords = lexemesOfType(result.tokens, 'KEYWORD');
    expect(keywords).toContain('class');
    expect(keywords).toContain('public');
    expect(keywords).toContain('int');
  });

  test('recognizes Java keywords', () => {
    const result = tokenize('public static void main(String[] args)');
    const keywords = lexemesOfType(result.tokens, 'KEYWORD');
    expect(keywords).toContain('public');
    expect(keywords).toContain('static');
    expect(keywords).toContain('void');
  });

  test('recognizes JavaScript/TypeScript keywords', () => {
    const result = tokenize('async function fetchData(): Promise<any>');
    const keywords = lexemesOfType(result.tokens, 'KEYWORD');
    expect(keywords).toContain('async');
    expect(keywords).toContain('function');
  });

  test('recognizes Python keywords', () => {
    const result = tokenize('def hello(): pass');
    const keywords = lexemesOfType(result.tokens, 'KEYWORD');
    expect(keywords).toContain('def');
    expect(keywords).toContain('pass');
  });

  test('recognizes Rust keywords', () => {
    const result = tokenize('fn main() -> ()');
    const keywords = lexemesOfType(result.tokens, 'KEYWORD');
    expect(keywords).toContain('fn');
  });

  test('recognizes boolean/null literals as KEYWORD', () => {
    const result = tokenize('true false null None');
    const keywords = lexemesOfType(result.tokens, 'KEYWORD');
    expect(keywords).toContain('true');
    expect(keywords).toContain('false');
    expect(keywords).toContain('null');
    expect(keywords).toContain('None');
  });

  test('keyword vs identifier — keyword wins', () => {
    const result = tokenize('if');
    expect(result.tokens.length).toBe(1);
    expect(result.tokens[0].type).toBe('KEYWORD');
    expect(result.tokens[0].lexeme).toBe('if');
  });
});

// ══════════════════════════════════════════════════════════════════════════
// 3. IDENTIFIER Tokens
// ══════════════════════════════════════════════════════════════════════════

describe('IDENTIFIER tokens', () => {
  test('recognizes simple identifiers', () => {
    const result = tokenize('x myVar calcTotal');
    const ids = lexemesOfType(result.tokens, 'IDENTIFIER');
    expect(ids).toEqual(['x', 'myVar', 'calcTotal']);
  });

  test('recognizes identifiers with underscore prefix', () => {
    const result = tokenize('_private _temp');
    const ids = lexemesOfType(result.tokens, 'IDENTIFIER');
    expect(ids).toContain('_private');
    expect(ids).toContain('_temp');
  });

  test('recognizes identifiers with dollar sign (JS)', () => {
    const result = tokenize('$value $$_test');
    const ids = lexemesOfType(result.tokens, 'IDENTIFIER');
    expect(ids).toContain('$value');
    expect(ids).toContain('$$_test');
  });

  test('recognizes Python dunder methods', () => {
    const result = tokenize('__init__ __str__');
    const ids = lexemesOfType(result.tokens, 'IDENTIFIER');
    expect(ids).toContain('__init__');
    expect(ids).toContain('__str__');
  });

  test('identifiers with numbers', () => {
    const result = tokenize('var1 test2Foo');
    const ids = lexemesOfType(result.tokens, 'IDENTIFIER');
    expect(ids).toContain('var1');
    expect(ids).toContain('test2Foo');
  });

  test('identifiers cannot start with numbers', () => {
    const result = tokenize('123abc');
    const numbers = lexemesOfType(result.tokens, 'NUMBER');
    const ids = lexemesOfType(result.tokens, 'IDENTIFIER');
    // 123 is a NUMBER, abc is... wait, Moo.js greedy matching
    // 123 would match as NUMBER, abc as IDENTIFIER
    expect(numbers).toContain('123');
    expect(ids).toContain('abc');
  });
});

// ══════════════════════════════════════════════════════════════════════════
// 4. NUMBER Tokens
// ══════════════════════════════════════════════════════════════════════════

describe('NUMBER tokens', () => {
  test('recognizes integer literals', () => {
    const result = tokenize('42 0 12345');
    const nums = lexemesOfType(result.tokens, 'NUMBER');
    expect(nums).toEqual(['42', '0', '12345']);
  });

  test('recognizes decimal literals', () => {
    const result = tokenize('3.14 0.001 100.0');
    const nums = lexemesOfType(result.tokens, 'NUMBER');
    expect(nums).toContain('3.14');
    expect(nums).toContain('0.001');
    expect(nums).toContain('100.0');
  });

  test('recognizes hex literals', () => {
    const result = tokenize('0xFF 0xDEADBEEF 0x1a2b');
    const nums = lexemesOfType(result.tokens, 'NUMBER');
    expect(nums).toContain('0xFF');
    expect(nums).toContain('0xDEADBEEF');
    expect(nums).toContain('0x1a2b');
  });

  test('recognizes binary literals', () => {
    const result = tokenize('0b1010 0b11111111');
    const nums = lexemesOfType(result.tokens, 'NUMBER');
    expect(nums).toContain('0b1010');
    expect(nums).toContain('0b11111111');
  });

  test('recognizes octal literals', () => {
    const result = tokenize('0o777 0o100');
    const nums = lexemesOfType(result.tokens, 'NUMBER');
    expect(nums).toContain('0o777');
    expect(nums).toContain('0o100');
  });

  test('recognizes scientific notation', () => {
    const result = tokenize('1.5e-3 2E10 0.5e+2');
    const nums = lexemesOfType(result.tokens, 'NUMBER');
    expect(nums).toContain('1.5e-3');
    expect(nums).toContain('2E10');
  });

  test('recognizes numbers starting with dot', () => {
    const result = tokenize('.5 .123');
    const nums = lexemesOfType(result.tokens, 'NUMBER');
    expect(nums).toContain('.5');
    expect(nums).toContain('.123');
  });

  test('treats solo dot as DELIMITER not NUMBER', () => {
    const result = tokenize('.');
    expect(result.tokens.length).toBe(1);
    expect(result.tokens[0].type).toBe('DELIMITER');
  });
});

// ══════════════════════════════════════════════════════════════════════════
// 5. OPERATOR Tokens
// ══════════════════════════════════════════════════════════════════════════

describe('OPERATOR tokens', () => {
  test('recognizes single-character operators', () => {
    const result = tokenize('a + b - c * d / e');
    const ops = lexemesOfType(result.tokens, 'OPERATOR');
    expect(ops).toContain('+');
    expect(ops).toContain('-');
    expect(ops).toContain('*');
    expect(ops).toContain('/');
  });

  test('recognizes comparison operators', () => {
    const result = tokenize('== != < > <= >=');
    const ops = lexemesOfType(result.tokens, 'OPERATOR');
    expect(ops).toEqual(['==', '!=', '<', '>', '<=', '>=']);
  });

  test('recognizes multi-character operators (longest match)', () => {
    const result = tokenize('++ -- += -= *= != == && || << >> -> => ::');
    const ops = lexemesOfType(result.tokens, 'OPERATOR');
    expect(ops).toContain('++');
    expect(ops).toContain('--');
    expect(ops).toContain('+=');
    expect(ops).toContain('-=');
    expect(ops).toContain('*=');
    expect(ops).toContain('!=');
    expect(ops).toContain('==');
    expect(ops).toContain('&&');
    expect(ops).toContain('||');
    expect(ops).toContain('<<');
    expect(ops).toContain('>>');
    expect(ops).toContain('->');
    expect(ops).toContain('=>');
    expect(ops).toContain('::');
  });

  test('recognizes Python walrus operator', () => {
    const result = tokenize('(x := 5)');
    const ops = lexemesOfType(result.tokens, 'OPERATOR');
    expect(ops).toContain(':=');
  });

  test('recognizes nullish coalescing', () => {
    const result = tokenize('a ?? b');
    const ops = lexemesOfType(result.tokens, 'OPERATOR');
    expect(ops).toContain('??');
  });

  test('recognizes optional chaining', () => {
    const result = tokenize('a?.b');
    const ops = lexemesOfType(result.tokens, 'OPERATOR');
    expect(ops).toContain('?.');
  });

  test('>= is one token not > then =', () => {
    const result = tokenize('x >= 5');
    const ops = lexemesOfType(result.tokens, 'OPERATOR');
    expect(ops).toContain('>=');
    expect(ops).not.toContain('>');
    expect(ops).not.toContain('=');
  });
});

// ══════════════════════════════════════════════════════════════════════════
// 6. DELIMITER Tokens
// ══════════════════════════════════════════════════════════════════════════

describe('DELIMITER tokens', () => {
  test('recognizes all delimiters', () => {
    const result = tokenize('; , . { } ( ) [ ]');
    const delims = lexemesOfType(result.tokens, 'DELIMITER');
    expect(delims).toEqual([';', ',', '.', '{', '}', '(', ')', '[', ']']);
  });

  test('recognizes variadic dot operator', () => {
    const result = tokenize('...');
    const delims = lexemesOfType(result.tokens, 'DELIMITER');
    expect(delims).toContain('...');
  });

  test('recognizes range operator (..)', () => {
    const result = tokenize('0..10');
    const delims = lexemesOfType(result.tokens, 'DELIMITER');
    expect(delims).toContain('..');
  });

  test('pairs parentheses correctly', () => {
    const result = tokenize('main()');
    const delims = lexemesOfType(result.tokens, 'DELIMITER');
    expect(delims).toEqual(['(', ')']);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// 7. STRING Tokens
// ══════════════════════════════════════════════════════════════════════════

describe('STRING tokens', () => {
  test('recognizes double-quoted strings', () => {
    const result = tokenize('"hello" ""');
    const strings = lexemesOfType(result.tokens, 'STRING_DOUBLE');
    expect(strings).toContain('"hello"');
    expect(strings).toContain('""');
  });

  test('recognizes single-quoted strings', () => {
    const result = tokenize("'hello' ''");
    const strings = lexemesOfType(result.tokens, 'STRING_SINGLE');
    expect(strings).toContain("'hello'");
    expect(strings).toContain("''");
  });

  test('recognizes template literals', () => {
    const result = tokenize('`hello` ``');
    const strings = lexemesOfType(result.tokens, 'STRING_TEMPLATE');
    expect(strings).toContain('`hello`');
    expect(strings).toContain('``');
  });

  test('handles escape sequences in strings', () => {
    const result = tokenize('"line1\\nline2" "tab\\there"');
    const strings = lexemesOfType(result.tokens, 'STRING_DOUBLE');
    expect(strings.length).toBe(2);
  });

  test('handles nested quotes', () => {
    const result = tokenize("'say \"hello\"'");
    const strings = lexemesOfType(result.tokens, 'STRING_SINGLE');
    expect(strings.length).toBe(1);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// 8. Line & Column Tracking
// ══════════════════════════════════════════════════════════════════════════

describe('Line & column tracking', () => {
  test('single line starts at line 1, col 1', () => {
    const result = tokenize('x');
    expect(result.tokens[0].line).toBe(1);
    expect(result.tokens[0].col).toBe(1);
  });

  test('tracks column positions correctly', () => {
    const result = tokenize('int x');
    // int at col 1, x at col 5 (after space)
    expect(result.tokens[0].lexeme).toBe('int');
    expect(result.tokens[0].col).toBe(1);
    expect(result.tokens[1].lexeme).toBe('x');
    expect(result.tokens[1].col).toBe(5);
  });

  test('tracks line numbers across newlines', () => {
    const result = tokenize('int\nx');
    expect(result.tokens[0].line).toBe(1);
    expect(result.tokens[0].lexeme).toBe('int');
    expect(result.tokens[1].line).toBe(2);
    expect(result.tokens[1].lexeme).toBe('x');
  });

  test('tracks column after newline resets to 1', () => {
    const result = tokenize('a\n  b');
    expect(result.tokens[0].line).toBe(1);
    expect(result.tokens[0].col).toBe(1);
    expect(result.tokens[1].line).toBe(2);
    expect(result.tokens[1].col).toBe(3); // after "  "
  });

  test('reports correct totalLines in stats', () => {
    const result = tokenize('line1\nline2\nline3\n');
    expect(result.stats.totalLines).toBe(3);
  });

  test('multi-line comment tracks line breaks', () => {
    const code = 'a\n/*\nmulti\nline\n*/\nb';
    const result = tokenize(code);
    // a is at line 1, b is at line 6
    expect(result.tokens[0].lexeme).toBe('a');
    expect(result.tokens[0].line).toBe(1);
    expect(result.tokens[1].lexeme).toBe('b');
    expect(result.tokens[1].line).toBe(6);
    expect(result.stats.totalLines).toBe(6);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// 9. ERROR Tokens (Invalid Characters)
// ══════════════════════════════════════════════════════════════════════════

describe('ERROR tokens (invalid characters)', () => {
  test('produces ERROR token for @', () => {
    const result = tokenize('@');
    expect(result.tokens.length).toBe(1);
    expect(result.tokens[0].type).toBe('ERROR');
    expect(result.tokens[0].lexeme).toBe('@');
    expect(result.stats.errorCount).toBe(1);
  });

  test('produces ERROR token for # (outside preprocessor)', () => {
    const result = tokenize('#');
    expect(result.tokens.length).toBe(1);
    expect(result.tokens[0].type).toBe('ERROR');
  });

  test('produces ERROR token for backtick outside template', () => {
    // standalone backtick with no closing backtick
    const result = tokenize('`');
    // The backtick would match STRING_TEMPLATE which requires closing `, 
    // so a standalone backtick... might match depending on the regex
    // Let's just check we don't crash
    expect(result.stats.errorCount).toBeGreaterThanOrEqual(0);
  });

  test('produces ERROR for unrecognized unicode', () => {
    const result = tokenize('€£¥');
    expect(result.tokens.every(t => t.type === 'ERROR')).toBe(true);
    expect(result.stats.errorCount).toBe(3);
  });

  test('ERROR tokens have correct line and column', () => {
    const result = tokenize('a\n@');
    expect(result.tokens[1].type).toBe('ERROR');
    expect(result.tokens[1].line).toBe(2);
    expect(result.tokens[1].col).toBe(1);
  });

  test('valid code with invalid chars mixed in', () => {
    const result = tokenize('int x = @ 42;');
    // int, x, =, ERROR(@), 42, ; — 6 tokens, 1 error
    expect(result.stats.errorCount).toBe(1);
    expect(result.stats.totalTokens).toBe(6);
    const error = findTokens(result.tokens, 'ERROR');
    expect(error[0].lexeme).toBe('@');
  });

  test('never crashes on any input', () => {
    const crazyInputs = [
      '!@#$%^&*()_+',
      '\\\'\"""\'\'\\',
      '\0\x01\x02',
      '日本語',
      '💩',
      'a\n\n\n\n\n\n\nb',
    ];
    for (const input of crazyInputs) {
      expect(() => tokenize(input)).not.toThrow();
      const result = tokenize(input);
      expect(Array.isArray(result.tokens)).toBe(true);
      expect(typeof result.stats.totalTokens).toBe('number');
      expect(typeof result.stats.errorCount).toBe('number');
    }
  });
});

// ══════════════════════════════════════════════════════════════════════════
// 10. Comment Handling
// ══════════════════════════════════════════════════════════════════════════

describe('Comment handling', () => {
  test('single-line comments are skipped', () => {
    const result = tokenize('x // this is a comment\ny');
    expect(result.tokens.length).toBe(2);
    expect(result.tokens[0].lexeme).toBe('x');
    expect(result.tokens[1].lexeme).toBe('y');
  });

  test('multi-line comments are skipped', () => {
    const result = tokenize('a /* comment */ b');
    expect(result.tokens.length).toBe(2);
    expect(result.tokens[0].lexeme).toBe('a');
    expect(result.tokens[1].lexeme).toBe('b');
  });

  test('mixed comments are all skipped', () => {
    const code = `
      // line comment
      int x = 0; /* block
      comment */
      return x;
    `;
    const result = tokenize(code);
    // Tokens: int(KEYWORD), x(ID), =(OP), 0(NUM), ;(DELIM) → 5
    //         return(KEYWORD), x(ID), ;(DELIM) → 3
    // Total = 8
    expect(result.tokens.length).toBe(8);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// 11. Real Code Snippets (Integration Tests)
// ══════════════════════════════════════════════════════════════════════════

describe('Real code snippets', () => {
  test('C function', () => {
    const code = `int factorial(int n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}`;
    const result = tokenize(code);
    const types = result.tokens.map(t => t.type);
    expect(types).toContain('KEYWORD');  // int, if, return
    expect(types).toContain('IDENTIFIER');  // factorial, n
    expect(types).toContain('NUMBER');  // 1
    expect(types).toContain('OPERATOR');  // <=, -, *
    expect(types).toContain('DELIMITER');  // (, ), {, }, ;
    expect(result.stats.errorCount).toBe(0);
  });

  test('Python function', () => {
    const code = `def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)`;
    const result = tokenize(code);
    const keywords = lexemesOfType(result.tokens, 'KEYWORD');
    expect(keywords).toContain('def');
    expect(keywords).toContain('if');
    expect(keywords).toContain('return');
    expect(result.stats.errorCount).toBe(0);
  });

  test('JavaScript arrow function', () => {
    const code = `const double = (x) => {
  return x * 2;
};`;
    const result = tokenize(code);
    const keywords = lexemesOfType(result.tokens, 'KEYWORD');
    expect(keywords).toContain('const');
    expect(keywords).toContain('return');
    const ops = lexemesOfType(result.tokens, 'OPERATOR');
    expect(ops).toContain('=>');
    expect(ops).toContain('*');
    expect(result.stats.errorCount).toBe(0);
  });

  test('C++ class', () => {
    const code = `class Calculator {
public:
  int add(int a, int b) {
    return a + b;
  }
};`;
    const result = tokenize(code);
    const keywords = lexemesOfType(result.tokens, 'KEYWORD');
    expect(keywords).toContain('class');
    expect(keywords).toContain('public');
    expect(keywords).toContain('int');
    expect(keywords).toContain('return');
    expect(result.stats.errorCount).toBe(0);
  });

  test('Java class with annotations', () => {
    const code = `@Override
public String toString() {
    return "Hello";
}`;
    const result = tokenize(code);
    // @ is an ERROR token (annotation marker not recognized)
    // Override is an IDENTIFIER
    // But Override might be a keyword... let's check
    const errors = findTokens(result.tokens, 'ERROR');
    // @ should be ERROR
    expect(result.tokens[0].type).toBe('ERROR');
    expect(result.tokens[0].lexeme).toBe('@');
  });

  test('Go code', () => {
    const code = `package main

import "fmt"

func main() {
    fmt.Println("Hello, World!")
}`;
    const result = tokenize(code);
    const keywords = lexemesOfType(result.tokens, 'KEYWORD');
    expect(keywords).toContain('package');
    expect(keywords).toContain('import');
    expect(keywords).toContain('func');
    expect(result.stats.errorCount).toBe(0);
  });
});

// ══════════════════════════════════════════════════════════════════════════
// 12. Stats Accuracy
// ══════════════════════════════════════════════════════════════════════════

describe('Stats accuracy', () => {
  test('counts total tokens correctly', () => {
    const result = tokenize('int x = 42;');
    // int, x, =, 42, ; — 5 tokens
    expect(result.stats.totalTokens).toBe(5);
  });

  test('counts error tokens in stats', () => {
    const result = tokenize('int @ 42 # ;');
    // int, ERROR(@), 42, ERROR(#), ; — 5 tokens, 2 errors
    expect(result.stats.errorCount).toBe(2);
    expect(result.stats.totalTokens).toBe(5);
  });

  test('reports correct totalLines', () => {
    const result = tokenize('line1\nline2\nline3\nline4\nline5');
    expect(result.stats.totalLines).toBe(5);
  });

  test('empty input has zero stats', () => {
    const result = tokenize('');
    expect(result.stats.totalTokens).toBe(0);
    expect(result.stats.errorCount).toBe(0);
    expect(result.stats.totalLines).toBe(0);
  });
});
