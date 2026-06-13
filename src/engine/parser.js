// ============================================================================
// parser.js — Multi-language source code parser using regex-based analysis
// Supports: JavaScript, TypeScript, Python, Java, C++, C#, Go, PHP, Rust,
//           Kotlin, Swift
// ============================================================================

/**
 * Language detection patterns — ordered by specificity
 */
const LANGUAGE_SIGNATURES = [
  { lang: 'rust',       patterns: [/fn\s+\w+\s*\(/, /let\s+mut\s/, /impl\s+\w+/, /use\s+std::/, /println!\s*\(/, /pub\s+fn\s/, /#\[derive/] },
  { lang: 'kotlin',     patterns: [/fun\s+\w+\s*\(/, /val\s+\w+\s*[:=]/, /var\s+\w+\s*[:=]/, /println\s*\(/, /class\s+\w+\s*\(/, /override\s+fun/] },
  { lang: 'swift',      patterns: [/func\s+\w+\s*\(/, /var\s+\w+\s*:\s*\w+/, /let\s+\w+\s*:\s*\w+/, /import\s+Foundation/, /guard\s+let/, /struct\s+\w+/] },
  { lang: 'go',         patterns: [/func\s+\w+\s*\(/, /package\s+\w+/, /import\s*\(/, /fmt\.Print/, /:=/, /func\s*\(\w+\s+\*?\w+\)/] },
  { lang: 'typescript', patterns: [/:\s*(string|number|boolean|void|any)\b/, /interface\s+\w+/, /type\s+\w+\s*=/, /<\w+>/, /as\s+\w+/, /import\s+.*from\s+['"]/, /export\s+(default|const|function|class|interface|type)/] },
  { lang: 'python',     patterns: [/def\s+\w+\s*\(/, /class\s+\w+[\s(:]/, /import\s+\w+/, /from\s+\w+\s+import/, /if\s+__name__\s*==/, /print\s*\(/, /self\./] },
  { lang: 'java',       patterns: [/public\s+class\s+\w+/, /public\s+static\s+void\s+main/, /System\.out\.print/, /private\s+\w+\s+\w+/, /import\s+java\./, /@Override/] },
  { lang: 'csharp',     patterns: [/using\s+System/, /namespace\s+\w+/, /Console\.Write/, /public\s+class\s+\w+/, /\[Serializable\]/, /async\s+Task/] },
  { lang: 'cpp',        patterns: [/#include\s*</, /std::/, /cout\s*<</, /int\s+main\s*\(/, /using\s+namespace\s+std/, /nullptr/, /template\s*</] },
  { lang: 'php',        patterns: [/<\?php/, /\$\w+\s*=/, /function\s+\w+\s*\(/, /echo\s+/, /->/, /namespace\s+\w+\\/, /use\s+\w+\\\w+/] },
  { lang: 'javascript', patterns: [/function\s+\w+\s*\(/, /const\s+\w+\s*=/, /let\s+\w+\s*=/, /var\s+\w+\s*=/, /=>\s*{?/, /require\s*\(/, /console\.log/, /document\./, /module\.exports/] },
];

/**
 * Detect the programming language from source code
 */
export function detectLanguage(code) {
  if (!code || typeof code !== 'string') return 'javascript';
  
  let bestMatch = { lang: 'javascript', score: 0 };
  
  for (const sig of LANGUAGE_SIGNATURES) {
    let score = 0;
    for (const pat of sig.patterns) {
      if (pat.test(code)) score++;
    }
    if (score > bestMatch.score) {
      bestMatch = { lang: sig.lang, score };
    }
  }
  
  return bestMatch.lang;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Strip strings and comments from code so regexes don't match inside them.
 * Returns the sanitized code (same line count) for structural matching.
 */
function stripStringsAndComments(code) {
  // Remove block comments
  let cleaned = code.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  // Remove single-line comments (// and #)
  cleaned = cleaned.replace(/\/\/.*$/gm, (m) => ' '.repeat(m.length));
  cleaned = cleaned.replace(/#(?!include|define|pragma|import|if|else|endif).*$/gm, (m) => ' '.repeat(m.length));
  // Remove string literals (keep length to preserve positions)
  cleaned = cleaned.replace(/(["'`])(?:(?!\1|\\).|\\.)*?\1/g, (m) => '"' + ' '.repeat(Math.max(0, m.length - 2)) + '"');
  // Remove template literals
  cleaned = cleaned.replace(/`[^`]*`/g, (m) => '`' + ' '.repeat(Math.max(0, m.length - 2)) + '`');
  return cleaned;
}

/**
 * Find the matching closing brace for a given opening brace position
 */
function findMatchingBrace(code, startPos) {
  let depth = 0;
  for (let i = startPos; i < code.length; i++) {
    if (code[i] === '{') depth++;
    else if (code[i] === '}') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return code.length - 1;
}

/**
 * Count the line number at a given character position
 */
function lineAt(code, pos) {
  return code.substring(0, pos).split('\n').length;
}

/**
 * Extract the body block starting from a position (finds { ... })
 */
function extractBody(code, fromPos) {
  const braceIdx = code.indexOf('{', fromPos);
  if (braceIdx === -1) return { body: '', startLine: lineAt(code, fromPos), endLine: lineAt(code, fromPos) };
  const endIdx = findMatchingBrace(code, braceIdx);
  return {
    body: code.substring(braceIdx + 1, endIdx),
    startLine: lineAt(code, braceIdx),
    endLine: lineAt(code, endIdx)
  };
}

// ── Function Extraction ─────────────────────────────────────────────────────

const FUNCTION_PATTERNS = {
  javascript: [
    // function declaration
    /(?:export\s+(?:default\s+)?)?(?:async\s+)?function\s*(\*?)\s*(\w+)\s*\(([^)]*)\)/g,
    // arrow / const fn
    /(?:export\s+)?(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s+)?(?:\(([^)]*)\)|(\w+))\s*=>/g,
    // method in object/class
    /(?:async\s+)?(\w+)\s*\(([^)]*)\)\s*{/g,
  ],
  typescript: [
    /(?:export\s+(?:default\s+)?)?(?:async\s+)?function\s*(\*?)\s*(\w+)\s*(?:<[^>]*>)?\s*\(([^)]*)\)/g,
    /(?:export\s+)?(?:const|let|var)\s+(\w+)\s*(?::\s*[^=]+)?\s*=\s*(?:async\s+)?(?:\(([^)]*)\)|(\w+))\s*=>/g,
    /(?:async\s+)?(\w+)\s*(?:<[^>]*>)?\s*\(([^)]*)\)\s*(?::\s*\w+[^{]*)?\s*{/g,
  ],
  python: [
    /(?:async\s+)?def\s+(\w+)\s*\(([^)]*)\)\s*(?:->[\s\w\[\],.|]*)?:/g,
  ],
  java: [
    /(?:(?:public|private|protected|static|final|abstract|synchronized|native)\s+)*(?:\w+(?:<[^>]*>)?)\s+(\w+)\s*\(([^)]*)\)\s*(?:throws\s+[\w,\s]+)?\s*{/g,
  ],
  cpp: [
    /(?:(?:virtual|static|inline|explicit|constexpr|const|unsigned|signed)\s+)*(?:\w+(?:::\w+)*(?:<[^>]*>)?[\s*&]*)\s+(\w+)\s*\(([^)]*)\)\s*(?:const)?\s*(?:override)?\s*(?:noexcept)?\s*{/g,
  ],
  csharp: [
    /(?:(?:public|private|protected|internal|static|virtual|override|abstract|async|sealed)\s+)*(?:\w+(?:<[^>]*>)?)\s+(\w+)\s*\(([^)]*)\)\s*{/g,
  ],
  go: [
    /func\s+(?:\(\w+\s+\*?\w+\)\s+)?(\w+)\s*\(([^)]*)\)\s*(?:\(?\s*[\w*,\s]*\)?)?\s*{/g,
  ],
  php: [
    /(?:(?:public|private|protected|static|final|abstract)\s+)*function\s+(\w+)\s*\(([^)]*)\)\s*(?::\s*\??\w+)?\s*{/g,
  ],
  rust: [
    /(?:pub\s+)?(?:async\s+)?fn\s+(\w+)\s*(?:<[^>]*>)?\s*\(([^)]*)\)\s*(?:->\s*[\w<>&\[\]]+)?\s*{/g,
  ],
  kotlin: [
    /(?:(?:public|private|protected|internal|open|override|suspend|inline)\s+)*fun\s+(?:<[^>]*>\s+)?(\w+)\s*\(([^)]*)\)\s*(?::\s*[\w<>?]+)?\s*{/g,
  ],
  swift: [
    /(?:(?:public|private|internal|open|fileprivate|static|class|override|mutating)\s+)*func\s+(\w+)\s*(?:<[^>]*>)?\s*\(([^)]*)\)\s*(?:->\s*[\w<>?\[\]]+)?\s*{/g,
  ],
};

function extractFunctions(code, lang) {
  const functions = [];
  const cleaned = stripStringsAndComments(code);
  
  // Get patterns for the language, fallback to javascript
  const patterns = FUNCTION_PATTERNS[lang] || FUNCTION_PATTERNS.javascript;
  const seen = new Set();
  
  for (const pat of patterns) {
    const regex = new RegExp(pat.source, pat.flags);
    let match;
    while ((match = regex.exec(cleaned)) !== null) {
      // Figure out function name from the match groups
      let name, params;
      
      if (lang === 'python') {
        name = match[1];
        params = match[2] || '';
      } else if (lang === 'javascript' || lang === 'typescript') {
        // For function declarations: group 2 is name, group 3 is params
        // For arrow functions: group 1 is name, group 2 is params
        if (match[0].includes('function')) {
          name = match[2] || match[1];
          params = match[3] || '';
        } else if (match[0].includes('=>')) {
          name = match[1];
          params = match[2] || match[3] || '';
        } else {
          name = match[1];
          params = match[2] || '';
        }
      } else {
        // For other languages, usually group 1 is name, group 2 is params
        name = match[1];
        params = match[2] || '';
      }
      
      if (!name || seen.has(name) || /^(if|else|for|while|switch|catch|return|new|class|do)$/.test(name)) continue;
      seen.add(name);
      
      const startLine = lineAt(code, match.index);
      const bodyInfo = extractBody(code, match.index);
      
      // Parse parameters
      const paramList = params
        .split(',')
        .map(p => p.trim())
        .filter(p => p.length > 0)
        .map(p => {
          // Remove type annotations, default values for display
          const namePart = p.replace(/[:=].*$/, '').replace(/\.\.\./g, '').trim();
          return namePart.split(/\s+/).pop() || p;
        });
      
      functions.push({
        name,
        params: paramList,
        startLine,
        endLine: bodyInfo.endLine || startLine + 1,
        body: bodyInfo.body.trim().substring(0, 500), // cap for memory
        isAsync: /async/.test(match[0]),
        isGenerator: /\*/.test(match[0]),
        isExported: /export/.test(match[0]),
      });
    }
  }
  
  return functions;
}

// ── Class Extraction ────────────────────────────────────────────────────────

const CLASS_PATTERNS = {
  javascript:  /(?:export\s+(?:default\s+)?)?class\s+(\w+)(?:\s+extends\s+(\w+))?\s*{/g,
  typescript:  /(?:export\s+(?:default\s+)?)?(?:abstract\s+)?class\s+(\w+)(?:<[^>]*>)?(?:\s+extends\s+(\w+)(?:<[^>]*>)?)?(?:\s+implements\s+([\w,\s<>]+))?\s*{/g,
  python:      /class\s+(\w+)(?:\s*\(([^)]*)\))?\s*:/g,
  java:        /(?:(?:public|private|protected|abstract|final|static)\s+)*class\s+(\w+)(?:<[^>]*>)?(?:\s+extends\s+(\w+))?(?:\s+implements\s+([\w,\s<>]+))?\s*{/g,
  cpp:         /class\s+(\w+)(?:\s*:\s*(?:public|private|protected)\s+(\w+))?\s*{/g,
  csharp:      /(?:(?:public|private|protected|internal|abstract|sealed|static|partial)\s+)*class\s+(\w+)(?:<[^>]*>)?(?:\s*:\s*([\w,\s<>]+))?\s*{/g,
  go:          /type\s+(\w+)\s+struct\s*{/g,
  php:         /(?:(?:abstract|final)\s+)?class\s+(\w+)(?:\s+extends\s+(\w+))?(?:\s+implements\s+([\w,\s\\]+))?\s*{/g,
  rust:        /(?:pub\s+)?struct\s+(\w+)(?:<[^>]*>)?\s*{/g,
  kotlin:      /(?:(?:public|private|protected|internal|open|abstract|data|sealed|inner)\s+)*class\s+(\w+)(?:<[^>]*>)?(?:\s*\([^)]*\))?(?:\s*:\s*([\w,\s<>()]+))?\s*{/g,
  swift:       /(?:(?:public|private|internal|open|fileprivate|final)\s+)?class\s+(\w+)(?:<[^>]*>)?(?:\s*:\s*([\w,\s<>]+))?\s*{/g,
};

function extractClasses(code, lang) {
  const classes = [];
  const cleaned = stripStringsAndComments(code);
  const pattern = CLASS_PATTERNS[lang] || CLASS_PATTERNS.javascript;
  const regex = new RegExp(pattern.source, pattern.flags);
  let match;
  
  while ((match = regex.exec(cleaned)) !== null) {
    const name = match[1];
    const superClass = match[2] || null;
    const startLine = lineAt(code, match.index);
    const bodyInfo = extractBody(code, match.index);
    
    // Extract methods from class body
    const methods = [];
    const props = [];
    
    if (bodyInfo.body) {
      // Methods
      const methodPatterns = [
        /(?:(?:public|private|protected|static|async|abstract|override|open|mutating)\s+)*(?:(?:get|set)\s+)?(\w+)\s*\(([^)]*)\)/g,
        /def\s+(\w+)\s*\(([^)]*)\)/g, // Python methods
        /fn\s+(\w+)\s*\(([^)]*)\)/g,  // Rust impl methods
      ];
      
      for (const mp of methodPatterns) {
        const mRegex = new RegExp(mp.source, mp.flags);
        let mm;
        while ((mm = mRegex.exec(bodyInfo.body)) !== null) {
          const mName = mm[1];
          if (!/^(if|else|for|while|switch|catch|return|new|class|do|constructor|init|__init__)$/.test(mName) && !methods.find(m => m.name === mName)) {
            methods.push({
              name: mName,
              params: (mm[2] || '').split(',').map(p => p.trim()).filter(Boolean),
              isStatic: /static/.test(mm[0]),
              visibility: /private/.test(mm[0]) ? 'private' : /protected/.test(mm[0]) ? 'protected' : 'public',
            });
          }
        }
      }
      
      // Constructor
      const ctorPatterns = [
        /constructor\s*\(([^)]*)\)/,
        /__init__\s*\(([^)]*)\)/,
        /init\s*\(([^)]*)\)/,
      ];
      for (const cp of ctorPatterns) {
        const cm = bodyInfo.body.match(cp);
        if (cm) {
          methods.unshift({
            name: 'constructor',
            params: (cm[1] || '').split(',').map(p => p.trim()).filter(p => p && p !== 'self'),
            isStatic: false,
            visibility: 'public',
          });
          break;
        }
      }
      
      // Properties
      const propPatterns = [
        /(?:(?:public|private|protected|readonly|static)\s+)*(\w+)\s*(?::\s*[\w<>\[\]|?]+)?\s*(?:=\s*[^;]+)?;/g,
        /this\.(\w+)\s*=/g,
        /self\.(\w+)\s*=/g,
      ];
      
      for (const pp of propPatterns) {
        const pRegex = new RegExp(pp.source, pp.flags);
        let pm;
        while ((pm = pRegex.exec(bodyInfo.body)) !== null) {
          const pName = pm[1];
          if (!props.find(p => p.name === pName) && !/^(if|else|for|while|return)$/.test(pName)) {
            props.push({ name: pName });
          }
        }
      }
    }
    
    classes.push({
      name,
      superClass,
      methods,
      properties: props,
      startLine,
      endLine: bodyInfo.endLine,
    });
  }
  
  return classes;
}

// ── Import Extraction ───────────────────────────────────────────────────────

function extractImports(code, lang) {
  const imports = [];
  const lines = code.split('\n');
  
  const importPatterns = [
    // ES6 import
    { regex: /import\s+(?:(\w+)(?:\s*,\s*)?)?(?:\{([^}]+)\})?\s*from\s+['"]([\w./@_-]+)['"]/,
      extract: (m) => ({ module: m[3], defaultImport: m[1] || null, namedImports: m[2] ? m[2].split(',').map(s => s.trim().split(/\s+as\s+/)[0].trim()).filter(Boolean) : [], type: 'esm' }) },
    // import * as
    { regex: /import\s+\*\s+as\s+(\w+)\s+from\s+['"]([\w./@_-]+)['"]/,
      extract: (m) => ({ module: m[2], defaultImport: null, namedImports: [`* as ${m[1]}`], type: 'esm' }) },
    // require
    { regex: /(?:const|let|var)\s+(?:(\w+)|\{([^}]+)\})\s*=\s*require\s*\(['"]([\w./@_-]+)['"]\)/,
      extract: (m) => ({ module: m[3], defaultImport: m[1] || null, namedImports: m[2] ? m[2].split(',').map(s => s.trim()).filter(Boolean) : [], type: 'commonjs' }) },
    // Python import
    { regex: /^import\s+([\w.]+)(?:\s+as\s+(\w+))?/,
      extract: (m) => ({ module: m[1], defaultImport: m[2] || m[1], namedImports: [], type: 'python' }) },
    // Python from...import
    { regex: /from\s+([\w.]+)\s+import\s+(.+)/,
      extract: (m) => ({ module: m[1], defaultImport: null, namedImports: m[2].split(',').map(s => s.trim().split(/\s+as\s+/)[0].trim()).filter(Boolean), type: 'python' }) },
    // Java/Kotlin import
    { regex: /import\s+(?:static\s+)?([\w.]+(?:\.\*)?)\s*;?/,
      extract: (m) => ({ module: m[1], defaultImport: m[1].split('.').pop(), namedImports: [], type: 'java' }) },
    // C++ include
    { regex: /#include\s*[<"]([^>"]+)[>"]/,
      extract: (m) => ({ module: m[1], defaultImport: null, namedImports: [], type: 'include' }) },
    // C# using
    { regex: /using\s+(?:static\s+)?([\w.]+)\s*;/,
      extract: (m) => ({ module: m[1], defaultImport: m[1].split('.').pop(), namedImports: [], type: 'using' }) },
    // Go import
    { regex: /import\s+(?:(\w+)\s+)?"([\w./]+)"/,
      extract: (m) => ({ module: m[2], defaultImport: m[1] || m[2].split('/').pop(), namedImports: [], type: 'go' }) },
    // Rust use
    { regex: /use\s+([\w:]+(?:::\{[^}]+\})?)\s*;/,
      extract: (m) => ({ module: m[1], defaultImport: null, namedImports: [], type: 'rust' }) },
    // PHP use
    { regex: /use\s+([\w\\]+)(?:\s+as\s+(\w+))?\s*;/,
      extract: (m) => ({ module: m[1], defaultImport: m[2] || m[1].split('\\').pop(), namedImports: [], type: 'php' }) },
    // Swift import
    { regex: /import\s+(\w+)/,
      extract: (m) => ({ module: m[1], defaultImport: m[1], namedImports: [], type: 'swift' }) },
  ];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    for (const { regex, extract } of importPatterns) {
      const m = line.match(regex);
      if (m) {
        const imp = extract(m);
        imp.line = i + 1;
        imp.raw = line;
        imports.push(imp);
        break;
      }
    }
  }
  
  return imports;
}

// ── Loop Extraction ─────────────────────────────────────────────────────────

function extractLoops(code, lang) {
  const loops = [];
  const lines = code.split('\n');
  const cleaned = stripStringsAndComments(code);
  const cleanedLines = cleaned.split('\n');
  
  const loopPatterns = [
    { regex: /\bfor\s*\(/, type: 'for' },
    { regex: /\bfor\s+\w+\s+(?:in|of)\b/, type: 'for-in/of' },
    { regex: /\bfor\s+\w+(?:\s*,\s*\w+)?\s+in\s+/, type: 'for-in' },           // Python
    { regex: /\bfor\s+\w+(?:\s*,\s*\w+)?\s*:?=?\s*range\b/, type: 'for-range' }, // Go / Python range
    { regex: /\bwhile\s*[\s(]/, type: 'while' },
    { regex: /\bdo\s*{/, type: 'do-while' },
    { regex: /\.forEach\s*\(/, type: 'forEach' },
    { regex: /\.map\s*\(/, type: 'map' },
    { regex: /\.filter\s*\(/, type: 'filter' },
    { regex: /\.reduce\s*\(/, type: 'reduce' },
    { regex: /\.flatMap\s*\(/, type: 'flatMap' },
    { regex: /\.some\s*\(/, type: 'some' },
    { regex: /\.every\s*\(/, type: 'every' },
    { regex: /\.find\s*\(/, type: 'find' },
    { regex: /\bloop\s*{/, type: 'loop' },  // Rust
    { regex: /\bfor\s+\w+\s+in\s+/, type: 'for-in' }, // Rust, Swift, Kotlin
    { regex: /\brepeat\s*{/, type: 'repeat' }, // Swift
  ];
  
  for (let i = 0; i < cleanedLines.length; i++) {
    const line = cleanedLines[i];
    for (const { regex, type } of loopPatterns) {
      if (regex.test(line)) {
        // Determine nesting depth by counting open braces / indentation before this line
        let depth = 0;
        for (let j = 0; j < i; j++) {
          const opens = (cleanedLines[j].match(/{/g) || []).length;
          const closes = (cleanedLines[j].match(/}/g) || []).length;
          depth += opens - closes;
        }
        
        loops.push({
          type,
          line: i + 1,
          code: lines[i].trim(),
          depth: Math.max(0, depth),
        });
        break; // one match per line
      }
    }
  }
  
  return loops;
}

// ── Conditional Extraction ──────────────────────────────────────────────────

function extractConditionals(code, lang) {
  const conditionals = [];
  const lines = code.split('\n');
  const cleaned = stripStringsAndComments(code);
  const cleanedLines = cleaned.split('\n');
  
  const condPatterns = [
    { regex: /\bif\s*[\s(]/, type: 'if' },
    { regex: /\belse\s+if\s*[\s(]/, type: 'else-if' },
    { regex: /\belif\s+/, type: 'else-if' },  // Python
    { regex: /\belse\s*[{:]/, type: 'else' },
    { regex: /\belse\s*$/, type: 'else' },
    { regex: /\bswitch\s*[\s(]/, type: 'switch' },
    { regex: /\bcase\s+/, type: 'case' },
    { regex: /\bdefault\s*:/, type: 'default' },
    { regex: /\bmatch\s+\w+\s*{/, type: 'match' },  // Rust
    { regex: /\bwhen\s*[\s(]/, type: 'when' },        // Kotlin
    { regex: /\bguard\s+/, type: 'guard' },            // Swift
    { regex: /\?.*:/, type: 'ternary' },
  ];
  
  for (let i = 0; i < cleanedLines.length; i++) {
    const line = cleanedLines[i];
    for (const { regex, type } of condPatterns) {
      if (regex.test(line)) {
        // Skip if it's inside a string (additional safety)
        conditionals.push({
          type,
          line: i + 1,
          code: lines[i].trim(),
        });
        break;
      }
    }
  }
  
  return conditionals;
}

// ── Variable Extraction ─────────────────────────────────────────────────────

function extractVariables(code, lang) {
  const variables = [];
  const lines = code.split('\n');
  const cleaned = stripStringsAndComments(code);
  const cleanedLines = cleaned.split('\n');
  const seen = new Set();
  
  const varPatterns = [
    // JavaScript/TypeScript
    { regex: /\b(const|let|var)\s+(\w+)\s*(?::\s*[\w<>\[\]|?]+)?\s*=\s*(.+?)(?:;|$)/, extract: (m) => ({ kind: m[1], name: m[2], initialValue: m[3].trim() }) },
    // Python
    { regex: /^(\w+)\s*(?::\s*\w+)?\s*=\s*(.+)$/, extract: (m) => ({ kind: 'assignment', name: m[1], initialValue: m[2].trim() }) },
    // Java / C# / C++ typed declarations
    { regex: /\b(?:final\s+)?(?:int|long|float|double|boolean|char|String|var|auto|byte|short)\s+(\w+)\s*=\s*(.+?)(?:;|$)/, extract: (m) => ({ kind: 'typed', name: m[1], initialValue: m[2].trim() }) },
    // Go short declaration
    { regex: /(\w+)\s*:=\s*(.+)$/, extract: (m) => ({ kind: ':=', name: m[1], initialValue: m[2].trim() }) },
    // Rust let
    { regex: /let\s+(mut\s+)?(\w+)\s*(?::\s*[\w<>&\[\]]+)?\s*=\s*(.+?)(?:;|$)/, extract: (m) => ({ kind: m[1] ? 'let mut' : 'let', name: m[2], initialValue: m[3].trim() }) },
    // Kotlin val/var
    { regex: /\b(val|var)\s+(\w+)\s*(?::\s*[\w<>?]+)?\s*=\s*(.+)$/, extract: (m) => ({ kind: m[1], name: m[2], initialValue: m[3].trim() }) },
    // PHP
    { regex: /(\$\w+)\s*=\s*(.+?)(?:;|$)/, extract: (m) => ({ kind: 'php', name: m[1], initialValue: m[2].trim() }) },
  ];
  
  for (let i = 0; i < cleanedLines.length; i++) {
    const line = cleanedLines[i].trim();
    for (const { regex, extract } of varPatterns) {
      const m = line.match(regex);
      if (m) {
        const v = extract(m);
        // Skip keywords, class names, function params
        if (!seen.has(v.name) && !/^(if|else|for|while|return|class|function|import|export|from|switch|case|break|continue|def|fn|func|pub|use|const|let|var|val|true|false|null|undefined|None|nil|this|self|super)$/.test(v.name)) {
          seen.add(v.name);
          variables.push({
            ...v,
            line: i + 1,
          });
        }
        break;
      }
    }
  }
  
  return variables;
}

// ── Main Parser ─────────────────────────────────────────────────────────────

/**
 * Parse source code and extract structural information.
 *
 * @param {string} code - The source code to parse
 * @param {string} [language] - Optional language hint (auto-detected if omitted)
 * @returns {Object} Parsed code structure
 */
export function parseCode(code, language) {
  if (!code || typeof code !== 'string') {
    return {
      functions: [],
      classes: [],
      imports: [],
      loops: [],
      conditionals: [],
      variables: [],
      language: language || 'unknown',
      lines: 0,
    };
  }
  
  try {
    const lang = language || detectLanguage(code);
    const lines = code.split('\n').length;
    
    return {
      functions: extractFunctions(code, lang),
      classes: extractClasses(code, lang),
      imports: extractImports(code, lang),
      loops: extractLoops(code, lang),
      conditionals: extractConditionals(code, lang),
      variables: extractVariables(code, lang),
      language: lang,
      lines,
    };
  } catch (err) {
    console.error('[parser] Error parsing code:', err);
    return {
      functions: [],
      classes: [],
      imports: [],
      loops: [],
      conditionals: [],
      variables: [],
      language: language || 'unknown',
      lines: code.split('\n').length,
      error: err.message,
    };
  }
}

export default parseCode;
