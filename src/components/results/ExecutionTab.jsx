import { useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play, Pause, SkipBack, SkipForward, Gauge,
  Variable, MessageSquare, Film, ChevronDown
} from 'lucide-react';
import useAppStore from '../../store/appStore.js';

const SPEEDS = [0.5, 1, 2, 3];

export default function ExecutionTab({ data, code }) {
  const {
    executionStep, isPlaying, playbackSpeed,
    setExecutionStep, setIsPlaying, setPlaybackSpeed,
    nextStep, prevStep,
  } = useAppStore();

  const intervalRef = useRef(null);
  const codeContainerRef = useRef(null);

  const steps = data?.steps ?? [];
  const codeLines = useMemo(() => (code ?? '').split('\n'), [code]);
  const currentStep = steps[executionStep] ?? null;
  const totalSteps = steps.length;

  /* ── auto-play ── */
  useEffect(() => {
    if (isPlaying && totalSteps > 0) {
      intervalRef.current = setInterval(() => {
        const state = useAppStore.getState();
        if (state.executionStep >= totalSteps - 1) {
          setIsPlaying(false);
        } else {
          nextStep();
        }
      }, 1000 / playbackSpeed);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, playbackSpeed, totalSteps]);

  /* ── scroll highlighted line into view ── */
  useEffect(() => {
    if (!currentStep || !codeContainerRef.current) return;
    const lineEl = codeContainerRef.current.querySelector(`[data-line="${currentStep.line}"]`);
    if (lineEl) lineEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [executionStep, currentStep]);

  /* ── empty state ── */
  if (!data || totalSteps === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <Film size={48} className="text-violet-500 mb-4 animate-pulse-glow" />
        <h3 className="text-xl font-semibold text-white mb-2">No Execution Data</h3>
        <p className="text-slate-400 max-w-sm">Code Movie Mode requires execution trace data. Try analyzing code with function calls and variable assignments.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* ── playback controls ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass p-3 flex items-center justify-between gap-4 flex-wrap"
      >
        <div className="flex items-center gap-2">
          <button
            onClick={prevStep}
            disabled={executionStep === 0}
            className="p-2 rounded-lg hover:bg-white/[0.06] text-slate-400 hover:text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <SkipBack size={18} />
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white transition-colors shadow-lg shadow-violet-600/20"
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>

          <button
            onClick={nextStep}
            disabled={executionStep >= totalSteps - 1}
            className="p-2 rounded-lg hover:bg-white/[0.06] text-slate-400 hover:text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <SkipForward size={18} />
          </button>
        </div>

        {/* step counter */}
        <div className="text-sm text-slate-400 font-mono">
          Step <span className="text-white font-semibold">{executionStep + 1}</span> / {totalSteps}
        </div>

        {/* speed selector */}
        <div className="flex items-center gap-1.5">
          <Gauge size={14} className="text-slate-500" />
          {SPEEDS.map((s) => (
            <button
              key={s}
              onClick={() => setPlaybackSpeed(s)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                playbackSpeed === s
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </motion.div>

      {/* ── main panels ── */}
      <div className="grid lg:grid-cols-5 gap-4" style={{ minHeight: 420 }}>
        {/* code panel (3/5) */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-3 glass overflow-hidden flex flex-col"
        >
          <div className="px-4 py-2.5 border-b border-white/[0.06] flex items-center gap-2 text-xs text-slate-500 shrink-0">
            <Film size={13} className="text-violet-400" />
            <span className="font-medium text-slate-300">Code View</span>
          </div>

          <div ref={codeContainerRef} className="overflow-auto flex-1 font-mono text-sm">
            {codeLines.map((line, i) => {
              const lineNum = i + 1;
              const isActive = currentStep?.line === lineNum;
              return (
                <div
                  key={i}
                  data-line={lineNum}
                  className={`flex transition-colors duration-200 ${
                    isActive ? 'code-line-highlight bg-violet-500/15' : 'hover:bg-white/[0.02]'
                  }`}
                >
                  <span className={`w-12 shrink-0 text-right pr-3 py-0.5 select-none text-xs leading-6 ${
                    isActive ? 'text-violet-400 font-semibold' : 'text-slate-600'
                  }`}>
                    {lineNum}
                  </span>
                  <pre className={`py-0.5 leading-6 whitespace-pre-wrap ${
                    isActive ? 'text-white' : 'text-slate-400'
                  }`}>
                    {line || ' '}
                  </pre>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* variable inspector (2/5) */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 glass overflow-hidden flex flex-col"
        >
          <div className="px-4 py-2.5 border-b border-white/[0.06] flex items-center gap-2 text-xs text-slate-500 shrink-0">
            <Variable size={13} className="text-cyan-400" />
            <span className="font-medium text-slate-300">Variable Inspector</span>
          </div>

          <div className="overflow-auto flex-1 p-4">
            {currentStep?.variables && Object.keys(currentStep.variables).length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-slate-500 text-xs uppercase tracking-wider">
                    <th className="text-left pb-3 font-medium">Name</th>
                    <th className="text-left pb-3 font-medium">Value</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence mode="popLayout">
                    {Object.entries(currentStep.variables).map(([key, val]) => (
                      <motion.tr
                        key={key}
                        initial={{ opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -8 }}
                        layout
                        className="border-t border-white/[0.04]"
                      >
                        <td className="py-2 font-mono text-violet-300">{key}</td>
                        <td className="py-2 font-mono text-cyan-300">
                          {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            ) : (
              <p className="text-sm text-slate-600 italic text-center pt-8">No variables at this step.</p>
            )}
          </div>
        </motion.div>
      </div>

      {/* ── explanation ── */}
      <AnimatePresence mode="wait">
        {currentStep?.explanation && (
          <motion.div
            key={executionStep}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="glass p-4 flex items-start gap-3"
          >
            <MessageSquare size={16} className="text-violet-400 mt-0.5 shrink-0" />
            <div>
              <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Explanation</span>
              <p className="text-sm text-slate-300 mt-1 leading-relaxed">{currentStep.explanation}</p>
              {currentStep.action && (
                <span className="inline-block mt-2 px-2 py-0.5 rounded text-xs font-mono bg-violet-500/10 text-violet-300 border border-violet-500/20">
                  {currentStep.action}
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── timeline scrubber ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="glass p-4"
      >
        <input
          type="range"
          min={0}
          max={totalSteps - 1}
          value={executionStep}
          onChange={(e) => setExecutionStep(Number(e.target.value))}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, #7c3aed ${(executionStep / (totalSteps - 1)) * 100}%, rgba(255,255,255,0.06) ${(executionStep / (totalSteps - 1)) * 100}%)`,
          }}
        />
        {/* tick marks */}
        <div className="flex justify-between mt-2 px-0.5">
          {steps.map((_, i) => (
            <button
              key={i}
              onClick={() => setExecutionStep(i)}
              className={`w-1.5 h-1.5 rounded-full transition-colors ${
                i <= executionStep ? 'bg-violet-500' : 'bg-white/10'
              } ${i === executionStep ? 'ring-2 ring-violet-400/50 scale-150' : ''}`}
              style={{ display: totalSteps > 40 && i % Math.ceil(totalSteps / 40) !== 0 && i !== executionStep ? 'none' : undefined }}
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
