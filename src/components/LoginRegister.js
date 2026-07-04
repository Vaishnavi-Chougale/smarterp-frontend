'use client';
import { useState } from 'react';
import { api } from '../utils/api';
import { Sparkles, ArrowRight, Eye, EyeOff } from 'lucide-react';

export default function LoginRegister({ onAuthSuccess, showToast }) {
  // First screen a new visitor sees is "Create Account".
  const [isLogin, setIsLogin] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isLogin) {
      if (!email || !password) {
        showToast('Please enter both email and password', 'error');
        return;
      }
    } else {
      if (!name || !email || !password) {
        showToast('Please enter name, email and password', 'error');
        return;
      }
    }

    setLoading(true);
    try {
      if (isLogin) {
        const res = await api.login(email, password);
        showToast(res.message || 'Logged in successfully', 'success');
        onAuthSuccess(res.user);
      } else {
        const res = await api.register(name, email, password);
        showToast(res.message || 'Account created! Please sign in.', 'success');
        setIsLogin(true);
        setPassword('');
      }
    } catch (err) {
      showToast(err.message || 'Authentication failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin((prev) => !prev);
    setShowPassword(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b0f19] p-4 relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />

      <div className="max-w-md w-full bg-[#161b26]/90 border border-slate-800 rounded-2xl p-8 backdrop-blur-md shadow-2xl relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-full mb-3">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            Tally-Inspired Modern Billing
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">SmartERP</h1>
          <p className="text-slate-400 text-sm mt-2">
            {isLogin ? 'Sign in to access your business accounting' : 'Create an account to start managing invoices'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Vaishnavi Chougale"
                className="w-full px-4 py-3 bg-[#0d111a] border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
                required
                autoComplete="name"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="operator@company.in"
              className="w-full px-4 py-3 bg-[#0d111a] border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
              required
              autoComplete="email"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-[#0d111a] border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors pr-12"
                required
                autoComplete={isLogin ? 'current-password' : 'new-password'}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                tabIndex={-1}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-400 transition-colors"
              >
                {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          >
            {loading ? 'Processing...' : isLogin ? 'Open Gateway' : 'Create ERP Account'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center mt-6 pt-6 border-t border-slate-800/60">
          <button
            type="button"
            onClick={toggleMode}
            className="text-xs text-slate-400 hover:text-emerald-400 transition-colors"
          >
            {isLogin ? "New user? Create an operator account" : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}
