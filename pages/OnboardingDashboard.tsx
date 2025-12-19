
import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { LeadStage, Lead } from '../types';
import { 
  FileCheck, 
  CheckSquare, 
  Mail, 
  UserCheck, 
  Database, 
  Phone, 
  PhoneOff, 
  MessageSquare, 
  Square,
  Zap,
  MapPin,
  ChevronDown,
  ChevronUp,
  Circle,
  ArrowUpRight,
  ShieldCheck,
  XCircle,
  Edit3
} from 'lucide-react';

export const OnboardingDashboard = () => {
  const { leads, updateLead, moveStage, settings, startCall, endCall, activeCallLead, setEditingLead } = useApp();
  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(null);
  
  const onboardingLeads = useMemo(() => 
    leads.filter(l => l.stage === LeadStage.ONBOARDING), 
  [leads]);

  const activeChecklist = settings.onboardingChecklist.filter(item => !settings.disabledItems['onboardingChecklist']?.includes(item));

  const calculateProgress = (lead: Lead) => {
    if (activeChecklist.length === 0) return 0;
    let completedSteps = 0;
    activeChecklist.forEach(item => {
      if (lead.checklistStatus?.[item]) completedSteps++;
    });
    return Math.round((completedSteps / activeChecklist.length) * 100);
  };

  const toggleChecklistItem = (leadId: string, itemName: string, currentStatus: boolean) => {
    const lead = leads.find(l => l.id === leadId);
    if (!lead) return;
    const newStatus = { ...(lead.checklistStatus || {}), [itemName]: !currentStatus };
    updateLead(leadId, { checklistStatus: newStatus });
  };

  const isComplete = (lead: Lead) => {
    if (activeChecklist.length === 0) return true;
    return activeChecklist.every(item => !!lead.checklistStatus?.[item]);
  };

  return (
    <div className="space-y-8 page-enter">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 px-1">
         <div>
            <div className="flex items-center space-x-2 mb-2">
               <div className="w-1.5 h-1.5 rounded-full bg-violet-600 animate-pulse" />
               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-violet-600">Phase 03: Verification</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tighter leading-none">onboarding</h2>
         </div>
         <div className="flex items-center space-x-3">
           <div className="inflated-element px-6 py-3 rounded-2xl bg-white border border-slate-100 flex items-center space-x-3 shadow-soft-depth">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Pending</p>
              <p className="text-2xl font-black text-slate-900 leading-none tracking-tighter">{onboardingLeads.length}</p>
           </div>
         </div>
      </div>

      <div className="flex flex-col gap-3 px-1">
        {onboardingLeads.map(lead => {
          const isCalling = activeCallLead?.id === lead.id;
          const isExpanded = expandedLeadId === lead.id;
          const progress = calculateProgress(lead);
          
          return (
            <div 
              key={lead.id} 
              className={`group inflated-element bg-white rounded-3xl border transition-all duration-300 overflow-hidden ${isCalling ? 'border-cherry ring-[12px] ring-cherry/5 z-10' : 'border-slate-100 hover:border-violet-300'}`}
            >
              <div 
                className="p-5 flex items-center justify-between cursor-pointer active:bg-slate-50 transition-colors"
                onClick={() => setExpandedLeadId(isExpanded ? null : lead.id)}
              >
                <div className="flex items-center space-x-4 flex-1 min-w-0">
                  <div className="relative">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-black shrink-0 transition-all shadow-inner ${isCalling ? 'bg-cherry text-white animate-pulse' : 'bg-alpine text-slate-400 group-hover:bg-violet-600 group-hover:text-white'}`}>
                      {lead.name.charAt(0)}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-full border border-slate-100 flex items-center justify-center shadow-sm">
                       <p className="text-[8px] font-black text-violet-600">{progress}%</p>
                    </div>
                  </div>
                  
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-lg font-black text-slate-900 tracking-tight leading-none truncate">
                        {lead.name}
                      </h3>
                      <div className="flex space-x-1 shrink-0">
                        {[...Array(3)].map((_, i) => (
                          <Circle key={i} size={6} strokeWidth={4} className={i < lead.callAttempts ? 'fill-cherry text-cherry' : 'fill-slate-200 text-slate-200'} />
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 mt-1.5">
                       <p className="text-slate-400 font-bold text-xs">{lead.mobile}</p>
                       <span className="w-1 h-1 bg-slate-200 rounded-full" />
                       <p className="text-[9px] font-black text-violet-500 uppercase tracking-widest">{lead.branch}</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 ml-4">
                  <button 
                    onClick={(e) => { e.stopPropagation(); setEditingLead(lead); }} 
                    className="w-11 h-11 rounded-2xl flex items-center justify-center bg-slate-50 text-slate-400 hover:text-violet-600 active:scale-90 transition-all shadow-sm"
                  >
                    <Edit3 size={18} strokeWidth={2} />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); startCall(lead); }} 
                    disabled={!!activeCallLead}
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all active:scale-90 shadow-soft-depth ${isCalling ? 'bg-rose-500 text-white animate-pulse' : 'bg-slate-900 text-white hover:bg-aura-indigo'}`}
                  >
                    <Phone size={18} fill={isCalling ? "white" : "none"} strokeWidth={3} />
                  </button>
                  {isExpanded ? <ChevronUp size={16} className="text-slate-300" /> : <ChevronDown size={16} className="text-slate-300" />}
                </div>
              </div>

              {isExpanded && (
                <div className="px-5 pb-6 animate-in fade-in slide-in-from-top-2 duration-300 border-t border-slate-50 mt-1">
                  <div className="pt-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div className="space-y-2">
                          <label className="text-[9px] uppercase font-black text-slate-400 tracking-[0.2em] block ml-1">Asset Owner ID</label>
                          <div className="flex items-center space-x-3 bg-slate-50 border border-slate-100 p-4 rounded-2xl">
                             <Database size={14} className="text-violet-500" />
                             <input 
                               type="text" 
                               className="bg-transparent text-sm font-black tracking-widest outline-none w-full text-slate-700"
                               placeholder="Assign ID"
                               value={lead.ownerId || lead.bufferId || ''}
                               onChange={(e) => updateLead(lead.id, { ownerId: e.target.value })}
                             />
                          </div>
                       </div>
                       <div className="space-y-2">
                          <label className="text-[9px] uppercase font-black text-slate-400 tracking-[0.2em] block ml-1">Professional Email</label>
                          <div className="flex items-center space-x-3 bg-slate-50 border border-slate-100 p-4 rounded-2xl">
                             <Mail size={14} className="text-violet-500" />
                             <input 
                               type="email" 
                               className="bg-transparent text-sm font-bold outline-none w-full text-slate-700"
                               placeholder="email@manadream.com"
                               value={lead.email || ''}
                               onChange={(e) => updateLead(lead.id, { email: e.target.value })}
                             />
                          </div>
                       </div>
                    </div>

                    <div className="space-y-3">
                       <div className="flex items-center justify-between mb-2">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center">
                            <FileCheck size={12} className="mr-2 text-violet-500" /> Compliance Checklist
                          </p>
                          <span className="text-[10px] font-black text-violet-600">{progress}% Complete</span>
                       </div>
                       <div className="grid grid-cols-1 gap-2">
                          {activeChecklist.map(item => {
                              const checked = !!lead.checklistStatus?.[item];
                              return (
                                <button key={item} onClick={() => toggleChecklistItem(lead.id, item, checked)} className={`flex items-center p-4 rounded-2xl border transition-all ${checked ? 'bg-emerald-50 border-emerald-500/20' : 'bg-slate-50 border-slate-100'}`}>
                                    <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center mr-3 transition-all ${checked ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white border-slate-200'}`}>
                                        {checked ? <CheckSquare size={14} strokeWidth={3} /> : <Square size={14} className="text-slate-100" />}
                                    </div>
                                    <p className={`font-black text-[10px] tracking-tight uppercase ${checked ? 'text-emerald-900' : 'text-slate-600'}`}>{item}</p>
                                </button>
                              );
                          })}
                       </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button 
                        disabled={!isComplete(lead)}
                        onClick={(e) => { e.stopPropagation(); moveStage(lead.id, LeadStage.COMPLETE); }}
                        className="flex-1 bg-emerald-600 disabled:bg-slate-100 disabled:text-slate-300 text-white py-4.5 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-emerald-200 active:scale-95 transition-all flex items-center justify-center gap-2 border-b-4 border-emerald-800"
                      >
                         <ShieldCheck size={16} /> Register Agent
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); moveStage(lead.id, LeadStage.DEBOARDED, 'Failed Onboarding'); }}
                        className="w-14 h-14 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center hover:bg-rose-50 hover:text-rose-500 transition-all active:scale-90"
                      >
                        <XCircle size={20} />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {onboardingLeads.length === 0 && (
          <div className="py-24 flex flex-col items-center justify-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
             <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
               <UserCheck size={24} className="text-slate-200" />
             </div>
             <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">No Candidates in Onboarding</p>
          </div>
        )}
      </div>
    </div>
  );
};
