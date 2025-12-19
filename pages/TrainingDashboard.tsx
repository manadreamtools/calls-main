
import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { LeadStage, Lead } from '../types';
import { 
  CheckCircle, 
  XCircle, 
  User, 
  Phone, 
  MapPin, 
  PhoneOff, 
  TrendingUp,
  GraduationCap,
  Edit3,
  Save,
  Zap,
  X,
  Target,
  Calendar,
  Layers,
  MessageSquare,
  Activity,
  ChevronDown,
  ChevronUp,
  Circle,
  Bike,
  Users
} from 'lucide-react';

const TrainerAssignment = ({ lead, onUpdate }: { lead: Lead, onUpdate: (id: string, updates: Partial<Lead>) => void }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(lead.trainerAssigned || '');

  const handleSave = () => {
    onUpdate(lead.id, { trainerAssigned: tempName });
    setIsEditing(false);
  };

  return (
    <div className="space-y-2">
      <label className="text-[9px] uppercase font-black text-slate-400 tracking-[0.2em] block ml-1">Assigned Mentor</label>
      <div className={`flex items-center space-x-3 rounded-2xl px-4 py-3.5 transition-all border ${isEditing ? 'bg-white border-aura-indigo ring-4 ring-aura-indigo/5' : 'bg-slate-50 border-slate-100'}`}>
        <User size={14} className={isEditing ? 'text-aura-indigo' : 'text-slate-300'} />
        {isEditing ? (
          <input 
            type="text" 
            autoFocus
            className="text-sm outline-none bg-transparent w-full text-slate-800 font-bold" 
            value={tempName} 
            onChange={(e) => setTempName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            placeholder="Trainer Name"
          />
        ) : (
          <span className={`text-sm font-bold flex-1 truncate ${lead.trainerAssigned ? 'text-slate-700' : 'text-slate-400 italic'}`}>
            {lead.trainerAssigned || 'No Mentor Assigned'}
          </span>
        )}
        <button onClick={(e) => { e.stopPropagation(); isEditing ? handleSave() : setIsEditing(true); }} className="p-1.5 text-slate-400 hover:text-aura-indigo transition-colors bg-white rounded-lg shadow-sm border border-slate-100">
          {isEditing ? <Save size={14} /> : <Edit3 size={14} />}
        </button>
      </div>
    </div>
  );
};

export const TrainingDashboard = () => {
  const { leads, updateLead, moveStage, settings, startCall, endCall, activeCallLead, setEditingLead } = useApp();
  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(null);
  
  const trainingLeads = useMemo(() => 
    leads.filter(l => l.stage === LeadStage.TRAINING), 
  [leads]);

  const getDaysSinceStart = (startDateStr?: string) => {
    if (!startDateStr) return 1;
    const start = new Date(startDateStr);
    const now = new Date();
    start.setHours(0, 0, 0, 0);
    now.setHours(0, 0, 0, 0);
    const diffTime = Math.abs(now.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  return (
    <div className="space-y-8 page-enter">
      {/* COMPACT HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 px-1">
         <div>
            <div className="flex items-center space-x-2 mb-2">
               <div className="w-1.5 h-1.5 rounded-full bg-aura-indigo animate-pulse" />
               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-aura-indigo">Phase 02: Training</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tighter leading-none">batch roster</h2>
         </div>
         <div className="flex items-center space-x-3">
           <div className="inflated-element px-6 py-3 rounded-2xl bg-white border border-slate-100 flex items-center space-x-3 shadow-soft-depth">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">In Progress</p>
              <p className="text-2xl font-black text-slate-900 leading-none tracking-tighter">{trainingLeads.length}</p>
           </div>
         </div>
      </div>

      {/* HIGH DENSITY LIST */}
      <div className="flex flex-col gap-3 px-1">
        {trainingLeads.map(lead => {
          const isCalling = activeCallLead?.id === lead.id;
          const isExpanded = expandedLeadId === lead.id;
          const daysSinceStart = getDaysSinceStart(lead.trainingStartDate);
          const lastHistory = lead.history[0];
          
          return (
            <div 
              key={lead.id} 
              className={`group inflated-element bg-white rounded-3xl border transition-all duration-300 overflow-hidden ${isCalling ? 'border-cherry ring-[12px] ring-cherry/5 z-10' : 'border-slate-100 hover:border-aura-indigo'}`}
            >
              <div 
                className="p-5 flex items-center justify-between cursor-pointer active:bg-slate-50 transition-colors"
                onClick={() => setExpandedLeadId(isExpanded ? null : lead.id)}
              >
                <div className="flex items-center space-x-4 flex-1 min-w-0">
                  <div className="relative">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-black shrink-0 transition-all shadow-inner ${isCalling ? 'bg-cherry text-white animate-pulse' : 'bg-alpine text-slate-400 group-hover:bg-aura-indigo group-hover:text-white'}`}>
                      {lead.name.charAt(0)}
                    </div>
                    <div className="absolute -top-1.5 -right-1.5 bg-slate-900 text-white text-[8px] font-black px-1.5 py-0.5 rounded-lg border border-white shadow-sm">
                      D{daysSinceStart}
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
                       <p className="text-[9px] font-black text-aura-indigo uppercase tracking-widest">{lead.workingMode}</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 ml-4">
                  <button 
                    onClick={(e) => { e.stopPropagation(); setEditingLead(lead); }} 
                    className="w-11 h-11 rounded-2xl flex items-center justify-center bg-slate-50 text-slate-400 hover:text-aura-indigo active:scale-90 transition-all shadow-sm"
                  >
                    <Edit3 size={18} strokeWidth={2} />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); startCall(lead); }} 
                    disabled={!!activeCallLead}
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all active:scale-90 shadow-soft-depth ${isCalling ? 'bg-rose-500 text-white animate-pulse' : 'bg-slate-900 text-white hover:bg-aura-indigo'}`}
                  >
                    <Phone size={18} fill={isCalling ? "white" : "none"} strokeWidth={3} />
                  </button>
                  {isExpanded ? <ChevronUp size={16} className="text-slate-300" /> : <ChevronDown size={16} className="text-slate-300" />}
                </div>
              </div>

              {isExpanded && (
                <div className="px-5 pb-6 animate-in fade-in slide-in-from-top-2 duration-300 border-t border-slate-50 mt-1">
                  <div className="pt-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                       <TrainerAssignment lead={lead} onUpdate={updateLead} />
                       <div className="space-y-2">
                          <label className="text-[9px] uppercase font-black text-slate-400 tracking-[0.2em] block ml-1">Current Milestone</label>
                          <select 
                            className="w-full text-sm bg-slate-50 rounded-2xl px-4 py-3.5 border border-slate-100 outline-none text-slate-800 font-black uppercase appearance-none" 
                            value={lead.trainingStatus || 'Scheduled'} 
                            onChange={(e) => updateLead(lead.id, { trainingStatus: e.target.value })}
                          >
                            {settings.trainingStatuses.map(s => <option key={s}>{s}</option>)}
                          </select>
                       </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-50 p-3 rounded-2xl flex items-center space-x-3 border border-slate-100">
                        <MapPin size={14} className="text-aura-indigo" />
                        <span className="text-[10px] font-black text-slate-600 uppercase truncate">{lead.area}</span>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-2xl flex items-center space-x-3 border border-slate-100">
                        <Layers size={14} className="text-aura-indigo" />
                        <span className="text-[10px] font-black text-slate-600 uppercase truncate">{lead.branch} Unit</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100/50">
                       <div className="flex items-center space-x-2 mb-3">
                          <MessageSquare size={12} className="text-aura-indigo" />
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Training History</span>
                       </div>
                       {lastHistory ? (
                          <div className="space-y-1">
                             <p className="text-[11px] font-black uppercase text-aura-indigo tracking-tight">{lastHistory.outcome}</p>
                             <p className="text-xs font-medium text-slate-500 italic line-clamp-2 leading-relaxed">"{lastHistory.note || "Candidate is actively training."}"</p>
                          </div>
                       ) : (
                          <p className="text-[9px] font-black text-slate-300 uppercase italic">Fresh candidate entry</p>
                       )}
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button 
                        onClick={(e) => { e.stopPropagation(); moveStage(lead.id, LeadStage.ONBOARDING); }}
                        className="flex-1 bg-emerald-600 text-white py-4.5 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-emerald-200 active:scale-95 transition-all flex items-center justify-center gap-2 border-b-4 border-emerald-800"
                      >
                         <CheckCircle size={16} /> Complete Training
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); moveStage(lead.id, LeadStage.DEBOARDED, 'Dropped during Training'); }}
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

        {trainingLeads.length === 0 && (
          <div className="py-24 flex flex-col items-center justify-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100 shadow-premium">
             <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
               <Users size={24} className="text-slate-200" />
             </div>
             <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">No Candidates in Training</p>
          </div>
        )}
      </div>
    </div>
  );
};
