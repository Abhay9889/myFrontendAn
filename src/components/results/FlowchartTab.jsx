import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  useNodesState,
  useEdgesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { motion, AnimatePresence } from 'framer-motion';
import { GitBranch, Play, Square, Cog, Diamond, RefreshCw, FunctionSquare, CornerDownLeft, X, Code2, Hash, Zap, Info } from 'lucide-react';

/* ─── shared handle styles ─── */
const handleStyle = { width: 8, height: 8, border: '2px solid', borderRadius: '50%' };

/* ─── custom nodes ─── */
function StartNode({ data }) {
  return (
    <div className="px-5 py-2.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-sm font-medium flex items-center gap-2 shadow-lg shadow-emerald-500/10">
      <Play size={13} fill="currentColor" />
      <span>{data.label ?? 'Start'}</span>
      <Handle type="source" position={Position.Bottom} style={{ ...handleStyle, background: '#10b981', borderColor: '#059669' }} />
    </div>
  );
}

function EndNode({ data }) {
  return (
    <div className="px-5 py-2.5 rounded-full bg-red-500/20 border border-red-500/40 text-red-300 text-sm font-medium flex items-center gap-2 shadow-lg shadow-red-500/10">
      <Square size={12} fill="currentColor" />
      <span>{data.label ?? 'End'}</span>
      <Handle type="target" position={Position.Top} style={{ ...handleStyle, background: '#ef4444', borderColor: '#dc2626' }} />
    </div>
  );
}

function ProcessNode({ data }) {
  return (
    <div className="group relative">
      <div className="px-5 py-3 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-200 text-sm font-medium flex flex-col gap-1.5 min-w-[150px] max-w-[280px] shadow-lg shadow-blue-500/10 cursor-pointer transition-all hover:bg-blue-500/20 hover:shadow-blue-500/20">
        <div className="flex items-center gap-2">
          <Cog size={14} className="text-blue-400 shrink-0" />
          <span className="font-semibold">{data.label}</span>
        </div>
        {data.codeSnippet && (
          <div className="text-[10px] font-mono text-blue-300/60 bg-blue-500/10 px-2 py-1 rounded-md truncate">
            {data.codeSnippet}
          </div>
        )}
        {data.lineRef && (
          <span className="text-[9px] text-blue-400/50 font-mono">Line {data.lineRef}</span>
        )}
      </div>
      <Handle type="target" position={Position.Top} style={{ ...handleStyle, background: '#3b82f6', borderColor: '#2563eb' }} />
      <Handle type="source" position={Position.Bottom} style={{ ...handleStyle, background: '#3b82f6', borderColor: '#2563eb' }} />
    </div>
  );
}

function DecisionNode({ data }) {
  return (
    <div className="relative w-[150px] h-[150px] flex items-center justify-center cursor-pointer group">
      <div
        className="absolute inset-0 bg-amber-500/15 border border-amber-500/30 shadow-lg shadow-amber-500/10 transition-all group-hover:bg-amber-500/20 group-hover:shadow-amber-500/20"
        style={{ transform: 'rotate(45deg)', borderRadius: 12 }}
      />
      <div className="relative z-10 text-amber-200 text-sm font-medium text-center flex flex-col items-center gap-1 px-2">
        <Diamond size={14} className="text-amber-400" />
        <span className="leading-tight font-semibold">{data.label}</span>
        {data.condition && (
          <span className="text-[9px] text-amber-300/50 font-mono max-w-[100px] truncate">{data.condition}</span>
        )}
      </div>
      <Handle type="target" position={Position.Top} style={{ ...handleStyle, background: '#f59e0b', borderColor: '#d97706' }} />
      <Handle type="source" position={Position.Bottom} style={{ ...handleStyle, background: '#f59e0b', borderColor: '#d97706' }} />
      <Handle type="source" position={Position.Right} id="right" style={{ ...handleStyle, background: '#f59e0b', borderColor: '#d97706' }} />
      <Handle type="source" position={Position.Left} id="left" style={{ ...handleStyle, background: '#f59e0b', borderColor: '#d97706' }} />
    </div>
  );
}

function LoopNode({ data }) {
  return (
    <div className="group">
      <div className="px-5 py-3 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-200 text-sm font-medium flex flex-col gap-1.5 min-w-[150px] max-w-[280px] shadow-lg shadow-purple-500/10 cursor-pointer transition-all hover:bg-purple-500/20">
        <div className="flex items-center gap-2">
          <RefreshCw size={14} className="text-purple-400 shrink-0" />
          <span className="font-semibold">{data.label}</span>
        </div>
        {data.codeSnippet && (
          <div className="text-[10px] font-mono text-purple-300/60 bg-purple-500/10 px-2 py-1 rounded-md truncate">
            {data.codeSnippet}
          </div>
        )}
        {data.complexity && (
          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-mono w-fit">{data.complexity}</span>
        )}
      </div>
      <Handle type="target" position={Position.Top} style={{ ...handleStyle, background: '#a855f7', borderColor: '#9333ea' }} />
      <Handle type="source" position={Position.Bottom} style={{ ...handleStyle, background: '#a855f7', borderColor: '#9333ea' }} />
    </div>
  );
}

function FunctionNode({ data }) {
  return (
    <div className="group">
      <div className="px-5 py-3 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-200 text-sm font-medium flex flex-col gap-1.5 min-w-[160px] max-w-[300px] shadow-lg shadow-cyan-500/10 cursor-pointer transition-all hover:bg-cyan-500/20 hover:shadow-cyan-500/20">
        <div className="flex items-center gap-2">
          <FunctionSquare size={14} className="text-cyan-400 shrink-0" />
          <span className="font-semibold">{data.label}</span>
        </div>
        {data.description && (
          <span className="text-[10px] text-cyan-300/60 leading-relaxed">{data.description}</span>
        )}
        {data.complexity && (
          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono w-fit">{data.complexity}</span>
        )}
      </div>
      <Handle type="target" position={Position.Top} style={{ ...handleStyle, background: '#06b6d4', borderColor: '#0891b2' }} />
      <Handle type="source" position={Position.Bottom} style={{ ...handleStyle, background: '#06b6d4', borderColor: '#0891b2' }} />
    </div>
  );
}

function ReturnNode({ data }) {
  return (
    <div className="px-5 py-3 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-200 text-sm font-medium flex items-center gap-2 min-w-[120px] shadow-lg shadow-orange-500/10 cursor-pointer transition-all hover:bg-orange-500/20">
      <CornerDownLeft size={14} className="text-orange-400 shrink-0" />
      <span>{data.label}</span>
      <Handle type="target" position={Position.Top} style={{ ...handleStyle, background: '#f97316', borderColor: '#ea580c' }} />
      <Handle type="source" position={Position.Bottom} style={{ ...handleStyle, background: '#f97316', borderColor: '#ea580c' }} />
    </div>
  );
}

/* ─── node type registry ─── */
const nodeTypes = {
  start: StartNode,
  end: EndNode,
  process: ProcessNode,
  decision: DecisionNode,
  loop: LoopNode,
  function: FunctionNode,
  return: ReturnNode,
};

const defaultEdgeOptions = {
  animated: true,
  style: { stroke: '#7c3aed', strokeWidth: 2 },
};

/* ─── Legend ─── */
const LEGEND_ITEMS = [
  { type: 'start', color: '#10b981', label: 'Start / End' },
  { type: 'function', color: '#06b6d4', label: 'Function' },
  { type: 'process', color: '#3b82f6', label: 'Process' },
  { type: 'decision', color: '#f59e0b', label: 'Decision' },
  { type: 'loop', color: '#a855f7', label: 'Loop' },
  { type: 'return', color: '#f97316', label: 'Return' },
];

/* ─── Detail Panel ─── */
function NodeDetailPanel({ node, onClose }) {
  if (!node) return null;
  const data = node.data;
  const typeColors = {
    start: 'border-emerald-500/30', end: 'border-red-500/30',
    process: 'border-blue-500/30', decision: 'border-amber-500/30',
    loop: 'border-purple-500/30', function: 'border-cyan-500/30',
    return: 'border-orange-500/30',
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className={`absolute top-4 right-4 z-20 w-80 glass-strong shadow-2xl border ${typeColors[node.type] || 'border-white/[0.06]'}`}
      style={{ borderRadius: 16 }}
    >
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Info size={14} className="text-violet-400" />
            Node Details
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/[0.1] text-slate-400 hover:text-white transition-colors">
            <X size={14} />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-medium">Label</span>
            <p className="text-sm text-white font-medium mt-0.5">{data.label}</p>
          </div>

          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-medium">Type</span>
            <p className="text-sm text-slate-300 mt-0.5 capitalize">{node.type}</p>
          </div>

          {data.codeSnippet && (
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-medium flex items-center gap-1">
                <Code2 size={10} /> Code
              </span>
              <pre className="mt-1 p-2 rounded-lg bg-white/[0.03] border border-white/[0.04] text-xs text-slate-300 font-mono overflow-x-auto">
                {data.codeSnippet}
              </pre>
            </div>
          )}

          {data.description && (
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-medium">Description</span>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{data.description}</p>
            </div>
          )}

          {data.lineRef && (
            <div className="flex items-center gap-2">
              <Hash size={10} className="text-slate-500" />
              <span className="text-xs text-slate-400">Line {data.lineRef}</span>
            </div>
          )}

          {data.complexity && (
            <div className="flex items-center gap-2">
              <Zap size={10} className="text-violet-400" />
              <span className="text-xs text-violet-300 font-mono">{data.complexity}</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/* ─── main component ─── */
export default function FlowchartTab({ data }) {
  const [selectedNode, setSelectedNode] = useState(null);
  const [nodes, setNodes, onNodesChange] = useNodesState(data?.nodes ?? []);
  const [edges, setEdges, onEdgesChange] = useEdgesState(data?.edges ?? []);

  useEffect(() => {
    setNodes(data?.nodes ?? []);
    setEdges(data?.edges ?? []);
    setSelectedNode(null);
  }, [data, setEdges, setNodes]);

  /* empty state */
  if (!data || !data.nodes || data.nodes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <GitBranch size={48} className="text-violet-500 mb-4 animate-pulse" />
        <h3 className="text-xl font-semibold text-white mb-2">No Flowchart Data</h3>
        <p className="text-slate-400 max-w-sm">The analysis did not produce a flowchart. Try with code that has control flow logic.</p>
      </div>
    );
  }

  const minimapStyle = useMemo(() => ({
    nodeColor: (n) => {
      const colors = { start: '#10b981', end: '#ef4444', process: '#3b82f6', decision: '#f59e0b', loop: '#a855f7', function: '#06b6d4', return: '#f97316' };
      return colors[n.type] ?? '#64748b';
    },
  }), []);

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative w-full rounded-2xl overflow-hidden border border-white/[0.06]"
      style={{ height: 'calc(100vh - 200px)' }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        onNodeClick={onNodeClick}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        proOptions={{ hideAttribution: true }}
        className="bg-bg-primary"
      >
        <Background variant="dots" gap={24} size={1} color="rgba(255,255,255,0.04)" />
        <Controls showInteractive={false} />
        <MiniMap
          nodeColor={minimapStyle.nodeColor}
          maskColor="rgba(10,10,15,0.85)"
          pannable
          zoomable
        />
      </ReactFlow>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 z-10 glass-strong p-3 rounded-xl shadow-lg">
        <span className="text-[10px] text-slate-500 uppercase tracking-wider font-medium mb-2 block">Legend</span>
        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
          {LEGEND_ITEMS.map(item => (
            <div key={item.type} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
              <span className="text-[10px] text-slate-400">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Node stats */}
      <div className="absolute top-4 left-4 z-10 glass-strong px-3 py-2 rounded-xl shadow-lg">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-violet-400" />
            <span className="text-[10px] text-slate-400">{nodes.length} nodes</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-cyan-400" />
            <span className="text-[10px] text-slate-400">{edges.length} edges</span>
          </div>
        </div>
      </div>

      {/* Detail Panel */}
      <AnimatePresence>
        {selectedNode && (
          <NodeDetailPanel
            node={selectedNode}
            onClose={() => setSelectedNode(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
