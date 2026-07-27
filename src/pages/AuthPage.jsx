import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, Eye, EyeOff, ArrowLeft, LogIn, UserPlus, Loader2, Shield, Zap, GitBranch, Building2, GraduationCap, Wifi, WifiOff } from 'lucide-react';
import AnimatedTrishul from '../components/common/AnimatedTrishul.jsx';
import useAuthStore from '../store/authStore.js';

const featurePills = [
  { icon: GitBranch, label: 'Flowcharts' },
  { icon: Zap, label: 'AI Analysis' },
  { icon: Shield, label: 'Security Scan' },
];

export default function AuthPage() {
  const navigate = useNavigate();
  const { login, register, googleLogin, isLoading, error, clearError, isAuthenticated, backendOnline, checkBackend } = useAuthStore();

  const GOOGLE_CLIENT_ID = '33640200163-uiu3cs2ndgo2p1ejn6np2m43rd5qks5l.apps.googleusercontent.com';

  const handleGoogleResponse = useCallback(async (response) => {
    if (response.credential) {
      const success = await googleLogin(response.credential);
      if (success) navigate('/dashboard');
    }
  }, [googleLogin, navigate]);

  useEffect(() => {
    const initGoogle = () => {
      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleResponse,
        });
      }
    };
    if (window.google?.accounts?.id) {
      initGoogle();
    } else {
      const timer = setInterval(() => {
        if (window.google?.accounts?.id) { initGoogle(); clearInterval(timer); }
      }, 100);
      return () => clearInterval(timer);
    }
  }, [handleGoogleResponse]);

  // Check backend connectivity on mount
  useEffect(() => {
    checkBackend();
  }, []);

  const handleGoogleClick = () => {
    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt();
    } else {
      clearError();
      useAuthStore.setState({ error: 'Google Sign-In is still loading. Please try again.' });
    }
  };

  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [branch, setBranch] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [shakeError, setShakeError] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard');
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (error) {
      setShakeError(true);
      const timer = setTimeout(() => setShakeError(false), 600);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    let success;
    if (isSignUp) {
      success = await register(name, email, password, branch, collegeName);
    } else {
      success = await login(email, password);
    }
    if (success) navigate('/dashboard');
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    clearError();
    setPassword('');
  };

  return (
    <div className="relative flex min-h-screen overflow-hidden" style={{ background: '#0a0a0f' }}>

      {/* ═══ LEFT SIDE — AUTH FORM ═══ */}
      <div className="flex w-full flex-col items-center justify-center min-h-screen min-h-dvh px-4 py-10 relative z-10 lg:w-1/2">
        {/* Ambient blobs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute rounded-full blur-[150px]" style={{ top: '-15%', left: '15%', width: '500px', height: '500px', background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)', opacity: 0.1 }} />
          <div className="absolute rounded-full blur-[120px]" style={{ bottom: '-10%', right: '10%', width: '400px', height: '400px', background: 'radial-gradient(circle, #22d3ee 0%, transparent 70%)', opacity: 0.07 }} />
        </div>
        {/* Grid overlay */}
        <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

        {/* Back to Home */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="absolute top-6 left-6"
        >
          <Link to="/" className="flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-white">
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </Link>
        </motion.div>

        {/* Backend Status Indicator */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="absolute top-6 right-6"
        >
          <div className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium backdrop-blur-sm border transition-all ${
            backendOnline === null
              ? 'border-slate-700 bg-slate-800/50 text-slate-400'
              : backendOnline
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-400'
          }`}>
            {backendOnline === null ? (
              <Loader2 size={12} className="animate-spin" />
            ) : backendOnline ? (
              <Wifi size={12} />
            ) : (
              <WifiOff size={12} />
            )}
            <span>
              {backendOnline === null ? 'Checking...' : backendOnline ? 'Server Online' : 'Offline Mode'}
            </span>
          </div>
        </motion.div>

        {/* Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className={`auth-card w-full max-w-md ${shakeError ? 'animate-shake' : ''}`}
          style={{ padding: 'clamp(28px, 5vw, 40px)' }}
        >
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-7 flex flex-col items-center gap-3"
          >
            <AnimatedTrishul size={44} />
            <div className="text-center">
              <h1 className="text-2xl font-bold text-white">
                Code<span className="gradient-text-static">Flow</span>
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                {isSignUp ? 'Create your account' : 'Welcome back'}
              </p>
            </div>
          </motion.div>

          {/* Tab Toggle */}
          <div className="mb-6 flex rounded-xl p-1" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <button
              onClick={() => { if (isSignUp) toggleMode(); }}
              className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition-all duration-300 ${
                !isSignUp ? 'bg-violet-500/15 text-violet-300 shadow-sm' : 'text-slate-500 hover:text-slate-300 hover:bg-white/[0.05]'
              }`}
              style={{ cursor: 'pointer' }}
            >
              Sign In
            </button>
            <button
              onClick={() => { if (!isSignUp) toggleMode(); }}
              className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition-all duration-300 ${
                isSignUp ? 'bg-violet-500/15 text-violet-300 shadow-sm' : 'text-slate-500 hover:text-slate-300 hover:bg-white/[0.05]'
              }`}
              style={{ cursor: 'pointer' }}
            >
              Sign Up
            </button>
          </div>

          {/* Error Message */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: -10, height: 0 }}
                className="mb-4 overflow-hidden rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3"
              >
                <p className="text-sm text-red-300">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={isSignUp ? 'signup' : 'login'}
                initial={{ opacity: 0, x: isSignUp ? 20 : -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: isSignUp ? -20 : 20 }}
                transition={{ duration: 0.25 }}
                className="space-y-3"
              >
                {/* Name (signup only) */}
                {isSignUp && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="relative overflow-hidden"
                  >
                    <User size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" style={{ zIndex: 1 }} />
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input-field"
                      required={isSignUp}
                      autoComplete="name"
                    />
                  </motion.div>
                )}

                {/* Email */}
                <div className="relative">
                  <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field"
                    required
                    autoComplete="email"
                  />
                </div>

                {/* Password */}
                <div className="relative">
                  <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder={isSignUp ? 'Password (min 6 characters)' : 'Password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input-field"
                    style={{ paddingRight: '44px' }}
                    required
                    minLength={isSignUp ? 6 : 1}
                    autoComplete={isSignUp ? 'new-password' : 'current-password'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 transition-colors hover:text-slate-300"
                    style={{ cursor: 'pointer' }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {/* Additional signup fields */}
                {isSignUp && (
                  <>
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="grid grid-cols-2 gap-3 overflow-hidden"
                    >
                      {/* Branch */}
                      <div className="relative">
                        <GraduationCap size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input
                          type="text"
                          placeholder="Branch (e.g. CSE)"
                          value={branch}
                          onChange={(e) => setBranch(e.target.value)}
                          className="input-field"
                          autoComplete="off"
                        />
                      </div>

                      {/* College Name */}
                      <div className="relative">
                        <Building2 size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input
                          type="text"
                          placeholder="College Name"
                          value={collegeName}
                          onChange={(e) => setCollegeName(e.target.value)}
                          className="input-field"
                          autoComplete="organization"
                        />
                      </div>
                    </motion.div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full justify-center py-3.5 text-base"
              style={{ marginTop: '20px', cursor: 'pointer' }}
            >
              {isLoading ? (
                <Loader2 size={20} className="relative z-10 animate-spin" />
              ) : isSignUp ? (
                <UserPlus size={18} className="relative z-10" />
              ) : (
                <LogIn size={18} className="relative z-10" />
              )}
              <span>{isLoading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}</span>
            </button>
          </form>

          {/* Divider */}
          <div className="divider-text my-5">or continue with</div>

          {/* Social Login */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-2.5 text-sm text-slate-400 transition-all hover:bg-white/[0.08] hover:text-white hover:border-white/[0.12]"
              style={{ cursor: 'pointer' }}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
              GitHub
            </button>
            <button
              type="button"
              onClick={handleGoogleClick}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-2.5 text-sm text-slate-400 transition-all hover:bg-white/[0.08] hover:text-white hover:border-white/[0.12]"
              style={{ cursor: 'pointer' }}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Google
            </button>
          </div>

          {/* Bottom text */}
          <p className="mt-5 text-center text-xs text-slate-600">
            {isSignUp ? (
              <>By creating an account, you agree to our{' '}
                <span className="text-slate-500 cursor-default">Terms of Service</span>
              </>
            ) : (
              <>Don&apos;t have an account?{' '}
                <button onClick={toggleMode} className="text-violet-400 transition-colors hover:text-violet-300" style={{ cursor: 'pointer' }}>
                  Sign up free
                </button>
              </>
            )}
          </p>
        </motion.div>
      </div>

      {/* ═══ RIGHT SIDE — DECORATIVE ═══ */}
      <div className="hidden lg:flex w-1/2 items-center justify-center min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.05) 0%, rgba(10,10,15,1) 50%, rgba(34,211,238,0.05) 100%)' }}>
        {/* Background gradient blobs */}
        <div className="pointer-events-none absolute inset-0">
          <motion.div
            className="absolute rounded-full blur-[150px]"
            style={{ top: '10%', right: '20%', width: '500px', height: '500px', background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)', opacity: 0.15 }}
            animate={{ x: [0, 30, -20, 0], y: [0, -20, 30, 0], scale: [1, 1.1, 0.95, 1] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute rounded-full blur-[120px]"
            style={{ bottom: '10%', left: '20%', width: '400px', height: '400px', background: 'radial-gradient(circle, #22d3ee 0%, transparent 70%)', opacity: 0.1 }}
            animate={{ x: [0, -25, 15, 0], y: [0, 25, -15, 0], scale: [1, 0.95, 1.1, 1] }}
            transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>

        {/* Grid overlay */}
        <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '48px 48px' }} />

        {/* Center content */}
        <div className="relative z-10 flex flex-col items-center gap-10 px-12">
          {/* Animated rings */}
          <div className="relative flex items-center justify-center" style={{ width: '260px', height: '260px' }}>
            {/* Outer ring */}
            <motion.div
              className="absolute inset-0 rounded-full border border-violet-500/10"
              animate={{ rotate: 360, scale: [1, 1.04, 1] }}
              transition={{ rotate: { duration: 25, repeat: Infinity, ease: 'linear' }, scale: { duration: 5, repeat: Infinity, ease: 'easeInOut' } }}
            />
            {/* Middle ring */}
            <motion.div
              className="absolute rounded-full border border-dashed border-cyan-500/10"
              style={{ inset: '24px' }}
              animate={{ rotate: -360 }}
              transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            />
            {/* Logo circle */}
            <div style={{
              width: '160px',
              height: '160px',
              borderRadius: '50%',
              background: 'radial-gradient(circle at 40% 40%, rgba(124,58,237,0.15), rgba(10,10,15,0.9))',
              border: '1px solid rgba(124,58,237,0.2)',
              boxShadow: '0 0 60px rgba(124,58,237,0.2), 0 0 120px rgba(34,211,238,0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <AnimatedTrishul size={72} />
            </div>

            {/* Orbiting feature pills */}
            {featurePills.map((pill, i) => {
              const angle = (i * 120 - 90) * (Math.PI / 180);
              const radius = 115;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              return (
                <motion.div
                  key={pill.label}
                  className="absolute flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-black/60 px-3 py-1.5 text-xs font-medium text-slate-300 backdrop-blur-sm"
                  style={{ left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)`, transform: 'translate(-50%, -50%)' }}
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.5 }}
                >
                  <pill.icon size={12} className="text-violet-400" />
                  {pill.label}
                </motion.div>
              );
            })}
          </div>

          {/* Tagline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-center"
          >
            <h2 className="text-2xl font-bold text-white mb-2">
              Understand Code <span className="gradient-text-static">Visually</span>
            </h2>
            <p className="text-sm text-slate-500 max-w-xs leading-relaxed">
              AI-powered analysis, interactive flowcharts, and deep insights — all in seconds.
            </p>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex gap-8"
          >
            {[
              { value: '10K+', label: 'Developers' },
              { value: '50M+', label: 'Lines Analyzed' },
              { value: '99.9%', label: 'Uptime' },
            ].map(stat => (
              <div key={stat.label} className="text-center">
                <div className="text-xl font-bold text-white">{stat.value}</div>
                <div className="text-xs text-slate-600 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
