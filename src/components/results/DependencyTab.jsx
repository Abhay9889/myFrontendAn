import { useEffect, useRef, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import * as d3 from 'd3';
import { Network, Info } from 'lucide-react';

const TYPE_COLORS = {
  function: '#8b5cf6',
  import: '#22d3ee',
  class: '#f59e0b',
  external: '#10b981',
  module: '#3b82f6',
  variable: '#ec4899',
  default: '#64748b',
};

export default function DependencyTab({ data }) {
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const [tooltip, setTooltip] = useState(null);
  const simulationRef = useRef(null);

  /* ── extract unique nodes & links ── */
  const { nodes, links } = useMemo(() => {
    if (!data || !Array.isArray(data) || data.length === 0) return { nodes: [], links: [] };

    const nodeMap = new Map();
    const linkArr = [];

    data.forEach((d) => {
      if (!nodeMap.has(d.source)) {
        nodeMap.set(d.source, { id: d.source, type: d.sourceType ?? d.type ?? 'default', connections: 0 });
      }
      if (!nodeMap.has(d.target)) {
        nodeMap.set(d.target, { id: d.target, type: d.targetType ?? d.type ?? 'default', connections: 0 });
      }
      nodeMap.get(d.source).connections++;
      nodeMap.get(d.target).connections++;
      linkArr.push({ source: d.source, target: d.target, type: d.type });
    });

    return { nodes: Array.from(nodeMap.values()), links: linkArr };
  }, [data]);

  /* ── D3 force simulation ── */
  useEffect(() => {
    if (nodes.length === 0 || !svgRef.current || !containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight || 500;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('width', width).attr('height', height);

    const g = svg.append('g');

    /* zoom */
    const zoom = d3.zoom()
      .scaleExtent([0.3, 4])
      .on('zoom', (event) => g.attr('transform', event.transform));
    svg.call(zoom);

    /* arrow markers */
    g.append('defs').append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '0 0 10 10')
      .attr('refX', 20)
      .attr('refY', 5)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M 0 0 L 10 5 L 0 10 z')
      .attr('fill', 'rgba(124,58,237,0.5)');

    /* links */
    const link = g.append('g')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', 'rgba(124,58,237,0.25)')
      .attr('stroke-width', 1.5)
      .attr('marker-end', 'url(#arrowhead)');

    /* node groups */
    const node = g.append('g')
      .selectAll('g')
      .data(nodes)
      .join('g')
      .style('cursor', 'pointer')
      .call(d3.drag()
        .on('start', (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          d.fx = d.x; d.fy = d.y;
        })
        .on('drag', (event, d) => {
          d.fx = event.x; d.fy = event.y;
        })
        .on('end', (event, d) => {
          if (!event.active) simulation.alphaTarget(0);
          d.fx = null; d.fy = null;
        })
      );

    /* circles */
    node.append('circle')
      .attr('r', (d) => 8 + Math.min(d.connections * 2, 10))
      .attr('fill', (d) => TYPE_COLORS[d.type] ?? TYPE_COLORS.default)
      .attr('fill-opacity', 0.25)
      .attr('stroke', (d) => TYPE_COLORS[d.type] ?? TYPE_COLORS.default)
      .attr('stroke-width', 2);

    /* labels */
    node.append('text')
      .text((d) => d.id)
      .attr('dx', (d) => 12 + Math.min(d.connections * 2, 10))
      .attr('dy', 4)
      .attr('fill', '#94a3b8')
      .attr('font-size', '11px')
      .attr('font-family', "'Inter', sans-serif");

    /* tooltip events */
    node
      .on('mouseenter', (event, d) => {
        const rect = container.getBoundingClientRect();
        setTooltip({
          name: d.id,
          type: d.type,
          connections: d.connections,
          x: event.clientX - rect.left,
          y: event.clientY - rect.top - 10,
        });
        d3.select(event.currentTarget).select('circle')
          .transition().duration(200)
          .attr('fill-opacity', 0.5)
          .attr('stroke-width', 3);
      })
      .on('mouseleave', (event) => {
        setTooltip(null);
        d3.select(event.currentTarget).select('circle')
          .transition().duration(200)
          .attr('fill-opacity', 0.25)
          .attr('stroke-width', 2);
      });

    /* simulation */
    const simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id((d) => d.id).distance(100))
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collide', d3.forceCollide(30))
      .on('tick', () => {
        link
          .attr('x1', (d) => d.source.x)
          .attr('y1', (d) => d.source.y)
          .attr('x2', (d) => d.target.x)
          .attr('y2', (d) => d.target.y);
        node.attr('transform', (d) => `translate(${d.x},${d.y})`);
      });

    simulationRef.current = simulation;

    /* center view */
    svg.call(zoom.transform, d3.zoomIdentity.translate(0, 0).scale(0.85));

    return () => {
      simulation.stop();
    };
  }, [nodes, links]);

  /* ── empty state ── */
  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <Network size={48} className="text-violet-500 mb-4 animate-pulse-glow" />
        <h3 className="text-xl font-semibold text-white mb-2">No Dependency Data</h3>
        <p className="text-slate-400 max-w-sm">No dependency relationships were found. Try with code that has imports, function calls, or class hierarchies.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* legend */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass p-3 flex flex-wrap items-center gap-5"
      >
        <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Legend:</span>
        {Object.entries(TYPE_COLORS).filter(([k]) => k !== 'default').map(([type, color]) => (
          <div key={type} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color, opacity: 0.8 }} />
            <span className="text-xs text-slate-400 capitalize">{type}</span>
          </div>
        ))}
      </motion.div>

      {/* graph container */}
      <motion.div
        ref={containerRef}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="glass overflow-hidden relative"
        style={{ height: 'calc(100vh - 280px)', minHeight: 400 }}
      >
        <svg ref={svgRef} className="w-full h-full" />

        {/* tooltip */}
        {tooltip && (
          <div
            className="absolute glass-strong p-3 pointer-events-none z-20 shadow-xl text-xs space-y-1"
            style={{ left: tooltip.x, top: tooltip.y, transform: 'translate(-50%, -100%)' }}
          >
            <p className="text-white font-medium font-mono">{tooltip.name}</p>
            <p className="text-slate-400">
              Type: <span className="capitalize" style={{ color: TYPE_COLORS[tooltip.type] }}>{tooltip.type}</span>
            </p>
            <p className="text-slate-400">Connections: <span className="text-white">{tooltip.connections}</span></p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
