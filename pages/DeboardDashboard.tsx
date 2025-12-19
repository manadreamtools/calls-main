
import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { LeadStage } from '../types';
import { 
  UserMinus, 
  Phone, 
  ChevronDown, 
  ChevronUp, 
  AlertCircle,
  Clock,
  MessageSquare,
  ArrowRight,
  FilterX
} from 'lucide-react';

export const DeboardDashboard = () => {
  const { leads, startCall, activeCallLead } = useApp();
  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(null);
  
  const deboardLeads = useMemo(() => 
    leads.filter(l => l.stage === LeadStage.DEBOARDED), 
  [leads]);

  return (
    <div className="space-y-8 page-enter">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 px-1">
         <div>
            <div className="flex items-center space-x-2 mb-2">
               <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-rose-500">Pipeline Archive</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tighter leading-none">deboarded</h2>
         </div>
         <div className="flex items-center space-x-3">
           <div className="inflated-element px-6 py-3 rounded-2xl bg-white border border-slate-100 flex items-center space-x-3 shadow-soft-depth">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total</p>
              <p className="text-2xl font-black text-slate-900 leading-none tracking-tighter">{deboardLeads.length}</p>
           </div>
         </div>
      </div>

      <div className="flex flex-col gap-3 px-1">
        {deboardLeads.map(lead => {
          const isCalling = activeCallLead?.id === lead.id;
          const isExpanded = expandedLeadId === lead.id;
          const lastHistory = lead.history[0];
          
          return (
            <div 
              key={lead.id} 
              className={`group inflated-element bg-white rounded-3xl border transition-all duration-300 overflow-hidden border-slate-100 hover:border-rose-200`}
            >
              <div 
                className="p-5 flex items-center justify-between cursor-pointer active:bg-slate-50 transition-colors"
                onClick={() => setExpandedLeadId(isExpanded ? null : lead.id)}
              >
                <div className="flex items-center space-x-4 flex-1 min-w-0">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-black shrink-0 transition-all shadow-inner bg-rose-50 text-rose-400`}>
                    <UserMinus size={22} />
                  </div>
                  
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-lg font-black text-slate-900 tracking-tight leading-none truncate">
                        {lead.name}
                      </h3>
                      <div className="px-2 py-0.5 bg-rose-100 rounded-lg">
                         <p className="text-[8px] font-black text-rose-600 uppercase tracking-widest truncate max-w-[80px]">
                            {lead.exitReason || 'Dropped'}
                         </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 mt-1.5">
                       <p className="text-slate-400 font-bold text-xs">{lead.mobile}</p>
                       <span className="w-1 h-1 bg-slate-200 rounded-full" />
                       <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{lead.branch}</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 ml-4">
                  <button 
                    onClick={(e) => { e.stopPropagation(); startCall(lead); }} 
                    disabled={!!activeCallLead}
                    className="w-11 h-11 rounded-2xl flex items-center justify-center transition-all active:scale-90 shadow-soft-depth bg-slate-100 text-slate-400 hover:bg-slate-900 hover:text-white"
                  >
                    <Phone size={18} strokeWidth={3} />
                  </button>
                  {isExpanded ? <ChevronUp size={16} className="text-slate-300" /> : <ChevronDown size={16} className="text-slate-300" />}
                </div>
              </div>

              {isExpanded && (
                <div className="px-5 pb-6 animate-in fade-in slide-in-from-top-2 duration-300 border-t border-slate-50 mt-1">
                  <div className="pt-6 space-y-5">
                    <div className="bg-rose-50/50 p-4 rounded-2xl border border-rose-100 flex items-start space-x-3">
                       <AlertCircle size={14} className="text-rose-500 mt-0.5 shrink-0" />
                       <div>
                          <p className="text-[9px] font-black text-rose-600 uppercase tracking-widest mb-1">Exit Reason Detail</p>
                          <p className="text-xs font-bold text-rose-900">{lead.exitReason || "No specific reason logged by the recruiter."}</p>
                       </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                       <div className="flex items-center space-x-2 mb-3">
                          <MessageSquare size={12} className="text-slate-400" />
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Last Interaction Log</span>
                       </div>
                       {lastHistory ? (
                          <div className="space-y-1">
                             <p className="text-[11px] font-black uppercase text-slate-600 tracking-tight">{lastHistory.outcome}</p>
                             <p className="text-xs font-medium text-slate-400 italic leading-relaxed">"{lastHistory.note || "No notes recorded."}"</p>
                          </div>
                       ) : (
                          <p className="text-[9px] font-black text-slate-300 uppercase italic">Fresh entry, no logs</p>
                       )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                       <div className="bg-slate-50 p-3 rounded-2xl flex items-center space-x-3 border border-slate-100">
                          <Clock size={12} className="text-slate-400" />
                          <span className="text-[9px] font-black text-slate-500 uppercase">Attempts: {lead.callAttempts}</span>
                       </div>
                       <button 
                         onClick={() => {/* logic to restore lead could go here if needed */}}
                         className="bg-white border border-slate-200 p-3 rounded-2xl flex items-center justify-center space-x-2 text-[9px] font-black text-slate-400 uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all active:scale-95"
                       >
                         <ArrowRight size={12} />
                         <span>Re-Queue Lead</span>
                       </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {deboardLeads.length === 0 && (
          <div className="py-24 flex flex-col items-center justify-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
             <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
               <FilterX size={24} className="text-slate-200" />
             </div>
             <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">No Deboarded Candidates</p>
          </div>
        )}
      </div>
    </div>
  );
};
