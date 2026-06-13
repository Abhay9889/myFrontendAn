import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TreePine, ChevronRight, ChevronDown, FileCode, FunctionSquare,
  Boxes, Variable, ArrowDownToLine, RefreshCw, Diamond, Braces
} from 'lucide-react';

const TYPE_ICONS = {
  program: Braces,
  section: Braces,
  function: FunctionSquare,
  method: FunctionSquare,
  class: Boxes,
  import: ArrowDownToLine,
  variable: Variable,
  loop: RefreshCw,
  conditional: Diamond,
  property: FileCode,
  default: FileCode,
};

const TYPE_COLORS = {
  program: 'text-slate-300',
  section: 'text-slate-400',
  function: 'text-violet-400',
  method: 'text-violet-300',
  class: 'text-amber-400',
  import: 'text-cyan-400',
  variable: 'text-emerald-400',
  loop: 'text-purple-400',
  conditional: 'text-amber-300',
  property: 'text-pink-400',
};

const TYPE_BG = {
  program: 'bg-slate-500/10',
  section: 'bg-slate-500/10',
  function: 'bg-violet-500/10',
  method: 'bg-violet-500/10',
  class: 'bg-amber-500/10',
  import: 'bg-cyan-500/10',
  variable: 'bg-emerald-500/10',
  loop: 'bg-purple-500/10',
  conditional: 'bg-amber-500/10',
  property: 'bg-pink-500/10',
};

/* ─── tree node ─── */
function ASTNode({ node, depth = 0 }) {
  const [expanded, setExpanded] = useState(!node.collapsed);
  const hasChildren = node.children && node.children.length > 0;
  const Icon = TYPE_ICONS[node.type] ?? TYPE_ICONS.default;
  const colorClass = TYPE_COLORS[node.type] ?? 'text-slate-400';
  const bgClass = TYPE_BG[node.type] ?? 'bg-white/[0.03]';

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: depth * 0.02, duration: 0.25 }}
        className={`flex items-center gap-2 py-1.5 px-3 rounded-lg cursor-pointer transition-colors hover:bg-white/[0.05] group`}
        style={{ paddingLeft: `${depth * 20 + 12}px` }}
        onClick={() => hasChildren && setExpanded(!expanded)}
      >
        {/* expand/collapse chevron */}
        {hasChildren ? (
          <motion.div
            animate={{ rotate: expanded ? 90 : 0 }}
            transition={{ duration: 0.2 }}
            className="text-slate-500 shrink-0"
          >
            <ChevronRight size={14} />
          </motion.div>
        ) : (
          <span className="w-3.5 shrink-0" />
        )}

        {/* icon */}
        <div className={`p-1 rounded ${bgClass} shrink-0`}>
          <Icon size={13} className={colorClass} />
        </div>

        {/* name */}
        <span className={`text-sm font-medium ${colorClass} font-mono truncate`}>
          {node.name}
        </span>

        {/* line badge */}
        {node.line != null && (
          <span className="text-[10px] text-slate-600 font-mono ml-auto shrink-0">L{node.line}</span>
        )}

        {/* type badge */}
        <span className="text-[10px] text-slate-600 bg-white/[0.03] px-1.5 py-0.5 rounded font-medium capitalize shrink-0 hidden group-hover:inline-block">
          {node.type}
        </span>
      </motion.div>

      {/* properties panel */}
      {node.properties && expanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="ml-8 mb-1"
          style={{ paddingLeft: `${depth * 20 + 32}px` }}
        >
          <div className="flex flex-wrap gap-2 py-1">
            {Object.entries(node.properties).map(([key, val]) => (
              <span
                key={key}
                className="text-[10px] px-2 py-0.5 rounded-md bg-white/[0.03] border border-white/[0.05] text-slate-500"
              >
                <span className="text-slate-400 font-medium">{key}:</span>{' '}
                <span className="text-slate-300 font-mono">{String(val)}</span>
              </span>
            ))}
          </div>
        </motion.div>
      )}

      {/* children */}
      <AnimatePresence>
        {expanded && hasChildren && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            {node.children.map((child, i) => (
              <ASTNode key={`${child.name}-${child.type}-${i}`} node={child} depth={depth + 1} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── main component ─── */
export default function ASTTab({ data }) {
  const [expandAll, setExpandAll] = useState(false);

  /* deep clone the tree toggling collapsed */
  const toggleAll = useCallback(() => {
    setExpandAll(prev => !prev);
  }, []);

  if (!data || (!data.children && !data.name)) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <TreePine size={48} className="text-violet-500 mb-4 animate-pulse-glow" />
        <h3 className="text-xl font-semibold text-white mb-2">No AST Data</h3>
        <p className="text-slate-400 max-w-sm">Run an analysis to see the Abstract Syntax Tree of your code.</p>
      </div>
    );
  }

  /* stats */
  function countNodes(node) {
    let count = 1;
    if (node.children) node.children.forEach(c => (count += countNodes(c)));
    return count;
  }
  const totalNodes = countNodes(data);
  const types = new Set();
  function collectTypes(node) {
    if (node.type) types.add(node.type);
    if (node.children) node.children.forEach(collectTypes);
  }
  collectTypes(data);

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      {/* header bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass p-4 flex items-center justify-between flex-wrap gap-3"
      >
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <TreePine size={16} className="text-violet-400" />
            <span className="text-sm font-semibold text-white">Abstract Syntax Tree</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500">
              <span className="text-white font-medium">{totalNodes}</span> nodes
            </span>
            <span className="text-xs text-slate-500">
              <span className="text-white font-medium">{types.size}</span> types
            </span>
          </div>
        </div>
        <button
          onClick={toggleAll}
          className="text-xs px-3 py-1.5 rounded-lg bg-white/[0.05] text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors"
        >
          {expandAll ? 'Collapse All' : 'Expand All'}
        </button>
      </motion.div>

      {/* type legend */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="glass p-3 flex flex-wrap gap-3"
      >
        {[...types].map(type => {
          const Icon = TYPE_ICONS[type] ?? TYPE_ICONS.default;
          const color = TYPE_COLORS[type] ?? 'text-slate-400';
          return (
            <div key={type} className="flex items-center gap-1.5">
              <Icon size={12} className={color} />
              <span className={`text-xs capitalize ${color}`}>{type}</span>
            </div>
          );
        })}
      </motion.div>

      {/* tree */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="glass overflow-hidden"
        style={{ maxHeight: 'calc(100vh - 300px)' }}
      >
        <div className="overflow-auto p-2" style={{ maxHeight: 'calc(100vh - 300px)' }}>
          <ASTNode key={expandAll ? 'expanded' : 'collapsed'} node={data} depth={0} />
        </div>
      </motion.div>
    </div>
  );
}
