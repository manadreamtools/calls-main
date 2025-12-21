
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShieldCheck,
  Lock,
  User as UserIcon,
  ArrowRight,
  Sparkles,
  Loader2,
  Mail,
  Eye,
  EyeOff,
  AlertCircle
} from 'lucide-react';

export const LoginDashboard = () => {
  const { login, signUp, googleLogin } = useApp();

  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      if (authMode === 'login') {
        const errorMsg = await login(formData.email, formData.password);
        if (errorMsg) setError(errorMsg);
      } else {
        const errorMsg = await signUp({
          name: formData.name,
          email: formData.email,
          password: formData.password
        });
        if (errorMsg) setError(errorMsg);
      }
    } catch (err) {
      setError('Connection failure.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-[#fdfdff]">
      <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-indigo-500/5 rounded-full blur-[120px] animate-liquid" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[50%] h-[50%] bg-rose-500/5 rounded-full blur-[100px] animate-liquid" style={{ animationDelay: '3s' }} />

      <div className="w-full max-w-xl relative z-10 py-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center space-x-3 mb-6 bg-slate-900/5 px-4 py-2 rounded-full border border-slate-900/5 backdrop-blur-sm">
            <Sparkles size={14} className="text-slate-900 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-900">Live Cloud Sync Active</span>
          </div>
          <h1 className="text-7xl md:text-[80px] font-black text-slate-900 tracking-tightest leading-none mb-6">
            {authMode === 'login' ? 'portal' : 'create'}<br />
            {authMode === 'login' ? 'access' : 'account'}
          </h1>
        </div>

        <div className="bg-white/70 backdrop-blur-2xl p-8 md:p-12 rounded-[3.5rem] shadow-premium border border-white/50">
          <div className="flex bg-slate-100/50 p-1.5 rounded-2xl mb-10">
            <button onClick={() => setAuthMode('login')} className={`flex-1 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${authMode === 'login' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-400'}`}>Sign In</button>
            <button onClick={() => setAuthMode('signup')} className={`flex-1 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${authMode === 'signup' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-400'}`}>Register</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {authMode === 'signup' && (
              <div className="relative group">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400"><UserIcon size={20} /></div>
                <input required type="text" placeholder="Full Name" className="w-full bg-slate-50/50 border border-slate-100 pl-14 pr-6 py-5 rounded-2xl font-bold text-sm outline-none focus:bg-white transition-all" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
            )}

            <div className="relative group">
              <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400"><Mail size={20} /></div>
              <input required type="email" placeholder="Email Address" className="w-full bg-slate-50/50 border border-slate-100 pl-14 pr-6 py-5 rounded-2xl font-bold text-sm outline-none focus:bg-white transition-all" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
            </div>

            <div className="relative group">
              <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400"><Lock size={20} /></div>
              <input required type={showPassword ? 'text' : 'password'} placeholder="Security Key" className="w-full bg-slate-50/50 border border-slate-100 pl-14 pr-16 py-5 rounded-2xl font-bold text-sm outline-none focus:bg-white transition-all" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300">{showPassword ? <EyeOff size={20} /> : <Eye size={20} />}</button>
            </div>

            {error && (
              <div className="flex items-center space-x-2 px-6 py-3 bg-rose-50 border border-rose-100 rounded-xl">
                <AlertCircle size={14} className="text-rose-500" />
                <p className="text-[10px] font-black uppercase text-rose-600 tracking-wider">{error}</p>
              </div>
            )}

            <div className="pt-4 space-y-4">
              <button type="submit" disabled={isLoading} className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all flex items-center justify-center">
                {isLoading ? <Loader2 size={24} className="animate-spin" /> : <div className="flex items-center space-x-3"><span>{authMode === 'login' ? 'Enter System' : 'Create Profile'}</span><ArrowRight size={20} /></div>}
              </button>

              <div className="flex items-center py-2"><div className="h-px bg-slate-100 flex-1" /><span className="px-4 text-[9px] font-black text-slate-300 uppercase tracking-widest">or</span><div className="h-px bg-slate-100 flex-1" /></div>

              <button type="button" onClick={async () => {
                setIsLoading(true);
                setError('');
                try {
                  await googleLogin();
                } catch (err: any) {
                  console.error(err);
                  setError(err.message || 'Google Auth Failed');
                  setIsLoading(false);
                }
              }} disabled={isLoading} className="w-full bg-white border border-slate-100 text-slate-600 py-5 rounded-2xl font-bold text-sm shadow-sm active:scale-95 transition-all flex items-center justify-center space-x-3">
                {isLoading ? <Loader2 className="animate-spin text-slate-400" size={20} /> : <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" className="w-5 h-5" alt="G" />}
                <span>{isLoading ? 'Redirecting to Google...' : 'Continue with Google'}</span>
              </button>
            </div>
          </form>
        </div>
        <div className="mt-12 text-center text-[10px] font-black uppercase text-slate-300 tracking-[0.4em] flex items-center justify-center"><ShieldCheck size={16} className="mr-2" /> DATA SECURED BY FIREBASE</div>
      </div>
    </div>
  );
};
