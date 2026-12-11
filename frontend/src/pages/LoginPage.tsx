import React, { useState } from 'react';
import { ShieldCheck, Lock, User, ArrowLeft, Sparkles, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../features/auth/useAuthStore';

export const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.post('/auth/login/', { username, password });
      setAuth(data.access, username);
    } catch {
      setError('نام کاربری یا گذرواژه وارد شده معتبر نمی‌باشد.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-6 overflow-hidden bg-[#07090E]">
      {/* افکت‌های نوری پس‌زمینه هلدینگی */}
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-[128px] pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-cyan-500/15 rounded-full blur-[128px] pointer-events-none" />

      <div className="relative w-full max-w-md bg-slate-900/60 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.7)]">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 p-[1px] mb-5 shadow-lg shadow-indigo-500/25">
            <div className="w-full h-full bg-slate-950 rounded-[15px] flex items-center justify-center">
              <ShieldCheck className="w-8 h-8 text-indigo-400" />
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>پورتال یکپارچه خدمات الکترونیک</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            ورود به سامانه پشتیبانی
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            مرکز مدیریت و رهگیری درخواست‌های سازمانی دانشگاه نوشیروانی
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center gap-3 text-rose-300 text-xs">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              شناسه کاربری / شماره دانشجویی
            </label>
            <div className="relative">
              <User className="w-5 h-5 text-slate-500 absolute right-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="مثال: student1 یا admin"
                className="w-full bg-slate-950/80 border border-white/10 focus:border-indigo-500 rounded-2xl pr-12 pl-4 py-3.5 text-sm text-white placeholder:text-slate-600 outline-none transition-all focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              گذرواژه امنیتی
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-500 absolute right-4 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-slate-950/80 border border-white/10 focus:border-indigo-500 rounded-2xl pr-12 pl-4 py-3.5 text-sm text-white placeholder:text-slate-600 outline-none transition-all focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-50 text-white font-semibold py-3.5 px-6 rounded-2xl shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <span>{loading ? 'در حال احراز هویت...' : 'ورود به کارتابل هوشمند'}</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
