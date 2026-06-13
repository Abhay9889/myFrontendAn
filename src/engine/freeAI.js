/**
 * Free AI Analysis Engine
 * Uses Groq API (free tier) with Llama 3.3 70B for accurate code analysis.
 * Falls back to local analysis engine on failure.
 */

// Groq free tier API key — replace with your own if needed
const GROQ_API_KEY = 'gsk_placeholder_replace_with_your_groq_api_key';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.3-70b-versatile';

/**
 * Build the analysis prompt for the AI model — enhanced with syntax checking,
 * code validation, optimized code generation, and tutor content
 */
function buildPrompt(code, language) {
  return `You are an expert code analyzer. Analyze the following ${language} code and provide a detailed JSON response.

IMPORTANT RULES:
1. First CHECK SYNTAX: Verify if the code has any syntax errors for ${language}. Report them.
2. Check for LOGICAL ERRORS: undefined variables, unreachable code, type mismatches, etc.
3. Compute TIME and SPACE COMPLEXITY for each function.
4. Generate an OPTIMIZED VERSION of the code.
5. Generate TUTOR content: explain concepts, scope, and suggest learning questions.

CODE:
\`\`\`${language}
${code}
\`\`\`

Respond ONLY with valid JSON in this exact format (no markdown, no extra text):
{
  "syntaxValid": true,
  "syntaxErrors": [
    {
      "line": 5,
      "message": "Missing semicolon",
      "severity": "error"
    }
  ],
  "codeErrors": [
    {
      "line": 10,
      "type": "logic|runtime|undefined|unreachable",
      "message": "Description of the error",
      "severity": "error|warning"
    }
  ],
  "explanation": "A clear, detailed explanation of what this code does, broken into paragraphs",
  "functions": [
    {
      "name": "function_name",
      "description": "What this function does",
      "complexity": "O(n)",
      "spaceComplexity": "O(1)",
      "lines": "1-10"
    }
  ],
  "overallComplexity": {
    "time": "O(n log n)",
    "space": "O(n)",
    "reasoning": "Why this complexity"
  },
  "optimizedCode": "// The full optimized version of the code\\nfunction betterVersion() { ... }",
  "optimizationExplanation": "What was optimized and why",
  "suggestions": [
    {
      "type": "performance|readability|bestPractice|security",
      "title": "Short title",
      "description": "Detailed suggestion",
      "severity": "info|warning|critical"
    }
  ],
  "security": [
    {
      "issue": "Issue description",
      "severity": "low|medium|high|critical",
      "line": 5,
      "fix": "How to fix it"
    }
  ],
  "patterns": ["List of design patterns or coding patterns detected"],
  "summary": "A one-line summary of the code",
  "tutorContent": {
    "concepts": [
      {
        "name": "Concept name",
        "explanation": "Detailed explanation of this concept",
        "example": "Optional code example"
      }
    ],
    "scope": "What broader topics this code touches on, learning path suggestions",
    "questions": [
      {
        "question": "A quiz question about this code",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "correct": 0,
        "explanation": "Why this is the correct answer"
      }
    ]
  }
}`;
}

/**
 * Call the Groq API for free AI analysis
 */
async function callGroqAPI(code, language) {
  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: 'You are an expert code analyzer. You analyze code and return structured JSON responses. Always respond with valid JSON only. Check syntax, validate correctness, compute complexity, and generate optimized versions.',
        },
        {
          role: 'user',
          content: buildPrompt(code, language),
        },
      ],
      temperature: 0.3,
      max_tokens: 4096,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData?.error?.message || `Groq API error: ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('Empty response from AI model');
  }

  return JSON.parse(content);
}

/**
 * Map the AI response to our internal analysis result format
 */
function mapAIResultToAnalysis(aiResult, code, language) {
  const lines = code.split('\n');

  return {
    // Overview
    overview: {
      summary: aiResult.summary || 'AI-powered analysis complete',
      explanation: aiResult.explanation || 'No explanation available',
      language: language,
      lineCount: lines.length,
      functionCount: aiResult.functions?.length || 0,
      patterns: aiResult.patterns || [],
      syntaxValid: aiResult.syntaxValid !== false,
      syntaxErrors: aiResult.syntaxErrors || [],
      codeErrors: aiResult.codeErrors || [],
    },

    // Functions detected
    functions: (aiResult.functions || []).map((fn, i) => ({
      name: fn.name,
      description: fn.description,
      complexity: fn.complexity || 'O(?)',
      spaceComplexity: fn.spaceComplexity || 'O(1)',
      startLine: parseInt(fn.lines?.split('-')[0]) || (i * 10 + 1),
      endLine: parseInt(fn.lines?.split('-')[1]) || (i * 10 + 10),
      params: [],
    })),

    // Complexity
    complexity: {
      overall: {
        time: aiResult.overallComplexity?.time || 'O(?)',
        space: aiResult.overallComplexity?.space || 'O(1)',
        reasoning: aiResult.overallComplexity?.reasoning || '',
      },
      functions: (aiResult.functions || []).map((fn) => ({
        name: fn.name,
        time: fn.complexity || 'O(?)',
        space: fn.spaceComplexity || 'O(1)',
      })),
    },

    // Suggestions / Optimizations
    suggestions: (aiResult.suggestions || []).map((s, i) => ({
      id: i + 1,
      type: s.type || 'bestPractice',
      title: s.title,
      description: s.description,
      severity: s.severity || 'info',
    })),

    // Optimized code from AI
    optimizations: (aiResult.suggestions || []).map((s, i) => ({
      id: i + 1,
      type: s.type || 'bestPractice',
      title: s.title,
      description: s.description,
      severity: s.severity || 'info',
      category: s.type === 'performance' ? 'Performance' : s.type === 'readability' ? 'Readability' : s.type === 'security' ? 'Architecture' : 'General',
      impact: s.severity === 'critical' ? 'high' : s.severity === 'warning' ? 'medium' : 'low',
      suggestion: s.description,
    })),

    // AI optimized code
    optimizedCode: aiResult.optimizedCode || null,
    optimizationExplanation: aiResult.optimizationExplanation || null,

    // Security
    security: {
      issues: (aiResult.security || []).map((s, i) => ({
        id: i + 1,
        issue: s.issue,
        severity: s.severity || 'low',
        line: s.line || 0,
        fix: s.fix || '',
      })),
      score: aiResult.security?.length === 0 ? 100 : Math.max(0, 100 - (aiResult.security?.length || 0) * 15),
    },

    // Flowchart (basic structure from functions)
    flowchart: {
      nodes: (aiResult.functions || []).map((fn, i) => ({
        id: `fn-${i}`,
        type: 'function',
        label: fn.name,
        description: fn.description,
      })),
      edges: (aiResult.functions || []).slice(0, -1).map((_, i) => ({
        source: `fn-${i}`,
        target: `fn-${i + 1}`,
      })),
    },

    // Execution (simplified)
    execution: {
      steps: lines.slice(0, 20).map((line, i) => ({
        line: i + 1,
        content: line,
        action: 'execute',
      })),
    },

    // Dependencies
    dependencies: {
      modules: [],
      external: [],
    },

    // AST (simplified)
    ast: {
      type: 'Program',
      body: [],
    },

    // AI Analysis metadata
    aiAnalysis: {
      model: MODEL,
      provider: 'Groq (Free)',
      powered: true,
    },

    // Tutor content — enhanced with AI data
    tutor: {
      summary: aiResult.explanation || '',
      explanation: aiResult.explanation || '',
      concepts: (aiResult.tutorContent?.concepts || aiResult.patterns || []).map((c, i) => {
        if (typeof c === 'string') {
          return { name: c, explanation: `This code uses the ${c} pattern.`, example: '' };
        }
        return c;
      }),
      scope: aiResult.tutorContent?.scope || '',
      lineByLine: lines.map((line, i) => ({
        line: i + 1,
        code: line,
        explanation: line.trim() ? `Line ${i + 1}: ${line.trim().substring(0, 50)}` : 'Empty line',
      })),
      quiz: aiResult.tutorContent?.questions || [],
    },
  };
}

/**
 * Main analysis function — calls Groq free API
 * Falls back to returning a basic result on error
 */
export async function analyzeFree(code, language) {
  try {
    const aiResult = await callGroqAPI(code, language);
    return mapAIResultToAnalysis(aiResult, code, language);
  } catch (error) {
    console.warn('Free AI analysis failed:', error.message);
    throw error; // Let caller handle fallback
  }
}

/**
 * Check if the free AI service is available
 */
export function isFreeAIConfigured() {
  return GROQ_API_KEY && GROQ_API_KEY !== 'gsk_placeholder_replace_with_your_groq_api_key';
}

export default { analyzeFree, isFreeAIConfigured };
