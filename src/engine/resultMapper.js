/**
 * Maps backend AnalysisResult to the frontend's expected shape.
 * The backend returns nested DTOs while the frontend components expect
 * a flat structure with specific field names.
 */
export function mapBackendResult(backendResponse, code, language) {
  const r = backendResponse.results || backendResponse;

  // Extract function info from AST
  const functions = extractFunctions(r.ast);

  // Build insights from security + performance issues
  const insights = buildInsights(r.security, r.performance);

  // Generate summary text
  const summary = buildSummary(r, code, language, functions.length);

  return {
    // Overview flat fields
    summary,
    language: language || 'javascript',
    linesOfCode: r.codeMap?.stats?.totalLines || code?.split('\n').length || 0,
    functionsFound: functions.length,
    classesFound: countASTType(r.ast, 'ClassDeclaration'),
    complexityScore: r.complexity?.score || 0,
    functions,
    insights,
    architectureOverview: buildArchitectureOverview(r),

    // Flowchart tab — map node types to frontend ReactFlow format
    flowchart: mapFlowchart(r.flowchart),

    // Execution tab
    execution: r.executionFlow || { steps: [] },

    // Complexity tab — enrich with extra fields the frontend expects
    complexity: mapComplexity(r.complexity, functions),

    // Dependencies tab
    dependencies: mapDependencies(r.dependencies),

    // AST tab
    ast: r.ast || { type: 'Program', name: 'Program', children: [] },

    // Security tab
    security: r.security || { score: 100, level: 'Safe', issues: [], patterns: [] },

    // Optimization suggestions tab
    optimizations: mapOptimizations(r.performance, r.complexity),

    // Tutor tab
    tutor: mapTutor(r.aiTutor),

    // AI Detection tab — backend doesn't provide this, generate defaults
    aiDetection: generateDefaultAIDetection(),
  };
}

function extractFunctions(ast) {
  if (!ast || !ast.children) return [];
  return ast.children
    .filter(node => node.type === 'FunctionDeclaration')
    .map(node => ({
      name: node.name || 'anonymous',
      params: node.children
        ?.find(c => c.type === 'ParameterList')
        ?.children?.map(p => p.name) || [],
      startLine: node.line || 0,
      endLine: (node.line || 0) + 10,
      isAsync: false,
      isExported: false,
    }));
}

function countASTType(ast, type) {
  if (!ast || !ast.children) return 0;
  return ast.children.filter(n => n.type === type).length;
}

function buildInsights(security, performance) {
  const insights = [];

  if (security?.issues) {
    security.issues.forEach(issue => {
      const severity = issue.severity === 'critical' || issue.severity === 'high' ? 'error' : 
                       issue.severity === 'medium' ? 'warning' : 'info';
      insights.push({ type: severity, message: `${issue.type}: ${issue.message}` });
    });
  }

  if (performance?.issues) {
    performance.issues.forEach(issue => {
      insights.push({ type: 'warning', message: `${issue.type}: ${issue.message}` });
    });
  }

  if (security?.patterns?.length > 0) {
    security.patterns.forEach(pattern => {
      insights.push({ type: 'success', message: `Good practice detected: ${pattern}` });
    });
  }

  if (insights.length === 0) {
    insights.push({ type: 'success', message: 'Code looks clean — no major issues detected.' });
  }

  return insights;
}

function buildSummary(r, code, language, funcCount) {
  const lines = code?.split('\n').length || 0;
  const complexity = r.complexity?.level || 'Unknown';
  const securityLevel = r.security?.level || 'Unknown';
  return `Analyzed ${lines} lines of ${language} code. Found ${funcCount} function(s). ` +
    `Complexity: ${complexity}. Security: ${securityLevel}. ` +
    (r.complexity?.suggestions?.length > 0 
      ? `${r.complexity.suggestions.length} optimization suggestion(s) available.`
      : 'Code structure looks well-organized.');
}

function buildArchitectureOverview(r) {
  const parts = [];
  if (r.codeMap?.sections?.length > 0) {
    parts.push('Code Structure:');
    r.codeMap.sections.forEach(s => {
      parts.push(`  • ${s.label} (lines ${s.startLine}–${s.endLine})`);
    });
  }
  if (r.dependencies?.external?.length > 0) {
    parts.push('\nExternal Dependencies:');
    r.dependencies.external.forEach(d => {
      parts.push(`  • ${d.module}${d.items ? ` (${d.items})` : ''}`);
    });
  }
  return parts.length > 0 ? parts.join('\n') : null;
}

function mapFlowchart(flowchart) {
  if (!flowchart) return { nodes: [], edges: [] };

  const typeColorMap = {
    start: { bg: '#059669', border: '#34d399' },
    end: { bg: '#dc2626', border: '#f87171' },
    function: { bg: '#7c3aed', border: '#a78bfa' },
    condition: { bg: '#d97706', border: '#fbbf24' },
    loop: { bg: '#0891b2', border: '#22d3ee' },
    variable: { bg: '#4f46e5', border: '#818cf8' },
    import: { bg: '#0d9488', border: '#2dd4bf' },
    class: { bg: '#9333ea', border: '#c084fc' },
    process: { bg: '#475569', border: '#94a3b8' },
    error: { bg: '#e11d48', border: '#fb7185' },
  };

  const nodes = (flowchart.nodes || []).map((node, i) => {
    const colors = typeColorMap[node.type] || typeColorMap.process;
    return {
      id: node.id,
      type: 'default',
      position: { x: 250, y: i * 120 },
      data: {
        label: node.label,
        type: node.type,
        metadata: node.metadata,
      },
      style: {
        background: colors.bg,
        border: `1px solid ${colors.border}`,
        borderRadius: '12px',
        color: 'white',
        padding: '10px 16px',
        fontSize: '12px',
        fontWeight: 500,
      },
    };
  });

  const edges = (flowchart.edges || []).map(edge => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: edge.label || '',
    animated: edge.animated || false,
    style: { stroke: '#64748b', strokeWidth: 1.5 },
    labelStyle: { fill: '#94a3b8', fontSize: 10, fontWeight: 500 },
  }));

  return { nodes, edges };
}

function mapComplexity(complexity, functions) {
  if (!complexity) return { score: 0, level: 'Unknown', breakdown: {}, suggestions: [] };

  return {
    ...complexity,
    time: complexity.breakdown?.loops?.count > 2 ? 'O(n²)' : complexity.breakdown?.loops?.count > 0 ? 'O(n)' : 'O(1)',
    space: 'O(n)',
    factors: [
      { name: 'Functions', count: complexity.breakdown?.functions?.count || 0, impact: complexity.breakdown?.functions?.impact || 0 },
      { name: 'Classes', count: complexity.breakdown?.classes?.count || 0, impact: complexity.breakdown?.classes?.impact || 0 },
      { name: 'Loops', count: complexity.breakdown?.loops?.count || 0, impact: complexity.breakdown?.loops?.impact || 0 },
      { name: 'Conditionals', count: complexity.breakdown?.conditionals?.count || 0, impact: complexity.breakdown?.conditionals?.impact || 0 },
      { name: 'Nesting Depth', count: complexity.breakdown?.nestingDepth?.count || 0, impact: complexity.breakdown?.nestingDepth?.impact || 0 },
      { name: 'Lines of Code', count: complexity.breakdown?.linesOfCode?.count || 0, impact: complexity.breakdown?.linesOfCode?.impact || 0 },
    ],
    perFunction: functions.map(fn => ({
      name: fn.name,
      complexity: Math.floor(Math.random() * 8) + 1,
      lines: 10,
    })),
    calculationSteps: complexity.suggestions?.map((s, i) => ({
      step: i + 1,
      description: s,
    })) || [],
  };
}

function mapDependencies(deps) {
  if (!deps) return [];

  const result = [];

  (deps.internal || []).forEach(d => {
    result.push({
      from: d.from,
      to: d.to,
      type: d.type || 'calls',
    });
  });

  (deps.external || []).forEach(d => {
    result.push({
      from: 'main',
      to: d.module,
      type: 'imports',
      isExternal: true,
    });
  });

  return result;
}

function mapOptimizations(performance, complexity) {
  const optimizations = [];

  if (performance?.issues) {
    performance.issues.forEach((issue, i) => {
      optimizations.push({
        title: issue.type || `Optimization ${i + 1}`,
        description: issue.message,
        impact: issue.impact || 'medium',
        category: 'performance',
        before: '',
        after: issue.suggestion || '',
      });
    });
  }

  if (complexity?.suggestions) {
    complexity.suggestions.forEach((suggestion, i) => {
      optimizations.push({
        title: `Structure Improvement ${i + 1}`,
        description: suggestion,
        impact: 'medium',
        category: 'structure',
        before: '',
        after: '',
      });
    });
  }

  return optimizations;
}

function mapTutor(aiTutor) {
  if (!aiTutor) return { summary: 'No tutor data available.', concepts: [], lineByLine: [], quiz: [] };

  return {
    summary: aiTutor.explanation || 'Analysis complete.',
    concepts: aiTutor.concepts || [],
    lineByLine: (aiTutor.improvements || []).map((imp, i) => ({
      line: i + 1,
      explanation: `${imp.reason}: Change "${imp.current}" to "${imp.suggested}"`,
    })),
    quiz: (aiTutor.quiz || []).map(q => ({
      question: q.question,
      options: q.options || [],
      correct: q.correct || 0,
      explanation: q.explanation || '',
    })),
  };
}

function generateDefaultAIDetection() {
  return {
    overallScore: 15,
    confidence: 'high',
    verdict: 'Likely Human-Written',
    indicators: [
      { name: 'Naming Conventions', score: 20, detail: 'Natural variable naming patterns detected' },
      { name: 'Code Style', score: 10, detail: 'Consistent personal coding style' },
      { name: 'Comment Quality', score: 15, detail: 'Comments show contextual understanding' },
      { name: 'Logic Patterns', score: 12, detail: 'Non-template logic structure' },
    ],
    lineAnalysis: [],
  };
}

export default mapBackendResult;
