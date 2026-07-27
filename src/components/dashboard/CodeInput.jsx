import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import Editor from '@monaco-editor/react';
import { Upload, Github, FileCode, Play, ChevronDown, X, FolderArchive, Loader2 } from 'lucide-react';
import useAppStore from '../../store/appStore.js';

const LANGUAGES = [
  { id: 'javascript', label: 'JavaScript', ext: '.js' },
  { id: 'typescript', label: 'TypeScript', ext: '.ts' },
  { id: 'python', label: 'Python', ext: '.py' },
  { id: 'java', label: 'Java', ext: '.java' },
  { id: 'cpp', label: 'C++', ext: '.cpp' },
  { id: 'csharp', label: 'C#', ext: '.cs' },
  { id: 'go', label: 'Go', ext: '.go' },
  { id: 'php', label: 'PHP', ext: '.php' },
  { id: 'rust', label: 'Rust', ext: '.rs' },
  { id: 'kotlin', label: 'Kotlin', ext: '.kt' },
  { id: 'swift', label: 'Swift', ext: '.swift' },
];

const LANGUAGE_BY_EXTENSION = {
  '.jsx': 'javascript',
  '.tsx': 'typescript',
};

const getLanguageFromFileName = (fileName) => {
  const extension = `.${fileName.split('.').pop()?.toLowerCase() || ''}`;
  return LANGUAGE_BY_EXTENSION[extension] || LANGUAGES.find((lang) => lang.ext === extension)?.id;
};

const SAMPLE_CODE = `function findMaxProfit(prices) {
  let minPrice = Infinity;
  let maxProfit = 0;
  
  for (let i = 0; i < prices.length; i++) {
    if (prices[i] < minPrice) {
      minPrice = prices[i];
    } else if (prices[i] - minPrice > maxProfit) {
      maxProfit = prices[i] - minPrice;
    }
  }
  
  return maxProfit;
}

function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  
  return merge(left, right);
}

function merge(left, right) {
  const result = [];
  let i = 0, j = 0;
  
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) {
      result.push(left[i]);
      i++;
    } else {
      result.push(right[j]);
      j++;
    }
  }
  
  return [...result, ...left.slice(i), ...right.slice(j)];
}`;

export default function CodeInput({ onAnalyze }) {
  const { code, setCode, language, setLanguage, setFileName } = useAppStore();
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [githubUrl, setGithubUrl] = useState('');
  const [githubLoading, setGithubLoading] = useState(false);
  const [githubError, setGithubError] = useState('');

  const handleEditorMount = (editor) => {
    editor.updateOptions({
      fontSize: 14,
      fontFamily: "'JetBrains Mono', monospace",
      minimap: { enabled: true, scale: 1 },
      scrollBeyondLastLine: false,
      padding: { top: 16, bottom: 16 },
      lineNumbers: 'on',
      renderLineHighlight: 'all',
      bracketPairColorization: { enabled: true },
      smoothScrolling: true,
      cursorBlinking: 'smooth',
      cursorSmoothCaretAnimation: 'on',
    });
  };

  const handleFileDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setCode(ev.target.result);
        setFileName(file.name);
        const detectedLanguage = getLanguageFromFileName(file.name);
        if (detectedLanguage) setLanguage(detectedLanguage);
      };
      reader.readAsText(file);
    }
  }, []);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setCode(ev.target.result);
        setFileName(file.name);
        const detectedLanguage = getLanguageFromFileName(file.name);
        if (detectedLanguage) setLanguage(detectedLanguage);
      };
      reader.readAsText(file);
    }
  };

  const handleZipUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setGithubError(`ZIP import is not available yet. Upload an individual source file from ${file.name} instead.`);
    e.target.value = '';
  };

  const handleGithubImport = async () => {
    if (!githubUrl.trim()) return;
    setGithubLoading(true);
    setGithubError('');
    
    try {
      // Parse owner/repo format
      const parts = githubUrl.trim().replace('https://github.com/', '').split('/');
      if (parts.length < 2) throw new Error('Use format: owner/repo');
      
      const owner = parts[0];
      const repo = parts[1];
      
      // Fetch repo contents from GitHub API
      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents`);
      if (!response.ok) throw new Error('Repository not found');
      
      const files = await response.json();
      // Find first code file
      const codeExts = ['.js', '.ts', '.py', '.java', '.cpp', '.cs', '.go', '.php', '.rs', '.kt', '.swift', '.jsx', '.tsx'];
      const codeFile = files.find(f => codeExts.some(ext => f.name.endsWith(ext)));
      
      if (!codeFile) throw new Error('No code files found in repo root');
      
      // Fetch file content
      const fileResp = await fetch(codeFile.download_url);
      const content = await fileResp.text();
      
      setCode(content);
      // Auto-detect language
      setFileName(codeFile.name);
      const detectedLanguage = getLanguageFromFileName(codeFile.name);
      if (detectedLanguage) setLanguage(detectedLanguage);
      
      setGithubUrl('');
    } catch (err) {
      setGithubError(err.message);
    } finally {
      setGithubLoading(false);
    }
  };

  const loadSample = () => {
    setCode(SAMPLE_CODE);
    setLanguage('javascript');
  };

  const selectedLang = LANGUAGES.find(l => l.id === language);

  return (
    <div className="space-y-4">
      {/* Input method cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Upload File */}
        <label className="glass glass-hover p-4 flex items-center gap-3 cursor-pointer transition-all duration-200 hover:scale-[1.02] relative" style={{ zIndex: 1 }}>
          <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center flex-shrink-0">
            <Upload size={18} className="text-violet-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-white">Upload File</p>
            <p className="text-xs text-slate-500">Drop or browse</p>
          </div>
          <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileUpload} accept=".js,.ts,.py,.java,.cpp,.cs,.go,.php,.rs,.kt,.swift,.jsx,.tsx" style={{ zIndex: 2 }} />
        </label>

        {/* Upload ZIP */}
        <label className="glass glass-hover p-4 flex items-center gap-3 cursor-pointer transition-all duration-200 hover:scale-[1.02] relative" style={{ zIndex: 1 }}>
          <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center flex-shrink-0">
            <FolderArchive size={18} className="text-cyan-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-white">Upload ZIP</p>
            <p className="text-xs text-slate-500">Project archive</p>
          </div>
          <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept=".zip" onChange={handleZipUpload} style={{ zIndex: 2 }} />
        </label>

        {/* GitHub Import */}
        <div className="glass glass-hover p-4 flex items-center gap-3 transition-all duration-200 hover:scale-[1.02]">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
            {githubLoading ? (
              <Loader2 size={18} className="text-emerald-400 animate-spin" />
            ) : (
              <Github size={18} className="text-emerald-400" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white">GitHub Import</p>
            <div className="flex items-center gap-1 mt-1">
              <input
                type="text"
                placeholder="owner/repo"
                value={githubUrl}
                onChange={(e) => { setGithubUrl(e.target.value); setGithubError(''); }}
                onKeyDown={(e) => e.key === 'Enter' && handleGithubImport()}
                className="flex-1 min-w-0 bg-transparent border-b border-white/10 text-xs text-slate-300 placeholder-slate-600 outline-none focus:border-violet-500 pb-0.5 transition-colors"
              />
              <button
                onClick={handleGithubImport}
                disabled={githubLoading || !githubUrl.trim()}
                className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-colors disabled:opacity-30"
              >
                Go
              </button>
            </div>
            {githubError && <p className="text-[10px] text-red-400 mt-0.5">{githubError}</p>}
          </div>
        </div>
      </div>

      {/* Editor Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className={`glass relative overflow-hidden transition-all duration-300 ${isDragOver ? 'ring-2 ring-violet-500 ring-offset-2 ring-offset-bg-primary' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleFileDrop}
      >
        {/* Editor toolbar */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <FileCode size={14} className="text-slate-500" />
            {/* Language Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowLangDropdown(!showLangDropdown)}
                className="flex items-center gap-1.5 text-sm text-slate-300 hover:text-white transition-colors"
              >
                {selectedLang?.label}
                <ChevronDown size={12} />
              </button>
              {showLangDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute top-8 left-0 z-50 glass-strong p-1 min-w-[160px] shadow-2xl"
                >
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.id}
                      onClick={() => { setLanguage(lang.id); setShowLangDropdown(false); }}
                      className={`w-full text-left px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        language === lang.id ? 'text-violet-300 bg-violet-500/10' : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={loadSample} className="text-xs text-slate-500 hover:text-violet-400 transition-colors">
              Load Sample
            </button>
            {code && (
              <button onClick={() => setCode('')} className="p-1 text-slate-500 hover:text-white transition-colors">
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Monaco Editor */}
        <div className="h-[450px]">
          <Editor
            height="100%"
            language={language}
            value={code}
            onChange={(val) => setCode(val || '')}
            onMount={handleEditorMount}
            theme="vs-dark"
            options={{
              fontSize: 14,
              fontFamily: "'JetBrains Mono', monospace",
              minimap: { enabled: true },
              scrollBeyondLastLine: false,
              padding: { top: 16 },
              lineNumbers: 'on',
              renderLineHighlight: 'all',
              bracketPairColorization: { enabled: true },
              smoothScrolling: true,
              cursorBlinking: 'smooth',
              automaticLayout: true,
            }}
          />
        </div>

        {/* Drag overlay */}
        {isDragOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-violet-500/5 backdrop-blur-sm flex items-center justify-center z-10"
          >
            <div className="text-center">
              <Upload size={40} className="text-violet-400 mx-auto mb-2" />
              <p className="text-violet-300 font-medium">Drop your file here</p>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Analyze Button */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="flex justify-end"
      >
        <button
          onClick={onAnalyze}
          disabled={!code.trim()}
          className={`btn-primary text-base px-8 py-3.5 ${!code.trim() ? 'opacity-40 cursor-not-allowed' : ''}`}
        >
          <Play size={18} className="relative z-10" />
          <span>Analyze Code</span>
        </button>
      </motion.div>
    </div>
  );
}
