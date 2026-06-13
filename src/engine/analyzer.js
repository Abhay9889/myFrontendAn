// ============================================================================
// analyzer.js — Full code analysis engine that produces visualization-ready data
// ============================================================================

import { parseCode, detectLanguage } from './parser.js';

// ── Helpers ──────────────────────────────────────────────────────────────────

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

// ── Summary Generator ───────────────────────────────────────────────────────

function generateSummary(parsed) {
  const { functions, classes, imports, loops, conditionals, variables, language, lines } = parsed;
  const parts = [];
  parts.push(`This ${language} code spans ${lines} line${lines === 1 ? '' : 's'}.`);
  if (functions.length > 0) parts.push(`It defines ${functions.length} function${functions.length === 1 ? '' : 's'} (${functions.slice(0, 4).map(f => f.name).join(', ')}${functions.length > 4 ? ', ...' : ''}).`);
  if (classes.length > 0) parts.push(`It contains ${classes.length} class${classes.length === 1 ? '' : 'es'} (${classes.map(c => c.name).join(', ')}).`);
  if (imports.length > 0) parts.push(`It imports from ${imports.length} module${imports.length === 1 ? '' : 's'}.`);
  if (loops.length > 0) parts.push(`There ${loops.length === 1 ? 'is' : 'are'} ${loops.length} loop${loops.length === 1 ? '' : 's'}.`);
  if (conditionals.length > 0) parts.push(`${conditionals.length} conditional branch${conditionals.length === 1 ? '' : 'es'} detected.`);
  return parts.join(' ');
}

// ── Architecture Overview ───────────────────────────────────────────────────

function generateArchitectureOverview(parsed) {
  const { functions, classes, imports } = parsed;
  const parts = [];
  if (classes.length > 0) {
    parts.push(`The code follows an object-oriented design with ${classes.length} class${classes.length === 1 ? '' : 'es'}.`);
    classes.forEach(c => {
      const methodCount = c.methods?.length ?? 0;
      parts.push(`Class "${c.name}"${c.superClass ? ` extends ${c.superClass}` : ''} has ${methodCount} method${methodCount === 1 ? '' : 's'} and ${c.properties?.length ?? 0} propert${(c.properties?.length ?? 0) === 1 ? 'y' : 'ies'}.`);
    });
  } else if (functions.length > 0) {
    parts.push(`The code follows a functional/procedural style with ${functions.length} standalone function${functions.length === 1 ? '' : 's'}.`);
    const exported = functions.filter(f => f.isExported);
    if (exported.length > 0) parts.push(`${exported.length} function${exported.length === 1 ? ' is' : 's are'} exported as part of the public API.`);
    const asyncFns = functions.filter(f => f.isAsync);
    if (asyncFns.length > 0) parts.push(`${asyncFns.length} async function${asyncFns.length === 1 ? '' : 's'} suggest asynchronous operations.`);
  } else {
    parts.push('The code appears to be a script without clearly defined functions or classes.');
  }
  if (imports.length > 0) {
    const externalImports = imports.filter(i => !i.module.startsWith('.'));
    if (externalImports.length > 0) {
      parts.push(`External dependencies: ${externalImports.map(i => i.module).join(', ')}.`);
    }
  }
  return parts.join(' ');
}

// ── Insights Generator ──────────────────────────────────────────────────────

function generateInsights(parsed) {
  const { functions, classes, loops, conditionals, variables, imports, lines } = parsed;
  const insights = [];

  const deepLoops = loops.filter(l => l.depth >= 2);
  if (deepLoops.length > 0) {
    insights.push({ type: 'warning', message: `${deepLoops.length} deeply nested loop${deepLoops.length === 1 ? '' : 's'} detected (depth ≥ 3), which may impact performance.` });
  }

  functions.forEach(fn => {
    const fnLines = (fn.endLine ?? fn.startLine + 1) - fn.startLine;
    if (fnLines > 50) {
      insights.push({ type: 'warning', message: `Function "${fn.name}" is ${fnLines} lines long. Consider breaking it into smaller functions for readability.` });
    }
  });

  if (conditionals.length > 10) {
    insights.push({ type: 'warning', message: `High conditional complexity — ${conditionals.length} branches detected. Consider using strategy patterns or lookup tables.` });
  }

  const asyncFns = functions.filter(f => f.isAsync);
  if (asyncFns.length > 0) {
    insights.push(`Uses ${asyncFns.length} async function${asyncFns.length === 1 ? '' : 's'}, indicating asynchronous I/O or concurrent operations.`);
  }

  classes.forEach(c => {
    if ((c.methods?.length ?? 0) > 10) {
      insights.push({ type: 'warning', message: `Class "${c.name}" has ${c.methods.length} methods. Consider applying Single Responsibility Principle.` });
    }
  });

  if (lines > 300) {
    insights.push(`This is a substantial file with ${lines} lines. Consider splitting into modules.`);
  }

  const generators = functions.filter(f => f.isGenerator);
  if (generators.length > 0) {
    insights.push(`Uses ${generators.length} generator function${generators.length === 1 ? '' : 's'} for lazy iteration.`);
  }

  const higherOrderLoops = loops.filter(l => ['map', 'filter', 'reduce', 'forEach', 'flatMap'].includes(l.type));
  if (higherOrderLoops.length > 0) {
    insights.push(`Uses ${higherOrderLoops.length} higher-order array method${higherOrderLoops.length === 1 ? '' : 's'} (${[...new Set(higherOrderLoops.map(l => l.type))].join(', ')}).`);
  }

  if (insights.length === 0) {
    insights.push('Code looks clean and well-structured. No major concerns detected.');
  }

  return insights;
}

// ── Flowchart Generator ─────────────────────────────────────────────────────

function generateFlowchart(parsed, code) {
  const { functions, loops, conditionals } = parsed;
  const codeLines = code.split('\n');
  const nodes = [];
  const edges = [];
  let nodeId = 0;
  const X_CENTER = 350;
  let currentY = 0;
  const Y_SPACING = 140;

  function getCodeLine(lineNum) {
    const idx = lineNum - 1;
    if (idx >= 0 && idx < codeLines.length) return codeLines[idx].trim().substring(0, 70);
    return '';
  }

  function getLoopComplexity(loop) {
    const depth = loop.depth ?? 0;
    if (depth >= 2) return 'O(n³)';
    if (depth >= 1) return 'O(n²)';
    return 'O(n)';
  }

  function addNode(type, label, xOffset = 0, extra = {}) {
    const id = `node-${nodeId++}`;
    nodes.push({
      id,
      type,
      data: { label, ...extra },
      position: { x: X_CENTER + xOffset, y: currentY },
    });
    currentY += Y_SPACING;
    return id;
  }

  function addEdge(source, target, label = '', animated = true) {
    edges.push({
      id: `edge-${source}-${target}-${label}`,
      source,
      target,
      animated,
      style: { stroke: '#7c3aed', strokeWidth: 2 },
      ...(label ? { 
        label, 
        labelStyle: { fill: '#94a3b8', fontSize: 11, fontWeight: 600 },
        labelBgStyle: { fill: 'rgba(10,10,15,0.8)', fillOpacity: 0.8 },
        labelBgPadding: [6, 4],
        labelBgBorderRadius: 4,
      } : {}),
    });
  }

  // Start node
  const startId = addNode('start', 'Program Start', 0, {
    description: `${parsed.language} program with ${parsed.lines} lines`,
  });

  if (functions.length === 0 && loops.length === 0 && conditionals.length === 0) {
    const procId = addNode('process', 'Execute Code', 0, {
      description: 'Sequential execution — no control flow detected',
      codeSnippet: getCodeLine(1),
      lineRef: '1',
    });
    addEdge(startId, procId);
    const endId = addNode('end', 'End');
    addEdge(procId, endId);
    return { nodes, edges };
  }

  let prevNodeId = startId;

  // Build flow for each top-level function
  functions.forEach((fn) => {
    const fnBody = fn.body ? fn.body.substring(0, 60) : '';
    const fnLoops = loops.filter(
      l => l.line >= fn.startLine && l.line <= (fn.endLine ?? fn.startLine + 50)
    );
    const fnConds = conditionals.filter(
      c => c.line >= fn.startLine && c.line <= (fn.endLine ?? fn.startLine + 50) && (c.type === 'if' || c.type === 'switch')
    );
    const maxDepth = fnLoops.reduce((max, l) => Math.max(max, l.depth ?? 0), 0);
    const isRecursive = fn.body && fn.body.includes(fn.name + '(');
    let fnComplexity = 'O(1)';
    if (maxDepth >= 2) fnComplexity = 'O(n³)';
    else if (isRecursive && maxDepth >= 1) fnComplexity = 'O(2ⁿ)';
    else if (isRecursive) fnComplexity = 'O(n log n)';
    else if (maxDepth >= 1) fnComplexity = 'O(n²)';
    else if (fnLoops.length > 0) fnComplexity = 'O(n)';

    const fnId = addNode('function', `${fn.name}(${fn.params.slice(0, 3).join(', ')}${fn.params.length > 3 ? ', ...' : ''})`, 0, {
      codeSnippet: getCodeLine(fn.startLine),
      description: `${fn.isAsync ? 'Async function' : 'Function'} • ${fn.params.length} params • Lines ${fn.startLine}–${fn.endLine ?? '?'}`,
      lineRef: `${fn.startLine}–${fn.endLine ?? '?'}`,
      complexity: fnComplexity,
    });
    addEdge(prevNodeId, fnId);

    let lastInFn = fnId;

    fnConds.slice(0, 3).forEach((cond) => {
      const condCode = cond.code ? cond.code.substring(0, 50) : '';
      const condId = addNode('decision', `${cond.type} (Line ${cond.line})`, 0, {
        codeSnippet: getCodeLine(cond.line),
        condition: condCode,
        lineRef: cond.line,
        description: `Conditional branch — evaluates condition at line ${cond.line}`,
      });
      addEdge(lastInFn, condId);
      const trueId = addNode('process', 'True branch', 200, {
        description: 'Executes when condition is truthy',
        codeSnippet: getCodeLine(cond.line + 1),
        lineRef: cond.line + 1,
      });
      addEdge(condId, trueId, '✓ true');
      const falseId = addNode('process', 'False branch', -200, {
        description: 'Executes when condition is falsy',
        codeSnippet: getCodeLine(cond.line + 3),
        lineRef: cond.line + 3,
      });
      addEdge(condId, falseId, '✗ false');
      const mergeId = addNode('process', 'Continue', 0, {
        description: 'Branches merge — execution continues',
      });
      addEdge(trueId, mergeId);
      addEdge(falseId, mergeId);
      lastInFn = mergeId;
    });

    fnLoops.slice(0, 3).forEach((loop) => {
      const loopComplexity = getLoopComplexity(loop);
      const loopId = addNode('loop', `${loop.type} loop (Line ${loop.line})`, 0, {
        codeSnippet: getCodeLine(loop.line),
        lineRef: loop.line,
        complexity: loopComplexity,
        description: `${loop.type} loop — iterates over data. Depth: ${(loop.depth ?? 0) + 1}`,
      });
      addEdge(lastInFn, loopId);
      const bodyId = addNode('process', 'Loop body', 0, {
        codeSnippet: getCodeLine(loop.line + 1),
        lineRef: loop.line + 1,
        description: `Code inside the ${loop.type} loop iteration`,
      });
      addEdge(loopId, bodyId, 'iterate →');
      addEdge(bodyId, loopId, '↺ next');
      const exitId = addNode('process', 'After loop', 0, {
        description: `Loop complete — continues at line ${loop.line + 3}`,
        codeSnippet: getCodeLine(loop.line + 3),
        lineRef: loop.line + 3,
      });
      addEdge(loopId, exitId, 'done ✓');
      lastInFn = exitId;
    });

    const retId = addNode('return', `return`, 0, {
      codeSnippet: getCodeLine(fn.endLine ? fn.endLine - 1 : fn.startLine + 1),
      lineRef: fn.endLine ?? fn.startLine + 1,
      description: `Function ${fn.name} returns`,
    });
    addEdge(lastInFn, retId);
    prevNodeId = retId;
  });

  // Top-level loops and conditionals outside functions
  const topLevelLoops = loops.filter(l => {
    return !functions.some(fn => l.line >= fn.startLine && l.line <= (fn.endLine ?? fn.startLine + 50));
  });
  const topLevelConditions = conditionals.filter(c => {
    return !functions.some(fn => c.line >= fn.startLine && c.line <= (fn.endLine ?? fn.startLine + 50)) && (c.type === 'if' || c.type === 'switch');
  });

  topLevelConditions.slice(0, 3).forEach((cond) => {
    const condId = addNode('decision', `${cond.type} (Line ${cond.line})`, 0, {
      codeSnippet: getCodeLine(cond.line),
      condition: cond.code?.substring(0, 50),
      lineRef: cond.line,
      description: `Top-level conditional at line ${cond.line}`,
    });
    addEdge(prevNodeId, condId);
    const trueId = addNode('process', 'True path', 200, {
      codeSnippet: getCodeLine(cond.line + 1),
      lineRef: cond.line + 1,
    });
    addEdge(condId, trueId, '✓ yes');
    const falseId = addNode('process', 'False path', -200, {
      codeSnippet: getCodeLine(cond.line + 3),
      lineRef: cond.line + 3,
    });
    addEdge(condId, falseId, '✗ no');
    const mergeId = addNode('process', 'Merge', 0, { description: 'Paths converge' });
    addEdge(trueId, mergeId);
    addEdge(falseId, mergeId);
    prevNodeId = mergeId;
  });

  topLevelLoops.slice(0, 3).forEach((loop) => {
    const loopComplexity = getLoopComplexity(loop);
    const loopId = addNode('loop', `${loop.type} loop (Line ${loop.line})`, 0, {
      codeSnippet: getCodeLine(loop.line),
      lineRef: loop.line,
      complexity: loopComplexity,
      description: `Top-level ${loop.type} loop — depth: ${(loop.depth ?? 0) + 1}`,
    });
    addEdge(prevNodeId, loopId);
    const bodyId = addNode('process', 'Loop body', 0, {
      codeSnippet: getCodeLine(loop.line + 1),
      lineRef: loop.line + 1,
    });
    addEdge(loopId, bodyId, 'iterate →');
    addEdge(bodyId, loopId, '↺ next');
    const exitId = addNode('process', 'After loop', 0, {
      description: 'Loop completed',
    });
    addEdge(loopId, exitId, 'exit ✓');
    prevNodeId = exitId;
  });

  const endId = addNode('end', 'Program End', 0, {
    description: 'Execution complete',
  });
  addEdge(prevNodeId, endId);

  return { nodes, edges };
}

// ── Execution Trace Generator ───────────────────────────────────────────────

function generateExecutionTrace(parsed, code) {
  const { functions, variables, imports, loops, conditionals } = parsed;
  const lines = code.split('\n');
  const steps = [];
  const varState = {};

  imports.forEach((imp) => {
    steps.push({
      line: imp.line,
      variables: { ...varState },
      explanation: `Import module "${imp.module}"${imp.defaultImport ? ` as ${imp.defaultImport}` : ''}.`,
      action: 'import',
    });
  });

  variables.forEach((v) => {
    varState[v.name] = v.initialValue ?? 'undefined';
    steps.push({
      line: v.line,
      variables: { ...varState },
      explanation: `Declare ${v.kind} variable "${v.name}" and assign it the value: ${v.initialValue ?? 'undefined'}.`,
      action: 'declare',
    });
  });

  functions.forEach((fn) => {
    steps.push({
      line: fn.startLine,
      variables: { ...varState },
      explanation: `Define ${fn.isAsync ? 'async ' : ''}function "${fn.name}" with parameter${fn.params.length === 1 ? '' : 's'} (${fn.params.join(', ') || 'none'}).`,
      action: 'function-def',
    });
  });

  conditionals.slice(0, 15).forEach((cond) => {
    steps.push({
      line: cond.line,
      variables: { ...varState },
      explanation: `Evaluate ${cond.type} condition: \`${cond.code.substring(0, 60)}${cond.code.length > 60 ? '...' : ''}\`.`,
      action: 'condition',
    });
  });

  loops.slice(0, 10).forEach((loop) => {
    steps.push({
      line: loop.line,
      variables: { ...varState },
      explanation: `Enter ${loop.type} loop: \`${loop.code.substring(0, 60)}${loop.code.length > 60 ? '...' : ''}\`.`,
      action: 'loop',
    });
  });

  steps.sort((a, b) => a.line - b.line);

  if (steps.length > 0) {
    steps.push({
      line: lines.length,
      variables: { ...varState },
      explanation: 'End of program execution.',
      action: 'end',
    });
  }

  return { steps };
}

// ── Complexity Analyzer ─────────────────────────────────────────────────────

function analyzeFunctionComplexity(fn, loops, conditionals) {
  const fnLoops = loops.filter(l => l.line >= fn.startLine && l.line <= (fn.endLine ?? fn.startLine + 100));
  const fnConds = conditionals.filter(c => c.line >= fn.startLine && c.line <= (fn.endLine ?? fn.startLine + 100));
  const maxDepth = fnLoops.reduce((max, l) => Math.max(max, l.depth ?? 0), 0);
  const isRecursive = fn.body && fn.body.includes(fn.name + '(');
  const fnLines = (fn.endLine ?? fn.startLine + 1) - fn.startLine;
  const cyclomatic = 1 + fnConds.length + fnLoops.length;

  let timeNotation, spaceNotation;
  const steps = [];

  if (maxDepth >= 2) {
    timeNotation = 'O(n³)';
    steps.push('Found triple-nested loops → cubic growth');
  } else if (isRecursive && maxDepth >= 1) {
    timeNotation = 'O(2ⁿ)';
    steps.push(`Function "${fn.name}" is recursive`, 'Combined with nested loops → exponential');
  } else if (isRecursive) {
    timeNotation = 'O(n log n)';
    steps.push(`Function "${fn.name}" calls itself recursively`, 'Divide-and-conquer pattern detected → O(n log n)');
  } else if (maxDepth >= 1) {
    timeNotation = 'O(n²)';
    steps.push(`Found ${fnLoops.length} loops, max nesting depth ${maxDepth + 1}`, 'Nested iteration → quadratic growth');
  } else if (fnLoops.length > 0) {
    timeNotation = 'O(n)';
    steps.push(`Found ${fnLoops.length} loop(s) at depth 1`, 'Single-level iteration → linear growth');
  } else {
    timeNotation = 'O(1)';
    steps.push('No loops or recursion detected', 'Constant time execution');
  }

  const hasArrayOps = fnLoops.some(l => ['map', 'filter', 'flatMap', 'reduce'].includes(l.type));
  spaceNotation = hasArrayOps ? 'O(n)' : (isRecursive ? 'O(n)' : 'O(1)');
  if (hasArrayOps) steps.push('Array transformation creates new arrays → O(n) space');
  else if (isRecursive) steps.push('Recursive call stack → O(n) space');
  else steps.push('No additional allocations → O(1) space');

  return {
    name: fn.name,
    line: fn.startLine,
    endLine: fn.endLine,
    lines: fnLines,
    time: timeNotation,
    space: spaceNotation,
    cyclomatic,
    loops: fnLoops.length,
    conditionals: fnConds.length,
    isRecursive,
    calculationSteps: steps,
  };
}

function analyzeComplexity(parsed) {
  const { functions, loops, conditionals, lines } = parsed;

  const maxLoopDepth = loops.reduce((max, l) => Math.max(max, l.depth ?? 0), 0);
  const hasNestedLoops = maxLoopDepth >= 1;
  const hasDeeplyNestedLoops = maxLoopDepth >= 2;

  const recursiveFns = functions.filter(fn => {
    return fn.body && fn.body.includes(fn.name + '(');
  });
  const hasRecursion = recursiveFns.length > 0;

  const cyclomaticComplexity = 1 + conditionals.length + loops.length;

  let timeNotation, timeDescription;
  if (hasDeeplyNestedLoops) {
    timeNotation = 'O(n³)';
    timeDescription = 'Cubic time complexity detected due to triple-nested loops. This will scale very poorly with large inputs.';
  } else if (hasRecursion && hasNestedLoops) {
    timeNotation = 'O(2ⁿ)';
    timeDescription = 'Exponential complexity suspected — recursion combined with nested loops.';
  } else if (hasRecursion) {
    timeNotation = 'O(n log n)';
    timeDescription = 'Recursive function detected. Complexity depends on recursion depth and branching factor.';
  } else if (hasNestedLoops) {
    timeNotation = 'O(n²)';
    timeDescription = 'Quadratic time complexity due to nested loops. Performance degrades with large inputs.';
  } else if (loops.length > 0) {
    timeNotation = 'O(n)';
    timeDescription = 'Linear time complexity — single-level iteration over input.';
  } else {
    timeNotation = 'O(1)';
    timeDescription = 'Constant time complexity — no loops or recursion detected.';
  }

  const hasArrayOps = loops.some(l => ['map', 'filter', 'flatMap'].includes(l.type));
  let spaceNotation = hasArrayOps ? 'O(n)' : (hasRecursion ? 'O(n)' : 'O(1)');
  let spaceDescription = hasArrayOps
    ? 'Linear space — array transformation methods create new arrays.'
    : (hasRecursion ? 'Linear space due to recursive call stack.' : 'Constant additional space used.');

  const factors = [];
  if (loops.length > 0) factors.push(`${loops.length} loop${loops.length === 1 ? '' : 's'} contribute to iteration complexity.`);
  if (hasNestedLoops) factors.push(`Nested loops at depth ${maxLoopDepth + 1} multiply iteration count.`);
  if (hasRecursion) factors.push(`Recursive function${recursiveFns.length === 1 ? '' : 's'} (${recursiveFns.map(f => f.name).join(', ')}) add call-stack depth.`);
  if (conditionals.length > 0) factors.push(`${conditionals.length} conditional${conditionals.length === 1 ? '' : 's'} add branching complexity (cyclomatic: ${cyclomaticComplexity}).`);
  if (factors.length === 0) factors.push('No significant complexity factors detected.');

  const score = clamp(
    Math.round(
      (loops.length * 10) +
      (maxLoopDepth * 20) +
      (conditionals.length * 3) +
      (recursiveFns.length * 15) +
      (functions.length * 2) +
      Math.min(lines, 100)
    ), 0, 100
  );

  // ── Per-function breakdown ──
  const perFunction = functions.map(fn => analyzeFunctionComplexity(fn, loops, conditionals));

  // ── Global calculation steps ──
  const calculationSteps = [
    `Total lines: ${lines}`,
    `Functions: ${functions.length}`,
    `Loops detected: ${loops.length} (max nesting depth: ${maxLoopDepth + 1})`,
    `Conditionals: ${conditionals.length}`,
    `Recursive functions: ${recursiveFns.length}`,
    `Cyclomatic complexity: ${cyclomaticComplexity}`,
    `Overall time: ${timeNotation} — ${timeDescription}`,
    `Overall space: ${spaceNotation} — ${spaceDescription}`,
  ];

  return {
    score,
    cyclomaticComplexity,
    time: {
      notation: timeNotation,
      description: timeDescription,
      best: loops.length === 0 ? 'O(1)' : (timeNotation === 'O(n²)' ? 'O(n)' : timeNotation),
      average: timeNotation,
      worst: timeNotation,
      confidence: hasRecursion ? 60 : (loops.length > 0 ? 80 : 95),
    },
    space: {
      notation: spaceNotation,
      description: spaceDescription,
    },
    factors,
    perFunction,
    calculationSteps,
    confidence: hasRecursion ? 60 : (loops.length > 0 ? 80 : 95),
  };
}

// ── Dependency Graph Generator ──────────────────────────────────────────────

function generateDependencies(parsed) {
  const { functions, classes, imports } = parsed;
  const deps = [];

  imports.forEach((imp) => {
    const target = imp.defaultImport || imp.module.split('/').pop().split('.')[0];
    deps.push({
      source: 'main',
      target: target,
      sourceType: 'module',
      targetType: 'import',
      type: 'import',
    });
  });

  functions.forEach((fn) => {
    if (!fn.body) return;
    functions.forEach((other) => {
      if (fn.name !== other.name && fn.body.includes(other.name + '(')) {
        deps.push({
          source: fn.name,
          target: other.name,
          sourceType: 'function',
          targetType: 'function',
          type: 'function',
        });
      }
    });
  });

  classes.forEach((cls) => {
    cls.methods?.forEach((method) => {
      deps.push({
        source: cls.name,
        target: `${cls.name}.${method.name}`,
        sourceType: 'class',
        targetType: 'function',
        type: 'function',
      });
    });
    if (cls.superClass) {
      deps.push({
        source: cls.name,
        target: cls.superClass,
        sourceType: 'class',
        targetType: 'class',
        type: 'class',
      });
    }
  });

  return deps;
}

// ── AST Tree Generator ──────────────────────────────────────────────────────

function generateASTTree(parsed) {
  const { functions, classes, imports, variables, loops, conditionals } = parsed;

  const root = {
    name: 'Program',
    type: 'program',
    line: 1,
    collapsed: false,
    children: [],
  };

  if (imports.length > 0) {
    root.children.push({
      name: 'Imports',
      type: 'section',
      collapsed: true,
      children: imports.map((imp) => ({
        name: imp.module,
        type: 'import',
        line: imp.line,
        properties: {
          type: imp.type,
          default: imp.defaultImport || 'none',
          named: imp.namedImports?.join(', ') || 'none',
        },
        children: [],
      })),
    });
  }

  if (variables.length > 0) {
    root.children.push({
      name: 'Variables',
      type: 'section',
      collapsed: true,
      children: variables.map((v) => ({
        name: v.name,
        type: 'variable',
        line: v.line,
        properties: {
          kind: v.kind,
          initialValue: v.initialValue?.substring(0, 50) || 'undefined',
        },
        children: [],
      })),
    });
  }

  if (functions.length > 0) {
    root.children.push({
      name: 'Functions',
      type: 'section',
      collapsed: false,
      children: functions.map((fn) => {
        const fnNode = {
          name: fn.name,
          type: 'function',
          line: fn.startLine,
          properties: {
            params: fn.params.join(', ') || 'none',
            async: fn.isAsync ? 'yes' : 'no',
            exported: fn.isExported ? 'yes' : 'no',
            lines: `${fn.startLine}–${fn.endLine ?? '?'}`,
          },
          collapsed: false,
          children: [],
        };

        const fnConds = conditionals.filter(c => c.line >= fn.startLine && c.line <= (fn.endLine ?? fn.startLine + 100));
        fnConds.forEach(c => {
          fnNode.children.push({
            name: `${c.type} (L${c.line})`,
            type: 'conditional',
            line: c.line,
            children: [],
          });
        });

        const fnLoops = loops.filter(l => l.line >= fn.startLine && l.line <= (fn.endLine ?? fn.startLine + 100));
        fnLoops.forEach(l => {
          fnNode.children.push({
            name: `${l.type} (L${l.line})`,
            type: 'loop',
            line: l.line,
            children: [],
          });
        });

        return fnNode;
      }),
    });
  }

  if (classes.length > 0) {
    root.children.push({
      name: 'Classes',
      type: 'section',
      collapsed: false,
      children: classes.map((cls) => ({
        name: cls.name,
        type: 'class',
        line: cls.startLine,
        properties: {
          extends: cls.superClass || 'none',
          methods: cls.methods?.length ?? 0,
          properties: cls.properties?.length ?? 0,
        },
        collapsed: false,
        children: [
          ...(cls.methods?.map(m => ({
            name: m.name,
            type: 'method',
            properties: { visibility: m.visibility, static: m.isStatic ? 'yes' : 'no' },
            children: [],
          })) ?? []),
          ...(cls.properties?.map(p => ({
            name: p.name,
            type: 'property',
            children: [],
          })) ?? []),
        ],
      })),
    });
  }

  return root;
}

// ── Security Analyzer ───────────────────────────────────────────────────────

function analyzeSecurity(parsed, code) {
  const issues = [];
  const lines = code.split('\n');

  const patterns = [
    { regex: /eval\s*\(/g, severity: 'high', title: 'Use of eval()', description: 'eval() executes arbitrary code and is a major security risk.', recommendation: 'Replace eval() with safer alternatives like JSON.parse() or Function constructors with proper sanitization.' },
    { regex: /innerHTML\s*=/g, severity: 'high', title: 'innerHTML Assignment', description: 'Direct innerHTML assignment can lead to XSS (Cross-Site Scripting) attacks.', recommendation: 'Use textContent, innerText, or a sanitization library like DOMPurify.' },
    { regex: /document\.write\s*\(/g, severity: 'high', title: 'document.write()', description: 'document.write() can overwrite the entire page and is vulnerable to injection.', recommendation: 'Use DOM manipulation methods like createElement() and appendChild().' },
    { regex: /\bexec\s*\(/g, severity: 'high', title: 'Shell Command Execution', description: 'Executing shell commands can lead to command injection attacks.', recommendation: 'Validate and sanitize all inputs. Use parameterized commands where possible.' },
    { regex: /password\s*=\s*['"][^'"]+['"]/gi, severity: 'high', title: 'Hardcoded Password', description: 'Hardcoded credentials in source code are a critical security risk.', recommendation: 'Use environment variables or a secrets manager.' },
    { regex: /api[_-]?key\s*=\s*['"][^'"]+['"]/gi, severity: 'high', title: 'Hardcoded API Key', description: 'API keys should never be committed to source code.', recommendation: 'Store API keys in environment variables or a secure vault.' },
    { regex: /\bconsole\.log\s*\(/g, severity: 'low', title: 'Console Logging', description: 'Console.log statements may leak sensitive information in production.', recommendation: 'Remove or gate console.log behind a debug flag for production builds.' },
    { regex: /http:\/\//g, severity: 'medium', title: 'Insecure HTTP', description: 'Using HTTP instead of HTTPS makes data vulnerable to interception.', recommendation: 'Always use HTTPS for network requests.' },
    { regex: /\bTODO\b/gi, severity: 'low', title: 'TODO Comment', description: 'TODO comments may indicate incomplete security implementations.', recommendation: 'Review and resolve TODO items before deployment.' },
    { regex: /new\s+Function\s*\(/g, severity: 'high', title: 'Dynamic Function Constructor', description: 'Creating functions dynamically can lead to code injection.', recommendation: 'Avoid dynamic function creation; use static function definitions.' },
    { regex: /\.dangerouslySetInnerHTML/g, severity: 'medium', title: 'dangerouslySetInnerHTML', description: 'This React prop bypasses XSS protections and should be used carefully.', recommendation: 'Ensure all HTML content is properly sanitized before using this prop.' },
  ];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const pattern of patterns) {
      const regex = new RegExp(pattern.regex.source, pattern.regex.flags);
      if (regex.test(line)) {
        if (!issues.find(iss => iss.title === pattern.title && iss.line === i + 1)) {
          issues.push({
            severity: pattern.severity,
            title: pattern.title,
            description: pattern.description,
            line: i + 1,
            code: line.trim().substring(0, 80),
            recommendation: pattern.recommendation,
          });
        }
      }
    }
  }

  const highCount = issues.filter(i => i.severity === 'high').length;
  const mediumCount = issues.filter(i => i.severity === 'medium').length;
  const lowCount = issues.filter(i => i.severity === 'low').length;
  const deduction = (highCount * 20) + (mediumCount * 10) + (lowCount * 3);
  const score = clamp(100 - deduction, 0, 100);

  let summary;
  if (score >= 90) summary = 'Code looks secure with no significant issues found.';
  else if (score >= 70) summary = 'A few minor security concerns detected. Review recommended.';
  else if (score >= 50) summary = 'Several security issues found. Address high-severity items promptly.';
  else summary = 'Critical security vulnerabilities detected. Immediate remediation required.';

  return { issues, score, summary };
}

// ── Optimization Suggestions ────────────────────────────────────────────────

function generateOptimizations(parsed, code) {
  const { functions, loops, conditionals, variables, classes } = parsed;
  const suggestions = [];

  const nestedLoops = loops.filter(l => (l.depth ?? 0) >= 1);
  if (nestedLoops.length > 0) {
    suggestions.push({
      title: 'Reduce Nested Loop Complexity',
      description: `${nestedLoops.length} nested loop${nestedLoops.length === 1 ? '' : 's'} detected. Consider using hash maps, sets, or pre-computation to reduce time complexity.`,
      impact: 'high',
      category: 'Performance',
      suggestion: 'Replace nested loops with O(n) data structure lookups where possible.',
    });
  }

  functions.forEach(fn => {
    const fnLines = (fn.endLine ?? fn.startLine) - fn.startLine;
    if (fnLines > 40) {
      suggestions.push({
        title: `Refactor "${fn.name}" — Too Large`,
        description: `Function "${fn.name}" spans ${fnLines} lines. Large functions are harder to test, debug, and maintain.`,
        impact: 'medium',
        category: 'Maintainability',
        suggestion: 'Extract logical sub-operations into helper functions with descriptive names.',
      });
    }
  });

  functions.forEach(fn => {
    if (fn.params.length > 4) {
      suggestions.push({
        title: `Too Many Parameters in "${fn.name}"`,
        description: `Function "${fn.name}" accepts ${fn.params.length} parameters. This makes calling code error-prone.`,
        impact: 'medium',
        category: 'Readability',
        suggestion: 'Group related parameters into an options object or use the Builder pattern.',
      });
    }
  });

  const forEachLoops = loops.filter(l => l.type === 'forEach');
  if (forEachLoops.length > 0) {
    suggestions.push({
      title: 'Consider Replacing forEach with for...of',
      description: 'forEach callbacks cannot use break/continue and are harder to debug. for...of provides better control flow.',
      impact: 'low',
      category: 'Readability',
      suggestion: 'Use for...of loops for better readability and control flow support.',
    });
  }

  const switches = conditionals.filter(c => c.type === 'switch');
  if (switches.length > 0) {
    suggestions.push({
      title: 'Consider Object Lookup Instead of Switch',
      description: 'Switch statements can often be replaced with object lookups or maps for cleaner code.',
      impact: 'low',
      category: 'Readability',
      suggestion: 'Replace switch with a lookup object: const handlers = { case1: () => {...}, case2: () => {...} };',
    });
  }

  if (conditionals.filter(c => c.type === 'if' || c.type === 'else-if').length > 8) {
    suggestions.push({
      title: 'Simplify Conditional Logic',
      description: `${conditionals.length} conditional branches make the code harder to follow and test.`,
      impact: 'medium',
      category: 'Maintainability',
      suggestion: 'Use early returns, guard clauses, or strategy pattern to flatten decision trees.',
    });
  }

  classes.forEach(cls => {
    if ((cls.methods?.length ?? 0) > 8) {
      suggestions.push({
        title: `Class "${cls.name}" May Be a God Object`,
        description: `With ${cls.methods.length} methods, this class might be doing too much. Consider splitting responsibilities.`,
        impact: 'high',
        category: 'Architecture',
        suggestion: 'Apply Single Responsibility Principle: split into focused classes with clear domains.',
      });
    }
  });

  if (suggestions.length === 0) {
    suggestions.push({
      title: 'Code Looks Good',
      description: 'No significant optimization opportunities detected. The code appears well-structured.',
      impact: 'low',
      category: 'General',
    });
  }

  return suggestions;
}

// ── Tutor Mode Generator ────────────────────────────────────────────────────

function generateTutorContent(parsed, code) {
  const { functions, classes, loops, conditionals, imports, variables, language } = parsed;
  const lines = code.split('\n');

  const summary = `This ${language} code demonstrates ${[
    functions.length > 0 ? 'function definitions' : null,
    classes.length > 0 ? 'class-based OOP' : null,
    loops.length > 0 ? 'iteration patterns' : null,
    conditionals.length > 0 ? 'conditional logic' : null,
    imports.length > 0 ? 'module imports' : null,
  ].filter(Boolean).join(', ') || 'basic programming constructs'}. Let's walk through how it works.`;

  const concepts = [];
  if (functions.length > 0) {
    concepts.push({
      name: 'Functions',
      explanation: `Functions are reusable blocks of code that perform specific tasks. This code defines ${functions.length} function${functions.length === 1 ? '' : 's'}.`,
      example: functions[0] ? `${functions[0].name}(${functions[0].params.join(', ')})` : 'function example() { }',
    });
  }
  if (classes.length > 0) {
    concepts.push({
      name: 'Classes & OOP',
      explanation: `Classes are blueprints for creating objects with shared behavior. This code defines ${classes.length} class${classes.length === 1 ? '' : 'es'}.`,
      example: classes[0] ? `class ${classes[0].name}${classes[0].superClass ? ` extends ${classes[0].superClass}` : ''} { ... }` : 'class Example { }',
    });
  }
  if (loops.length > 0) {
    concepts.push({
      name: 'Loops',
      explanation: `Loops repeat code until a condition is met. This code uses ${[...new Set(loops.map(l => l.type))].join(', ')} loop${loops.length === 1 ? '' : 's'}.`,
      example: loops[0]?.code?.substring(0, 60) ?? 'for (let i = 0; i < n; i++) { }',
    });
  }
  if (conditionals.length > 0) {
    concepts.push({
      name: 'Conditionals',
      explanation: `Conditionals allow code to make decisions. This code has ${conditionals.length} conditional check${conditionals.length === 1 ? '' : 's'}.`,
      example: conditionals[0]?.code?.substring(0, 60) ?? 'if (condition) { ... }',
    });
  }
  if (imports.length > 0) {
    concepts.push({
      name: 'Module System',
      explanation: `Modules help organize code into separate files. This code imports from ${imports.length} module${imports.length === 1 ? '' : 's'}.`,
      example: imports[0]?.raw?.substring(0, 60) ?? 'import { something } from "module"',
    });
  }
  const asyncFns = functions.filter(f => f.isAsync);
  if (asyncFns.length > 0) {
    concepts.push({
      name: 'Async/Await',
      explanation: 'Async functions allow non-blocking operations using the await keyword, common for I/O operations like API calls or file reads.',
      example: `async function ${asyncFns[0].name}() { const data = await fetch(...); }`,
    });
  }

  const lineByLine = [];
  const keyLineNumbers = new Set();
  imports.forEach(i => keyLineNumbers.add(i.line));
  variables.slice(0, 8).forEach(v => keyLineNumbers.add(v.line));
  functions.forEach(f => keyLineNumbers.add(f.startLine));
  conditionals.slice(0, 6).forEach(c => keyLineNumbers.add(c.line));
  loops.slice(0, 4).forEach(l => keyLineNumbers.add(l.line));

  [...keyLineNumbers].sort((a, b) => a - b).slice(0, 20).forEach(lineNum => {
    const lineIdx = lineNum - 1;
    if (lineIdx >= 0 && lineIdx < lines.length) {
      const lineCode = lines[lineIdx].trim();
      if (!lineCode) return;
      let explanation = '';
      const imp = imports.find(i => i.line === lineNum);
      const v = variables.find(v => v.line === lineNum);
      const fn = functions.find(f => f.startLine === lineNum);
      const cond = conditionals.find(c => c.line === lineNum);
      const loop = loops.find(l => l.line === lineNum);

      if (imp) explanation = `Imports ${imp.defaultImport || imp.namedImports?.join(', ') || imp.module} from the "${imp.module}" module.`;
      else if (fn) explanation = `Defines ${fn.isAsync ? 'an async ' : 'a '}function named "${fn.name}" that accepts ${fn.params.length} parameter${fn.params.length === 1 ? '' : 's'}.`;
      else if (v) explanation = `Declares a ${v.kind} variable "${v.name}" and initializes it.`;
      else if (cond) explanation = `A ${cond.type} statement that checks a condition to determine which code path to execute.`;
      else if (loop) explanation = `A ${loop.type} loop that iterates over data.`;
      else explanation = `Executes: ${lineCode.substring(0, 60)}`;

      lineByLine.push({ line: lineNum, code: lineCode, explanation });
    }
  });

  const quiz = [];
  if (functions.length > 0) {
    quiz.push({
      question: 'How many functions are defined in this code?',
      options: [`${functions.length}`, `${functions.length + 2}`, `${Math.max(0, functions.length - 1)}`, '0'],
      correct: 0,
      explanation: `The code defines exactly ${functions.length} function${functions.length === 1 ? '' : 's'}: ${functions.map(f => f.name).join(', ')}.`,
    });
  }
  if (loops.length > 0) {
    quiz.push({
      question: `What type of loop is used at line ${loops[0].line}?`,
      options: [loops[0].type, 'while', 'do-while', 'recursion'],
      correct: 0,
      explanation: `Line ${loops[0].line} uses a ${loops[0].type} loop: \`${loops[0].code.substring(0, 50)}\`.`,
    });
  }
  if (imports.length > 0) {
    quiz.push({
      question: 'What module is imported first?',
      options: [imports[0].module, 'react', 'fs', 'lodash'],
      correct: 0,
      explanation: `The first import in the code brings in "${imports[0].module}".`,
    });
  }
  if (conditionals.length > 0) {
    quiz.push({
      question: 'What is the purpose of conditional statements?',
      options: [
        'To execute different code based on conditions',
        'To define variables',
        'To import modules',
        'To create loops',
      ],
      correct: 0,
      explanation: 'Conditional statements (if/else, switch) allow the program to make decisions and execute different code paths.',
    });
  }

  return { summary, concepts, lineByLine, quiz };
}

// ── AI Detection Analyzer ───────────────────────────────────────────────────

function analyzeAIDetection(parsed, code) {
  const { functions, variables, loops, conditionals, imports, classes } = parsed;
  const lines = code.split('\n');
  const indicators = [];

  // 1. Variable naming analysis
  const varNames = variables.map(v => v.name);
  const genericNames = ['data', 'result', 'temp', 'arr', 'obj', 'val', 'item', 'list', 'output', 'input', 'response', 'error', 'index', 'count'];
  const genericCount = varNames.filter(n => genericNames.includes(n.toLowerCase())).length;
  const namingScore = clamp(100 - (genericCount / Math.max(varNames.length, 1)) * 80, 15, 95);
  indicators.push({
    name: 'Variable Naming',
    score: Math.round(namingScore),
    signal: namingScore > 65 ? 'human' : namingScore > 40 ? 'mixed' : 'ai',
    detail: namingScore > 65 ? 'Uses descriptive, context-specific variable names' : namingScore > 40 ? 'Mix of generic and specific variable names' : 'Many generic variable names typical of generated code',
  });

  // 2. Code style consistency
  const semicolonLines = lines.filter(l => l.trim().endsWith(';')).length;
  const noSemicolonLines = lines.filter(l => l.trim() && !l.trim().endsWith(';') && !l.trim().endsWith('{') && !l.trim().endsWith('}') && !l.trim().startsWith('/') && !l.trim().startsWith('*')).length;
  const styleRatio = semicolonLines / Math.max(semicolonLines + noSemicolonLines, 1);
  const styleConsistency = (styleRatio > 0.8 || styleRatio < 0.2) ? 85 : 50;
  indicators.push({
    name: 'Code Style Consistency',
    score: styleConsistency,
    signal: styleConsistency > 65 ? 'human' : 'mixed',
    detail: styleConsistency > 65 ? 'Consistent code formatting throughout' : 'Inconsistent formatting patterns detected',
  });

  // 3. Comment patterns
  const commentLines = lines.filter(l => l.trim().startsWith('//') || l.trim().startsWith('/*') || l.trim().startsWith('*'));
  const commentRatio = commentLines.length / Math.max(lines.length, 1);
  const hasDocComments = lines.some(l => l.includes('/**') || l.includes('@param') || l.includes('@returns'));
  const commentScore = hasDocComments ? 40 : (commentRatio > 0.15 ? 45 : commentRatio > 0.05 ? 75 : 60);
  indicators.push({
    name: 'Comment Patterns',
    score: commentScore,
    signal: commentScore > 65 ? 'human' : commentScore > 40 ? 'mixed' : 'ai',
    detail: hasDocComments ? 'JSDoc-style comments suggest AI assistance or template usage' : commentRatio > 0.15 ? 'Heavy commenting typical of generated code' : 'Natural commenting style',
  });

  // 4. Error handling
  const hasTryCatch = code.includes('try') && code.includes('catch');
  const hasCustomErrors = code.includes('throw new') || code.includes('Error(');
  const errorScore = (hasTryCatch && hasCustomErrors) ? 90 : hasTryCatch ? 70 : hasCustomErrors ? 65 : 50;
  indicators.push({
    name: 'Error Handling',
    score: errorScore,
    signal: errorScore > 65 ? 'human' : 'mixed',
    detail: errorScore > 65 ? 'Custom error handling with domain-specific patterns' : 'Basic or missing error handling',
  });

  // 5. Import structure
  const importScore = imports.length === 0 ? 60 : (imports.length > 6 ? 55 : 70);
  indicators.push({
    name: 'Import Structure',
    score: importScore,
    signal: importScore > 65 ? 'human' : 'mixed',
    detail: imports.length === 0 ? 'No imports — standalone code' : `${imports.length} imports with ${importScore > 65 ? 'selective' : 'broad'} module usage`,
  });

  // 6. Complexity distribution
  const fnLengths = functions.map(fn => (fn.endLine ?? fn.startLine + 5) - fn.startLine);
  const avgLen = fnLengths.reduce((a, b) => a + b, 0) / Math.max(fnLengths.length, 1);
  const variance = fnLengths.reduce((sum, l) => sum + Math.pow(l - avgLen, 2), 0) / Math.max(fnLengths.length, 1);
  const complexityDistScore = variance > 100 ? 80 : variance > 30 ? 65 : 45;
  indicators.push({
    name: 'Complexity Distribution',
    score: complexityDistScore,
    signal: complexityDistScore > 65 ? 'human' : complexityDistScore > 40 ? 'mixed' : 'ai',
    detail: complexityDistScore > 65 ? 'Natural complexity variation across functions' : 'Uniform function complexity — potentially generated',
  });

  // 7. Repetition patterns
  const lineSet = new Set(lines.map(l => l.trim()).filter(l => l.length > 10));
  const uniqueRatio = lineSet.size / Math.max(lines.filter(l => l.trim().length > 10).length, 1);
  const repetitionScore = uniqueRatio > 0.85 ? 80 : uniqueRatio > 0.7 ? 60 : 40;
  indicators.push({
    name: 'Repetition Patterns',
    score: repetitionScore,
    signal: repetitionScore > 65 ? 'human' : repetitionScore > 40 ? 'mixed' : 'ai',
    detail: repetitionScore > 65 ? 'Minimal repetition with meaningful variations' : 'Notable code repetition detected',
  });

  // 8. Algorithmic choices
  const hasCreativeAlgo = code.includes('Math.') || code.includes('reduce') || code.includes('Set(') || code.includes('Map(');
  const algoScore = hasCreativeAlgo ? 70 : 50;
  indicators.push({
    name: 'Algorithmic Choices',
    score: algoScore,
    signal: algoScore > 65 ? 'human' : 'mixed',
    detail: hasCreativeAlgo ? 'Uses varied data structures and algorithms' : 'Standard algorithmic patterns',
  });

  // Calculate overall score
  const avgScore = indicators.reduce((sum, ind) => sum + ind.score, 0) / indicators.length;
  const humanPct = Math.round(clamp(avgScore, 10, 95));
  const aiPct = 100 - humanPct;
  const confidence = Math.round(clamp(50 + Math.abs(humanPct - 50) * 0.8, 50, 95));

  // Line-by-line analysis
  const lineAnalysis = lines.map((line, idx) => {
    const trimmed = line.trim();
    let probability = 0.3; // default: slightly human
    if (!trimmed || trimmed === '{' || trimmed === '}' || trimmed === ');') probability = 0.1;
    else if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
      probability = trimmed.includes('@param') || trimmed.includes('@returns') ? 0.7 : 0.4;
    }
    else if (trimmed.startsWith('import ') || trimmed.startsWith('const ') || trimmed.startsWith('let ')) probability = 0.25;
    else if (/^(if|else|for|while|switch|case|return|break|continue)/.test(trimmed)) probability = 0.2;
    else if (trimmed.length > 100) probability = 0.6; // very long lines often AI
    else if (/console\.log|TODO|FIXME/.test(trimmed)) probability = 0.15; // debug code = human
    return { line: idx + 1, probability: clamp(probability + (Math.random() * 0.15 - 0.075), 0, 1) };
  });

  let verdict;
  if (humanPct >= 75) verdict = 'This code appears to be primarily human-written. The variable naming, error handling, and complexity patterns are consistent with manual development.';
  else if (humanPct >= 55) verdict = 'This code shows a mix of human and AI-assisted patterns. Some sections appear to be generated or heavily assisted by AI tools.';
  else verdict = 'This code exhibits many patterns typical of AI-generated code, including uniform structure, generic naming, and documentation-style comments.';

  return {
    overallScore: { human: humanPct, ai: aiPct },
    confidence,
    verdict,
    indicators,
    lineAnalysis,
  };
}

// ══════════════════════════════════════════════════════════════════════════════
// Main Export — analyzeCode
// ══════════════════════════════════════════════════════════════════════════════

export function analyzeCode(code, language) {
  if (!code || typeof code !== 'string') {
    return {
      summary: 'No code provided.',
      language: language ?? 'unknown',
      linesOfCode: 0,
      functionsFound: 0,
      classesFound: 0,
      complexityScore: 0,
      functions: [],
      insights: [],
      architectureOverview: '',
      flowchart: { nodes: [], edges: [] },
      execution: { steps: [] },
      complexity: { score: 0, time: { notation: 'N/A' }, space: { notation: 'N/A' }, factors: [], perFunction: [], calculationSteps: [], confidence: 0 },
      dependencies: [],
      ast: { name: 'Program', type: 'program', children: [] },
      security: { issues: [], score: 100, summary: 'No code to analyze.' },
      optimizations: [],
      tutor: { summary: '', concepts: [], lineByLine: [], quiz: [] },
      aiDetection: { overallScore: { human: 50, ai: 50 }, confidence: 50, verdict: '', indicators: [], lineAnalysis: [] },
    };
  }

  const parsed = parseCode(code, language);

  const complexity = analyzeComplexity(parsed);
  const flowchart = generateFlowchart(parsed, code);
  const execution = generateExecutionTrace(parsed, code);
  const dependencies = generateDependencies(parsed);
  const ast = generateASTTree(parsed);
  const security = analyzeSecurity(parsed, code);
  const optimizations = generateOptimizations(parsed, code);
  const tutor = generateTutorContent(parsed, code);
  const aiDetection = analyzeAIDetection(parsed, code);

  return {
    summary: generateSummary(parsed),
    language: parsed.language,
    linesOfCode: parsed.lines,
    functionsFound: parsed.functions.length,
    classesFound: parsed.classes.length,
    complexityScore: complexity.score,
    functions: parsed.functions.map(fn => ({
      name: fn.name,
      params: fn.params,
      line: fn.startLine,
      startLine: fn.startLine,
      endLine: fn.endLine,
      isAsync: fn.isAsync,
      isExported: fn.isExported,
    })),
    insights: generateInsights(parsed),
    architectureOverview: generateArchitectureOverview(parsed),
    flowchart,
    execution,
    complexity,
    dependencies,
    ast,
    security,
    optimizations,
    tutor,
    aiDetection,
  };
}

export default analyzeCode;
