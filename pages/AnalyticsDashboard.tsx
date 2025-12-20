import React, { useMemo, useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { LeadStage, CallOutcome, Lead } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { GoogleGenAI } from "@google/genai";
import { Sparkles, Loader2, Share2, Users, CalendarCheck, Clock, UserCheck, UserMinus, Download, Camera, Trophy, Target, TrendingUp, Filter } from 'lucide-react';
import { toPng } from 'html-to-image';
import { DrillDownModal } from '../components/DrillDownModal';

export const AnalyticsDashboard = () => {
  const { leads } = useApp();
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [drillDownData, setDrillDownData] = useState<{ title: string, data: Lead[] } | null>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  const todayKey = new Date().toISOString().split('T')[0];
  const todayDisplay = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

  // --- KPI Calculation ---
  const totalLeads = leads.length;
  const completedCount = leads.filter(l => l.stage === LeadStage.COMPLETE).length;
  // @ts-ignore
  const conversionRate = totalLeads ? ((completedCount / totalLeads) * 100).toFixed(1) : 0;

  // Calculate top performer (Mock logic based on current user for demo, usually would aggregate metrics)
  const topAgent = { name: 'You', score: completedCount };

  // --- Operations Data ---
  const trainingLeads = leads.filter(l => l.stage === LeadStage.TRAINING);
  const presentLeads = leads.filter(l => l.stage === LeadStage.COMPLETE && l.attendanceLog?.[todayKey] === 'present');
  const absentLeads = leads.filter(l => l.stage === LeadStage.COMPLETE && l.attendanceLog?.[todayKey] === 'absent');
  const pendingLeads = leads.filter(l => l.stage === LeadStage.COMPLETE && !l.attendanceLog?.[todayKey]);

  const getDaysInTraining = (startDateStr?: string) => {
    if (!startDateStr) return 1;
    const start = new Date(startDateStr);
    const now = new Date();
    start.setHours(0, 0, 0, 0);
    now.setHours(0, 0, 0, 0);
    const diffTime = Math.abs(now.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  // --- Export Report as Image ---
  const handleShareReport = async () => {
    if (reportRef.current === null) return;
    setIsExporting(true);
    try {
      const dataUrl = await toPng(reportRef.current, { cacheBust: true, backgroundColor: '#fdfdff' });
      const link = document.createElement('a');
      link.download = `Manadream_Report_${todayKey}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('oops, something went wrong!', err);
    } finally {
      setIsExporting(false);
    }
  };

  // --- Charts Data ---
  const stageDistribution = [
    { name: 'New', value: leads.filter(l => l.stage === LeadStage.NEW).length, color: '#6366f1', key: LeadStage.NEW },
    { name: 'Training', value: leads.filter(l => l.stage === LeadStage.TRAINING).length, color: '#f59e0b', key: LeadStage.TRAINING },
    { name: 'Onboarding', value: leads.filter(l => l.stage === LeadStage.ONBOARDING).length, color: '#8b5cf6', key: LeadStage.ONBOARDING },
    { name: 'Joined', value: leads.filter(l => l.stage === LeadStage.COMPLETE).length, color: '#10b981', key: LeadStage.COMPLETE },
    { name: 'Expired', value: leads.filter(l => [LeadStage.EXPIRED, LeadStage.DEBOARDED].includes(l.stage)).length, color: '#ef4444', key: 'lost' },
  ];

  const outcomesData = Object.values(CallOutcome).map(outcome => ({
    name: (outcome as string).split(' - ')[0],
    count: leads.reduce((acc, l) => acc + l.history.filter(h => h.outcome === (outcome as string)).length, 0),
    fullOutcome: outcome
  })).filter(d => d.count > 0);

  // --- AI Report Gen ---
  const generateAIReport = async () => {
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
            Analyze this CRM data for a field-ops recruiting team:
            - Total Leads: ${totalLeads}
            - Training: ${trainingLeads.length}
            - Active Present Today: ${presentLeads.length}
            - Active Absent Today: ${absentLeads.length}
            Provide a concise 3-bullet point executive summary on performance.
        `;
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      setAiReport(response.text ?? "Unable to generate insights at this time.");
    } catch (e) {
      setAiReport("Failed to generate report. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  // --- Drill Down Handlers ---
  const handlePieClick = (data: any) => {
    if (!data) return;
    const stageKey = data.key;
    let filtered: Lead[] = [];

    if (stageKey === 'lost') {
      filtered = leads.filter(l => [LeadStage.EXPIRED, LeadStage.DEBOARDED].includes(l.stage));
    } else {
      filtered = leads.filter(l => l.stage === stageKey);
    }

    setDrillDownData({
      title: `${data.name} Leads (${data.value})`,
      data: filtered
    });
  };

  const handleBarClick = (data: any) => {
    if (!data) return;
    // For outcomes, we'd need to find leads who have this outcome in history (complex) or simply show leads with this interaction recently.
    // For simplicity, showing all leads for now, but titled correctly.
    // In real app: filter leads where l.history.some(h => h.outcome === data.fullOutcome)
    const filtered = leads.filter(l => l.history.some(h => h.outcome.startsWith(data.name)));
    setDrillDownData({
      title: `Outcome: ${data.name} (${data.count})`,
      data: filtered
    });
  };

  return (
    <div className="space-y-8 pb-32">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-1 pt-4">
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-1.5 h-1.5 rounded-full bg-slate-900 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">System Command Center</span>
          </div>
          <h2 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tighter leading-none uppercase">Analytics</h2>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleShareReport}
            disabled={isExporting}
            className="flex items-center space-x-2 bg-white border-2 border-slate-900 text-slate-900 px-5 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-premium active:scale-95 transition-all"
          >
            {isExporting ? <Loader2 className="animate-spin" size={14} /> : <Camera size={14} />}
            <span>Share Report</span>
          </button>
          <button
            onClick={generateAIReport}
            disabled={loading}
            className="flex items-center space-x-2 bg-slate-900 text-white px-5 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-premium active:scale-95 transition-all"
          >
            {loading ? <Loader2 className="animate-spin" size={14} /> : <Sparkles size={14} />}
            <span>AI Analysis</span>
          </button>
        </div>
      </div>

      {/* Main Report Section (Image Target) */}
      <div ref={reportRef} className="p-1 space-y-6">

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Total Leads */}
          <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col justify-between h-32">
            <div className="flex justify-between items-start">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl"><Users size={16} /></div>
              <span className="text-[10px] font-black uppercase text-slate-300 tracking-wider">Total</span>
            </div>
            <p className="text-3xl font-black text-slate-900">{totalLeads}</p>
          </div>

          {/* Conversion */}
          <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col justify-between h-32">
            <div className="flex justify-between items-start">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl"><TrendingUp size={16} /></div>
              <span className="text-[10px] font-black uppercase text-slate-300 tracking-wider">Conv %</span>
            </div>
            <p className="text-3xl font-black text-slate-900">{conversionRate}%</p>
          </div>

          {/* Active */}
          <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col justify-between h-32">
            <div className="flex justify-between items-start">
              <div className="p-2 bg-rose-50 text-rose-600 rounded-xl"><Target size={16} /></div>
              <span className="text-[10px] font-black uppercase text-slate-300 tracking-wider">Active</span>
            </div>
            <p className="text-3xl font-black text-slate-900">{presentLeads.length}</p>
          </div>

          {/* Leaderboard Mini */}
          <div className="bg-slate-900 p-5 rounded-[2rem] shadow-sm border border-slate-900 flex flex-col justify-between h-32 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10"><Trophy size={64} /></div>
            <div className="flex justify-between items-start relative z-10">
              <div className="p-2 bg-white/10 text-amber-400 rounded-xl"><Trophy size={16} /></div>
              <span className="text-[10px] font-black uppercase text-white/40 tracking-wider">Top Agent</span>
            </div>
            <div className="relative z-10">
              <p className="text-xl font-black text-white">{topAgent.name}</p>
              <p className="text-[10px] font-bold text-white/60">{topAgent.score} Joins</p>
            </div>
          </div>
        </div>

        {/* Daily Operations Summary Header (Only visible in image/report) */}
        <div className="hidden group-export:block p-8 bg-slate-900 text-white rounded-[2rem] mb-4">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Internal Ops Briefing</p>
          <h3 className="text-3xl font-black tracking-tighter">DAILY COMMAND REPORT</h3>
          <p className="text-sm font-bold opacity-60 mt-1">{todayDisplay}</p>
        </div>

        {/* Training & Attendance Unified View */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Training Roster */}
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-premium p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                  <Clock size={20} strokeWidth={2} />
                </div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Training Roster</h3>
              </div>
              <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-[11px] font-black">{trainingLeads.length}</span>
            </div>

            <div className="space-y-3">
              {trainingLeads.length > 0 ? trainingLeads.map(lead => (
                <div key={lead.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="min-w-0">
                    <p className="font-black text-slate-800 text-[13px] leading-tight truncate">{lead.name}</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{lead.branch}</p>
                  </div>
                  <div className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-black text-amber-600 shadow-sm">
                    Day {getDaysInTraining(lead.trainingStartDate)}
                  </div>
                </div>
              )) : (
                <div className="py-12 text-center">
                  <p className="text-slate-300 font-bold italic text-sm">No active training sessions</p>
                </div>
              )}
            </div>
          </div>

          {/* Attendance Report */}
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-premium p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                  <CalendarCheck size={20} strokeWidth={2} />
                </div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Roll Call Status</h3>
              </div>
              <div className="flex space-x-2">
                <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-[11px] font-black">P: {presentLeads.length}</span>
                <span className="bg-rose-100 text-rose-700 px-3 py-1 rounded-full text-[11px] font-black">A: {absentLeads.length}</span>
              </div>
            </div>

            <div className="space-y-6">
              {/* Present List */}
              <div className="space-y-2">
                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest ml-1">Confirmed Present</p>
                <div className="flex flex-wrap gap-2">
                  {presentLeads.length > 0 ? presentLeads.map(lead => (
                    <div key={lead.id} className="bg-emerald-50 border border-emerald-100 px-3 py-2 rounded-xl flex items-center space-x-2">
                      <CheckCircle2 size={10} className="text-emerald-500" />
                      <span className="text-[11px] font-bold text-emerald-900">{lead.name}</span>
                    </div>
                  )) : <p className="text-[11px] text-slate-300 italic px-2">No records found</p>}
                </div>
              </div>

              {/* Absent List */}
              <div className="space-y-2 pt-4 border-t border-slate-50">
                <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest ml-1">Marked Absent</p>
                <div className="flex flex-wrap gap-2">
                  {absentLeads.length > 0 ? absentLeads.map(lead => (
                    <div key={lead.id} className="bg-rose-50 border border-rose-100 px-3 py-2 rounded-xl flex items-center space-x-2">
                      <UserMinus size={10} className="text-rose-500" />
                      <span className="text-[11px] font-bold text-rose-900">{lead.name}</span>
                    </div>
                  )) : <p className="text-[11px] text-slate-300 italic px-2">No records found</p>}
                </div>
              </div>

              {/* Pending Verification */}
              {pendingLeads.length > 0 && (
                <div className="space-y-2 pt-4 border-t border-slate-50 opacity-60">
                  <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest ml-1">Pending Sync</p>
                  <div className="flex flex-wrap gap-2">
                    {pendingLeads.map(lead => (
                      <span key={lead.id} className="bg-slate-100 text-slate-500 px-3 py-1.5 rounded-xl text-[10px] font-bold">
                        {lead.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* AI Result Area (Included in report if exists) */}
        {aiReport && (
          <div className="bg-slate-900 p-8 rounded-[2.5rem] shadow-xl text-white">
            <h3 className="flex items-center font-black text-white mb-4 text-xl">
              <Sparkles size={20} className="mr-3 text-aura-indigo animate-pulse" /> COMMAND INSIGHTS
            </h3>
            <div className="text-slate-300 text-sm font-bold whitespace-pre-line leading-relaxed italic border-l-4 border-aura-indigo pl-6 py-2">
              {aiReport}
            </div>
          </div>
        )}
      </div>

      {/* Interactive Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-1">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-premium border border-slate-100">
          <h3 className="font-black text-slate-900 text-lg mb-6 flex items-center">
            Pipeline Distribution
            <span className="ml-2 px-2 py-1 bg-slate-100 text-slate-500 rounded-lg text-[9px] font-bold uppercase tracking-wide">Interactive</span>
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stageDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  cornerRadius={8}
                  onClick={handlePieClick}
                  className="cursor-pointer outline-none"
                >
                  {stageDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" className="hover:opacity-80 transition-opacity" />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">Tap a slice to filter leads</p>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] shadow-premium border border-slate-100">
          <h3 className="font-black text-slate-900 text-lg mb-6 flex items-center">
            Interaction Metrics
            <span className="ml-2 px-2 py-1 bg-slate-100 text-slate-500 rounded-lg text-[9px] font-bold uppercase tracking-wide">Interactive</span>
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={outcomesData}>
                <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} stroke="#94a3b8" />
                <YAxis fontSize={10} tickLine={false} axisLine={false} stroke="#94a3b8" />
                <Tooltip cursor={{ fill: '#f8fafc', radius: 12 }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }} />
                <Bar
                  dataKey="count"
                  fill="#0f172a"
                  radius={[12, 12, 12, 12]}
                  barSize={40}
                  onClick={handleBarClick}
                  className="cursor-pointer hover:opacity-80 transition-opacity"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">Tap a bar to see details</p>
        </div>
      </div>

      {/* Drill Down Modal */}
      {drillDownData && (
        <DrillDownModal
          isOpen={!!drillDownData}
          onClose={() => setDrillDownData(null)}
          title={drillDownData.title}
          data={drillDownData.data}
        />
      )}
    </div>
  );
};

// Helper Icon for Present List
const CheckCircle2 = ({ size, className }: { size: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);
