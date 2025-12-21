
import React, { useState, useEffect } from 'react';
import {
  Phone,
  UserCheck,
  CheckCircle,
  History,
  BarChart2,
  Settings,
  ChevronRight,
  ShieldAlert,
  CalendarCheck,
  Zap,
  ArrowUpRight,
  Sparkles,
  BrainCircuit,
  Loader2,
  Users,
  User,
  Award,
  UserMinus,
  Archive,
  Crown
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { useApp } from "../context/AppContext";

interface MenuDashboardProps {
  onNavigate: (view: string) => void;
}

export const MenuDashboard = ({ onNavigate }: MenuDashboardProps) => {
  const { currentUser } = useApp();
  const [aiTip, setAiTip] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const fetchAiTip = async () => {
    setIsAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: 'One short executive recruitment efficiency command.',
      });
      setAiTip(response.text);
    } catch (e) {
      setAiTip("Operational integrity verified. Stand by.");
    } finally {
      setIsAiLoading(false);
    }
  };

  useEffect(() => {
    fetchAiTip();
  }, []);

  return (
    <div className="space-y-6 pb-32 pt-4 page-enter">
      <div className="px-1 relative">
        <div className="flex flex-col space-y-1 relative z-10">
          <div className="flex items-center space-x-2">
            <div className="h-0.5 w-6 bg-cherry rounded-full" />
            <span className="label-text text-cherry">Command Active</span>
          </div>
          <h1 className="text-[32px] font-black text-slate-900 tracking-tightest leading-none drop-shadow-sm uppercase">
            hello,<br />commander
          </h1>
          <div className="flex items-center space-x-2 mt-4 cursor-pointer" onClick={fetchAiTip}>
            <div className="w-6 h-6 rounded-lg bg-aura-indigo/5 flex items-center justify-center text-aura-indigo">
              {isAiLoading ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
            </div>
            <p className="text-slate-400 font-medium text-[11px] italic leading-tight">
              {aiTip || "Ready for system insights..."}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-2 auto-rows-[70px] md:auto-rows-[100px]">
        {/* Main Pipeline Tile */}
        <button onClick={() => onNavigate('leads')} className="col-span-12 row-span-2 bento-card p-5 bg-slate-900 text-white flex flex-col justify-between shadow-premium overflow-hidden relative group">
          <div className="absolute -top-4 -right-4 p-8 opacity-5"><BrainCircuit size={100} /></div>
          <div className="relative z-10 flex justify-between items-start">
            <div className="w-9 h-9 bg-cherry rounded-xl flex items-center justify-center"><Phone size={18} strokeWidth={2} /></div>
            <div className="p-1.5 bg-white/10 rounded-lg backdrop-blur-md"><ArrowUpRight size={14} strokeWidth={2} /></div>
          </div>
          <div className="relative z-10 text-left">
            <h3 className="text-[24px] font-black tracking-tighter leading-none mb-1">Live Pipeline</h3>
            <p className="text-slate-400 font-medium text-[12px] leading-snug">Engage incoming personnel.</p>
          </div>
        </button>

        {/* Core Operations Row */}
        <button onClick={() => onNavigate('attendance')} className="col-span-6 row-span-1 bento-card p-4 bg-white flex flex-col justify-between shadow-sm group">
          <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-all"><CalendarCheck size={16} strokeWidth={1.5} /></div>
          <div className="text-left">
            <h4 className="text-[13px] font-black text-slate-900 leading-none mb-0.5">Attendance</h4>
            <p className="label-text text-[9px]">Verified</p>
          </div>
        </button>

        <button onClick={() => onNavigate('complete')} className="col-span-6 row-span-1 bento-card p-4 bg-emerald-600 text-white flex flex-col justify-between shadow-sm group border-emerald-500">
          <div className="w-8 h-8 bg-white/10 text-white rounded-lg flex items-center justify-center group-hover:bg-white group-hover:text-emerald-600 transition-all"><Award size={16} strokeWidth={1.5} /></div>
          <div className="text-left">
            <h4 className="text-[13px] font-black text-white leading-none mb-0.5">Active Crew</h4>
            <p className="text-white/60 text-[9px] uppercase font-black">Stage 04</p>
          </div>
        </button>

        {/* Progression Row */}
        <button onClick={() => onNavigate('training')} className="col-span-6 row-span-1 bento-card p-4 bg-white flex flex-col justify-between shadow-sm group">
          <div className="w-8 h-8 bg-butter/10 text-butter rounded-lg flex items-center justify-center group-hover:bg-butter group-hover:text-slate-900 transition-all"><Users size={16} strokeWidth={1.5} /></div>
          <div className="text-left">
            <h4 className="text-[13px] font-black text-slate-900 leading-none mb-0.5">Training</h4>
            <p className="label-text text-[9px]">Phase 02</p>
          </div>
        </button>

        <button onClick={() => onNavigate('onboarding')} className="col-span-6 row-span-1 bento-card p-4 bg-white flex flex-col justify-between shadow-sm group">
          <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all"><UserCheck size={16} strokeWidth={1.5} /></div>
          <div className="text-left">
            <h4 className="text-[13px] font-black text-slate-900 leading-none mb-0.5">Onboard</h4>
            <p className="label-text text-[9px]">Final Steps</p>
          </div>
        </button>

        {/* Archive Row (Newly Recovered) */}
        <button onClick={() => onNavigate('deboard')} className="col-span-6 row-span-1 bento-card p-4 bg-white flex flex-col justify-between shadow-sm group border-rose-50">
          <div className="w-8 h-8 bg-rose-50 text-rose-500 rounded-lg flex items-center justify-center group-hover:bg-rose-500 group-hover:text-white transition-all"><UserMinus size={16} strokeWidth={1.5} /></div>
          <div className="text-left">
            <h4 className="text-[13px] font-black text-slate-900 leading-none mb-0.5">Deboarded</h4>
            <p className="label-text text-[9px] text-rose-400">Exit Roster</p>
          </div>
        </button>

        <button onClick={() => onNavigate('expire')} className="col-span-6 row-span-1 bento-card p-4 bg-white flex flex-col justify-between shadow-sm group border-slate-50">
          <div className="w-8 h-8 bg-slate-50 text-slate-400 rounded-lg flex items-center justify-center group-hover:bg-slate-400 group-hover:text-white transition-all"><Archive size={16} strokeWidth={1.5} /></div>
          <div className="text-left">
            <h4 className="text-[13px] font-black text-slate-900 leading-none mb-0.5">Expired</h4>
            <p className="label-text text-[9px]">Pipeline Archive</p>
          </div>
        </button>

        {/* History Large Tile */}
        <button onClick={() => onNavigate('history')} className="col-span-12 row-span-1 bento-card p-4 bg-white flex items-center justify-between shadow-sm group border border-slate-100">
          <div className="flex items-center space-x-4">
            <div className="w-9 h-9 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-slate-900 group-hover:text-white transition-all"><History size={18} strokeWidth={2} /></div>
            <div className="text-left">
              <h4 className="text-[14px] font-black text-slate-900 leading-none mb-0.5">Movement History</h4>
              <p className="label-text">Every action logged</p>
            </div>
          </div>
          <ChevronRight size={16} className="text-slate-300" />
        </button>

        {/* Analytics Large Tile */}
        <button onClick={() => onNavigate('analytics')} className="col-span-12 row-span-2 bento-card p-5 bg-aura-indigo text-white flex flex-col justify-between shadow-premium overflow-hidden relative group">
          <div className="absolute -bottom-4 -right-4 p-8 opacity-20"><BarChart2 size={100} /></div>
          <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center mb-4"><Zap size={18} fill="white" /></div>
          <div className="text-left relative z-10">
            <h3 className="text-[24px] font-black tracking-tighter leading-none mb-2">Operational<br />Intelligence</h3>
            <p className="text-white/70 font-medium text-[12px] leading-snug">Conversion & yield metrics.</p>
          </div>
        </button>

        {/* Profile & Settings */}
        <button onClick={() => onNavigate('profile')} className="col-span-12 row-span-1 bento-card p-4 bg-white flex items-center space-x-4 shadow-sm group border-2 border-indigo-50">
          <div className="w-9 h-9 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0"><User size={18} strokeWidth={2} /></div>
          <div className="flex-1 text-left">
            <h4 className="text-[14px] font-black text-slate-900 leading-none mb-0.5">My Profile</h4>
            <p className="label-text">Identity & Performance</p>
          </div>
          <ChevronRight size={14} className="text-slate-300" />
        </button>

        <button onClick={() => onNavigate('settings')} className="col-span-12 bento-card bg-slate-50 p-4 flex items-center justify-between group border border-slate-100">
          <div className="flex items-center space-x-3">
            <Settings size={16} strokeWidth={2} className="text-slate-400 group-hover:rotate-90 transition-all" />
            <h5 className="font-bold text-[11px] uppercase tracking-wider text-slate-900">System Configuration</h5>
          </div>
          <ChevronRight size={14} className="text-slate-300" />
        </button>

        <button onClick={() => onNavigate('billing')} className="col-span-12 bento-card bg-gradient-to-br from-indigo-50 to-purple-50 p-4 flex items-center justify-between group border border-indigo-100">
          <div className="flex items-center space-x-3">
            <Crown size={16} strokeWidth={2} className="text-indigo-600" />
            <h5 className="font-bold text-[11px] uppercase tracking-wider text-slate-900">Billing & Plans</h5>
          </div>
          <ArrowUpRight size={14} className="text-indigo-400" />
        </button>

        {currentUser?.role === 'Admin' && (
          <button onClick={() => onNavigate('admin')} className="col-span-12 bento-card bg-slate-900 p-4 flex items-center justify-between group border border-slate-800 shadow-xl">
            <div className="flex items-center space-x-3">
              <ShieldAlert size={16} strokeWidth={2} className="text-rose-500" />
              <h5 className="font-bold text-[11px] uppercase tracking-wider text-white">Admin Command Center</h5>
            </div>
            <ChevronRight size={14} className="text-slate-500" />
          </button>
        )}
      </div>

      <div className="bg-white border border-slate-50 p-4 rounded-3xl flex items-center space-x-3.5 shadow-sm">
        <div className="w-9 h-9 bg-slate-900 rounded-xl flex items-center justify-center text-white shrink-0"><ShieldAlert size={16} strokeWidth={1.5} /></div>
        <div className="text-left">
          <p className="text-slate-900 font-black text-[11px] uppercase tracking-tight">System Integrity Safe</p>
          <p className="text-slate-500 text-[10px] font-medium leading-tight">Recruitment nodes active. Yield optimized.</p>
        </div>
      </div>
    </div>
  );
};
