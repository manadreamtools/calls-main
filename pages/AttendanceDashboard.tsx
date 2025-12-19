
import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { LeadStage, Lead } from '../types';
import { 
  Check, 
  X, 
  Search, 
  MapPin, 
  Zap, 
  ChevronLeft, 
  ChevronRight, 
  CalendarDays, 
  Clock, 
  Phone, 
  Percent, 
  Share2, 
  CalendarRange, 
  Sparkles, 
  Loader2, 
  BrainCircuit,
  FilterX,
  User,
  Info
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { GoogleGenAI } from "@google/genai";

export const AttendanceDashboard = ({ onNavigate }: { onNavigate?: (view: string) => void }) => {
  const { leads, markAttendance, startCall, activeCallLead } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'present' | 'absent' | 'pending' | null>(null);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  const [isGlobalCalendarOpen, setIsGlobalCalendarOpen] = useState(false);
  const [calendarViewDate, setCalendarViewDate] = useState(new Date());
  const [viewingDayDetails, setViewingDayDetails] = useState<string | null>(null);

  const todayKey = new Date().toISOString().split('T')[0];
  const activeCrew = leads.filter(l => l.stage === LeadStage.COMPLETE);
  
  const filteredCrew = useMemo(() => {
    return activeCrew.filter(l => {
      const matchesSearch = l.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            l.mobile.includes(searchTerm) ||
                            l.branch.toLowerCase().includes(searchTerm.toLowerCase());
      const status = l.attendanceLog?.[todayKey];
      let matchesStatus = true;
      if (filterStatus === 'present') matchesStatus = status === 'present';
      else if (filterStatus === 'absent') matchesStatus = status === 'absent';
      else if (filterStatus === 'pending') matchesStatus = !status;
      return matchesSearch && matchesStatus;
    });
  }, [activeCrew, searchTerm, filterStatus, todayKey]);

  const stats = useMemo(() => {
    const presentCount = activeCrew.filter(l => l.attendanceLog?.[todayKey] === 'present').length;
    const absentCount = activeCrew.filter(l => l.attendanceLog?.[todayKey] === 'absent').length;
    const pendingCount = activeCrew.length - (presentCount + absentCount);
    const presentPercentage = activeCrew.length > 0 ? Math.round((presentCount / activeCrew.length) * 100) : 0;
    return { presentCount, absentCount, pending: pendingCount, percentage: presentPercentage };
  }, [activeCrew, todayKey]);

  const generateAiInsight = async () => {
    setIsAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze: Total ${activeCrew.length}, Present ${stats.presentCount}, Absent ${stats.absentCount}. One short sentence insight.`,
      });
      setAiInsight(response.text);
    } catch (e) {
      setAiInsight("Operational efficiency is stable.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const globalCalendarData = useMemo(() => {
    const year = calendarViewDate.getFullYear();
    const month = calendarViewDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < firstDay; i++) { days.push({ day: null, key: `empty-${i}` }); }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dayStats = activeCrew.reduce((acc, agent) => {
        const s = agent.attendanceLog?.[dateStr];
        if (s === 'present') acc.p++; else if (s === 'absent') acc.a++; else acc.pending++;
        return acc;
      }, { p: 0, a: 0, pending: 0 });
      days.push({ day: d, key: dateStr, stats: dayStats });
    }
    return days;
  }, [calendarViewDate, activeCrew]);

  const agentsOnSelectedDay = useMemo(() => {
    if (!viewingDayDetails) return [];
    return activeCrew.map(agent => ({
      name: agent.name,
      status: agent.attendanceLog?.[viewingDayDetails] || 'pending'
    })).sort((a, b) => a.status.localeCompare(b.status));
  }, [viewingDayDetails, activeCrew]);

  return (
    <div className="space-y-6 pb-32 page-enter">
      <div className="flex items-end justify-between px-1 pt-4">
        <div>
          <div className="flex items-center space-x-2 mb-1.5">
            <div className="h-0.5 w-6 bg-cherry rounded-full" />
            <span className="label-text text-cherry">Operations Roster</span>
          </div>
          <h2 className="text-[28px] font-black text-slate-900 tracking-tightest leading-none">Attendance</h2>
        </div>
        <div className="flex items-center space-x-2">
           <div className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-100 flex items-center space-x-2 shadow-sm">
              <p className="label-text text-[9px]">Yield</p>
              <p className="text-[13px] font-black text-aura-indigo leading-none">{stats.percentage}%</p>
           </div>
        </div>
      </div>

      <div 
        onClick={generateAiInsight}
        className="bg-slate-900 rounded-3xl p-5 text-white shadow-premium relative overflow-hidden active:scale-[0.98] transition-all cursor-pointer"
      >
        <div className="relative z-10 flex items-center space-x-3.5">
          <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center shrink-0">
             {isAiLoading ? <Loader2 size={16} className="animate-spin" /> : <BrainCircuit size={16} strokeWidth={1.5} />}
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-medium leading-tight text-slate-200">
              {aiInsight || "Tap for proactive team analysis."}
            </p>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 px-1">
        <button onClick={() => setFilterStatus('present')} className={`p-4 rounded-3xl border transition-all text-left ${filterStatus === 'present' ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-50 text-slate-900 shadow-sm'}`}>
           <Check size={16} strokeWidth={3} className="mb-2" />
           <p className="label-text text-inherit opacity-70">Present</p>
           <p className="text-2xl font-black tracking-tight">{stats.presentCount}</p>
        </button>
        <button onClick={() => setFilterStatus('absent')} className={`p-4 rounded-3xl border transition-all text-left ${filterStatus === 'absent' ? 'bg-rose-600 border-rose-600 text-white' : 'bg-white border-slate-50 text-slate-900 shadow-sm'}`}>
           <X size={16} strokeWidth={3} className="mb-2" />
           <p className="label-text text-inherit opacity-70">Absent</p>
           <p className="text-2xl font-black tracking-tight">{stats.absentCount}</p>
        </button>
        <button onClick={() => setFilterStatus('pending')} className={`p-4 rounded-3xl border transition-all text-left ${filterStatus === 'pending' ? 'bg-amber-500 border-amber-500 text-white' : 'bg-white border-slate-50 text-slate-900 shadow-sm'}`}>
           <Clock size={16} strokeWidth={2} className="mb-2" />
           <p className="label-text text-inherit opacity-70">Pending</p>
           <p className="text-2xl font-black tracking-tight">{stats.pending}</p>
        </button>
        <button onClick={() => setIsGlobalCalendarOpen(true)} className="p-4 rounded-3xl border bg-slate-50 border-slate-50 text-slate-900 shadow-sm transition-all active:scale-95 text-left">
           <CalendarDays size={16} strokeWidth={1.5} className="mb-2 text-aura-indigo" />
           <p className="label-text">Log</p>
           <p className="text-[15px] font-black uppercase tracking-tight">History</p>
        </button>
      </div>

      <div className="relative px-1">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={16} strokeWidth={1.5} />
        <input 
          type="text" 
          placeholder="Search active roster..." 
          className="w-full pl-11 pr-4 py-3 bg-white border border-slate-100 rounded-2xl font-medium text-[13px] outline-none shadow-sm focus:border-aura-indigo/20 transition-all"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        {filterStatus && (
          <button onClick={() => setFilterStatus(null)} className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 bg-slate-900 text-white rounded-lg"><FilterX size={12}/></button>
        )}
      </div>

      <div className="space-y-2">
        {filteredCrew.map(agent => {
          const status = agent.attendanceLog?.[todayKey];
          const isPending = !status;
          const isCalling = activeCallLead?.id === agent.id;
          return (
            <div key={agent.id} className={`bg-white rounded-2xl p-3.5 border transition-all ${isCalling ? 'border-cherry shadow-glow' : 'border-slate-50 shadow-sm'}`}>
                <div className="flex items-center justify-between mb-3.5">
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black bg-slate-50 text-slate-800 text-xs">
                      {agent.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-[13px] font-bold tracking-tight text-slate-900 leading-none">{agent.name}</h3>
                      <div className="flex items-center space-x-1.5 mt-1">
                        <p className="text-slate-400 text-[11px] font-medium leading-none">{agent.mobile}</p>
                        <span className="w-0.5 h-0.5 bg-slate-200 rounded-full" />
                        <span className="label-text text-[9px] leading-none">{agent.branch}</span>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => startCall(agent)} disabled={!!activeCallLead} className={`p-2 rounded-lg transition-all ${isCalling ? 'bg-rose-500 text-white' : 'bg-slate-900 text-white shadow-sm'}`}>
                    <Phone size={16} strokeWidth={1.5} />
                  </button>
                </div>

                <div className="flex items-center justify-between bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                   <div className="flex items-center space-x-2">
                      {status === 'present' ? <div className="text-emerald-600 flex items-center space-x-1.5"><Check size={14} strokeWidth={3}/><span className="label-text text-emerald-600">Confirmed</span></div> :
                       status === 'absent' ? <div className="text-rose-600 flex items-center space-x-1.5"><X size={14} strokeWidth={3}/><span className="label-text text-rose-600">Absent</span></div> :
                       <div className="text-amber-600 flex items-center space-x-1.5"><Clock size={14} strokeWidth={1.5}/><span className="label-text text-amber-600 uppercase">Pending</span></div>}
                   </div>
                   <button onClick={() => setSelectedLeadId(agent.id)} className="label-text text-aura-indigo px-2 py-1 bg-white border border-slate-100 rounded-lg shadow-sm">View Status</button>
                </div>

                {isPending && (
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    <button onClick={() => markAttendance(agent.id, 'present')} className="py-2.5 bg-emerald-600 text-white rounded-xl font-bold text-[11px] uppercase tracking-wider shadow-sm active:scale-95 transition-all">Present</button>
                    <button onClick={() => markAttendance(agent.id, 'absent')} className="py-2.5 bg-slate-900 text-white rounded-xl font-bold text-[11px] uppercase tracking-wider shadow-sm active:scale-95 transition-all">Absent</button>
                  </div>
                )}
            </div>
          );
        })}
      </div>
      
      <Modal isOpen={isGlobalCalendarOpen} onClose={() => { setIsGlobalCalendarOpen(false); setViewingDayDetails(null); }} title="History Hub">
         <div className="space-y-6">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-[15px] font-black text-slate-900 tracking-tight">{calendarViewDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h4>
              <div className="flex space-x-1">
                <button onClick={() => {
                  const newDate = new Date(calendarViewDate);
                  newDate.setMonth(newDate.getMonth() - 1);
                  setCalendarViewDate(newDate);
                }} className="p-2 bg-slate-100 rounded-lg active:scale-90"><ChevronLeft size={16}/></button>
                <button onClick={() => {
                  const newDate = new Date(calendarViewDate);
                  newDate.setMonth(newDate.getMonth() + 1);
                  setCalendarViewDate(newDate);
                }} className="p-2 bg-slate-100 rounded-lg active:scale-90"><ChevronRight size={16}/></button>
              </div>
            </div>
            
            <div className="grid grid-cols-7 gap-1">
              {['S','M','T','W','T','F','S'].map(d => <div key={d} className="label-text text-center py-1">{d}</div>)}
              {globalCalendarData.map((item) => (
                <button 
                  key={item.key} 
                  disabled={!item.day} 
                  onClick={() => item.day && setViewingDayDetails(item.key)} 
                  className={`aspect-square rounded-xl flex flex-col items-center justify-center border transition-all ${!item.day ? 'border-transparent' : viewingDayDetails === item.key ? 'bg-slate-900 border-slate-900 text-white' : 'bg-white border-slate-50 shadow-sm active:scale-90'}`}
                >
                  <span className={`text-[12px] font-black ${!item.day ? 'opacity-0' : ''}`}>{item.day}</span>
                  {item.day && item.stats && (item.stats.p > 0 || item.stats.a > 0) && (
                    <div className="flex space-x-0.5 mt-0.5">
                      {item.stats.p > 0 && <div className="w-1 h-1 rounded-full bg-emerald-400" />}
                      {item.stats.a > 0 && <div className="w-1 h-1 rounded-full bg-rose-400" />}
                    </div>
                  )}
                </button>
              ))}
            </div>

            {viewingDayDetails && (
              <div className="pt-4 border-t border-slate-50 animate-in fade-in slide-in-from-top-2">
                 <div className="flex items-center justify-between mb-4">
                    <div className="flex flex-col">
                      <p className="label-text text-[9px]">Roll Call Details</p>
                      <h5 className="text-[13px] font-black text-slate-900">
                        {new Date(viewingDayDetails).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </h5>
                    </div>
                    <button onClick={() => setViewingDayDetails(null)} className="p-1.5 text-slate-300 hover:text-slate-600"><X size={14}/></button>
                 </div>
                 
                 <div className="space-y-2 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                    {agentsOnSelectedDay.length > 0 ? agentsOnSelectedDay.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                         <div className="flex items-center space-x-3">
                            <div className="w-6 h-6 rounded-lg bg-white flex items-center justify-center text-[10px] font-black text-slate-400 shadow-sm">
                              {item.name.charAt(0)}
                            </div>
                            <span className="text-[11px] font-bold text-slate-700">{item.name}</span>
                         </div>
                         <div className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${
                            item.status === 'present' ? 'bg-emerald-100 text-emerald-600' : 
                            item.status === 'absent' ? 'bg-rose-100 text-rose-600' : 
                            'bg-slate-200 text-slate-400'
                         }`}>
                           {item.status}
                         </div>
                      </div>
                    )) : (
                      <p className="text-center py-8 label-text text-slate-300 italic">No agents recorded for this date.</p>
                    )}
                 </div>
              </div>
            )}
         </div>
      </Modal>

      <Modal isOpen={!!selectedLeadId} onClose={() => setSelectedLeadId(null)} title="Personnel Status">
         {selectedLeadId && leads.find(l => l.id === selectedLeadId) && (
           <div className="space-y-6">
             <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-900 p-6 rounded-2xl text-white shadow-premium">
                  <p className="label-text text-slate-400 mb-1">Total Yield</p>
                  <p className="text-[32px] font-black tracking-tight leading-none">{leads.find(l => l.id === selectedLeadId)?.totalAttendanceDays || 0}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-premium flex flex-col justify-center">
                  <p className="label-text mb-1">Joined</p>
                  <p className="text-[13px] font-bold text-slate-900">
                    {leads.find(l => l.id === selectedLeadId)?.joiningDate ? new Date(leads.find(l => l.id === selectedLeadId)!.joiningDate!).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : 'Verified'}
                  </p>
                </div>
             </div>
             <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100 flex items-start space-x-3">
                <Info size={14} className="text-aura-indigo mt-0.5 shrink-0" />
                <p className="text-[11px] font-medium text-slate-600 leading-relaxed italic">
                  "Yield counts only confirmed 'Present' markers. Regular roll calls improve operational performance visibility."
                </p>
             </div>
             <button onClick={() => setSelectedLeadId(null)} className="w-full py-4 bg-slate-900 text-white rounded-xl font-black text-[11px] uppercase tracking-wider shadow-lg active:scale-95 transition-all">Dismiss Status</button>
           </div>
         )}
      </Modal>
    </div>
  );
};
