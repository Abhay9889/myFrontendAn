import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap, BookOpen, Code2, HelpCircle, CheckCircle2,
  XCircle, ChevronRight, Sparkles, Brain, ListOrdered
} from 'lucide-react';

const TABS = [
  { id: 'overview', label: 'Overview', icon: Sparkles },
  { id: 'concepts', label: 'Concepts', icon: Brain },
  { id: 'lineByLine', label: 'Line by Line', icon: ListOrdered },
  { id: 'quiz', label: 'Quiz', icon: HelpCircle },
];

/* ─── concept card ─── */
function ConceptCard({ concept, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08, duration: 0.35 }}
      className="glass glass-hover p-5"
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="p-1.5 rounded-lg bg-violet-500/10">
          <BookOpen size={14} className="text-violet-400" />
        </div>
        <h4 className="text-sm font-semibold text-white">{concept.name}</h4>
      </div>
      <p className="text-xs text-slate-400 leading-relaxed mb-3">{concept.explanation}</p>
      {concept.example && (
        <pre className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.04] text-xs text-cyan-300 font-mono overflow-x-auto">
          {concept.example}
        </pre>
      )}
    </motion.div>
  );
}

/* ─── line-by-line row ─── */
function LineRow({ entry, index }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.03, duration: 0.25 }}
      className="border-b border-white/[0.04] last:border-0"
    >
      <div
        className="flex items-start gap-3 p-3 cursor-pointer hover:bg-white/[0.03] transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="w-8 text-right text-xs text-slate-600 font-mono shrink-0 pt-0.5">L{entry.line}</span>
        <pre className="flex-1 text-xs font-mono text-slate-300 whitespace-pre-wrap break-all">{entry.code}</pre>
        <motion.div
          animate={{ rotate: expanded ? 90 : 0 }}
          transition={{ duration: 0.15 }}
          className="text-slate-600 shrink-0 mt-0.5"
        >
          <ChevronRight size={14} />
        </motion.div>
      </div>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-3 pb-3 ml-11"
          >
            <div className="p-3 rounded-lg bg-violet-500/5 border border-violet-500/10">
              <p className="text-xs text-slate-300 leading-relaxed">{entry.explanation}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ─── quiz question ─── */
function QuizQuestion({ question, index }) {
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const isCorrect = selected === question.correct;

  const handleSelect = (optionIndex) => {
    if (revealed) return;
    setSelected(optionIndex);
    setRevealed(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.35 }}
      className="glass p-5"
    >
      <div className="flex items-start gap-3 mb-4">
        <div className="w-7 h-7 rounded-lg bg-violet-500/15 flex items-center justify-center shrink-0">
          <span className="text-xs font-bold text-violet-300">{index + 1}</span>
        </div>
        <p className="text-sm text-white font-medium leading-relaxed">{question.question}</p>
      </div>

      <div className="space-y-2 ml-10">
        {question.options.map((option, i) => {
          let optionStyle = 'bg-white/[0.03] border-white/[0.06] text-slate-400 hover:bg-white/[0.06] hover:text-white';
          if (revealed) {
            if (i === question.correct) {
              optionStyle = 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300';
            } else if (i === selected && !isCorrect) {
              optionStyle = 'bg-red-500/10 border-red-500/30 text-red-300';
            } else {
              optionStyle = 'bg-white/[0.02] border-white/[0.04] text-slate-600';
            }
          }

          return (
            <button
              key={i}
              onClick={() => handleSelect(i)}
              disabled={revealed}
              className={`w-full text-left px-4 py-2.5 rounded-lg border text-xs font-medium transition-all ${optionStyle} ${revealed ? 'cursor-default' : 'cursor-pointer'}`}
            >
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center shrink-0 text-[10px]">
                  {String.fromCharCode(65 + i)}
                </span>
                <span>{option}</span>
                {revealed && i === question.correct && (
                  <CheckCircle2 size={14} className="ml-auto text-emerald-400" />
                )}
                {revealed && i === selected && !isCorrect && i !== question.correct && (
                  <XCircle size={14} className="ml-auto text-red-400" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* explanation */}
      <AnimatePresence>
        {revealed && question.explanation && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-3 ml-10 p-3 rounded-lg bg-cyan-500/5 border border-cyan-500/10"
          >
            <div className="flex items-center gap-1.5 mb-1">
              {isCorrect ? (
                <CheckCircle2 size={13} className="text-emerald-400" />
              ) : (
                <XCircle size={13} className="text-red-400" />
              )}
              <span className={`text-[10px] uppercase tracking-wider font-medium ${isCorrect ? 'text-emerald-400' : 'text-red-400'}`}>
                {isCorrect ? 'Correct!' : 'Incorrect'}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">{question.explanation}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ─── main component ─── */
export default function TutorTab({ data }) {
  const [activeSection, setActiveSection] = useState('overview');

  if (!data || (!data.summary && !data.concepts?.length && !data.lineByLine?.length && !data.quiz?.length)) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <GraduationCap size={48} className="text-violet-500 mb-4 animate-pulse-glow" />
        <h3 className="text-xl font-semibold text-white mb-2">No Tutor Data</h3>
        <p className="text-slate-400 max-w-sm">Run an analysis to get AI-powered explanations and learning content.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* ── section tabs ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass p-1.5 flex gap-1"
      >
        {TABS.map(tab => {
          const Icon = tab.icon;
          const isActive = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/20'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <Icon size={14} />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </motion.div>

      {/* ── section content ── */}
      <AnimatePresence mode="wait">
        {activeSection === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-4"
          >
            <div className="glass p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-xl bg-violet-500/10">
                  <GraduationCap size={20} className="text-violet-400" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">AI Tutor</h3>
                  <p className="text-xs text-slate-500">Your personal code teacher</p>
                </div>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{data.summary}</p>
            </div>

            {/* quick stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: 'Concepts', value: data.concepts?.length ?? 0, icon: Brain, color: 'text-violet-400 bg-violet-500/10' },
                { label: 'Lines Explained', value: data.lineByLine?.length ?? 0, icon: ListOrdered, color: 'text-cyan-400 bg-cyan-500/10' },
                { label: 'Quiz Questions', value: data.quiz?.length ?? 0, icon: HelpCircle, color: 'text-amber-400 bg-amber-500/10' },
                { label: 'Topics', value: [...new Set((data.concepts ?? []).map(c => c.name))].length, icon: BookOpen, color: 'text-emerald-400 bg-emerald-500/10' },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="glass p-4 text-center"
                >
                  <stat.icon size={18} className={`mx-auto mb-2 ${stat.color.split(' ')[0]}`} />
                  <p className="text-2xl font-bold text-white font-mono">{stat.value}</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">{stat.label}</p>
                </motion.div>
              ))}
            </div>

            {/* AI Scope & Learning Path */}
            {data.scope && (
              <div className="glass p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-1.5 rounded-lg bg-emerald-500/10">
                    <BookOpen size={14} className="text-emerald-400" />
                  </div>
                  <h4 className="text-sm font-semibold text-white">Scope & Learning Path</h4>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{data.scope}</p>
              </div>
            )}
          </motion.div>
        )}

        {activeSection === 'concepts' && (
          <motion.div
            key="concepts"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-3"
          >
            {(data.concepts ?? []).length > 0 ? (
              data.concepts.map((concept, i) => (
                <ConceptCard key={concept.name + i} concept={concept} index={i} />
              ))
            ) : (
              <div className="glass p-8 text-center">
                <p className="text-sm text-slate-400">No concepts extracted from this code.</p>
              </div>
            )}
          </motion.div>
        )}

        {activeSection === 'lineByLine' && (
          <motion.div
            key="lineByLine"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <div className="glass overflow-hidden">
              <div className="px-4 py-3 border-b border-white/[0.06] flex items-center gap-2">
                <Code2 size={14} className="text-cyan-400" />
                <span className="text-xs font-medium text-slate-300">Click any line for an explanation</span>
                <span className="text-xs text-slate-600 ml-auto">{(data.lineByLine ?? []).length} lines</span>
              </div>
              <div className="max-h-[60vh] overflow-y-auto">
                {(data.lineByLine ?? []).map((entry, i) => (
                  <LineRow key={`${entry.line}-${i}`} entry={entry} index={i} />
                ))}
                {(data.lineByLine ?? []).length === 0 && (
                  <div className="p-8 text-center">
                    <p className="text-sm text-slate-400">No line-by-line data available.</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {activeSection === 'quiz' && (
          <motion.div
            key="quiz"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-4"
          >
            <div className="glass p-4 flex items-center gap-3">
              <HelpCircle size={16} className="text-amber-400" />
              <div>
                <h3 className="text-sm font-semibold text-white">Knowledge Check</h3>
                <p className="text-xs text-slate-500">Test your understanding of this code</p>
              </div>
            </div>
            {(data.quiz ?? []).length > 0 ? (
              data.quiz.map((q, i) => (
                <QuizQuestion key={i} question={q} index={i} />
              ))
            ) : (
              <div className="glass p-8 text-center">
                <p className="text-sm text-slate-400">No quiz questions generated for this code.</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
