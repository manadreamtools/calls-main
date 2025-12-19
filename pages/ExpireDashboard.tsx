
import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { LeadStage } from '../types';
import { 
  Archive, 
  RefreshCcw, 
  Phone, 
  ChevronDown, 
  ChevronUp, 
  Clock, 
  AlertTriangle,
  Circle,
  ShieldOff
} from 'lucide-react';

export const ExpireDashboard = () => {
  const { leads, updateLead, startCall, activeCallLead } = useApp();
  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(null);

  const expiredLeads = useMemo(() => 
    leads.filter(l => l.stage === LeadStage.EXPIRED), 
  [leads]);

  const handleRestore = (leadId: string) => {
      updateLead(leadId, {
          stage: LeadStage.NEW,
          callAttempts: 0,
          nextFollowUp: null, 
          exitReason: undefined
      });
  };

  return (
    <div className="space-y-8 page-enter">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 px-1">
         <div>
            <div className="flex items-center space-x-2 mb-2">
               <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />
               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Pipeline Cooldown</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tighter leading-none">expired</h2>
         </div>
         <div className="flex items-center space-x-3">
           <div className="inflated-element px-6 py-3 rounded-2xl bg-white border border-slate-100 flex items-center space-x-3 shadow-soft-depth">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Archived</p>
              <p className="text-2xl font-black text-slate-900 leading-none tracking-tighter">{expiredLeads.length}</p>
           </div>
         </div>
      </div>

      <div className="flex flex-col gap-3 px-1">
        {expiredLeads.map(lead => {
          const isExpanded = expandedLeadId === lead.id;
          const isCalling = activeCallLead?.id === lead.id;
          
          return (
            <div 
              key={lead.id} 
              className={`group inflated-element bg-white rounded-3xl border transition-all duration-300 overflow-hidden border-slate-100 hover:border-slate-300 shadow-sm`}
            >
              <div 
                className="p-5 flex items-center justify-between cursor-pointer active:bg-slate-50 transition-colors"
                onClick={() => setExpandedLeadId(isExpanded ? null : lead.id)}
              >
                <div className="flex items-center space-x-4 flex-1 min-w-0">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-black shrink-0 transition-all shadow-inner bg-slate-50 text-slate-400`}>
                    <Archive size={22} />
                  </div>
                  
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-lg font-black text-slate-900 tracking-tight leading-none truncate">
                        {lead.name}
                      </h3>
                      <div className="flex space-x-1 shrink-0">
                        {[...Array(3)].map((_, i) => (
                          <Circle key={i} size={6} strokeWidth={4} className={i < lead.callAttempts ? 'fill-rose-400 text-rose-400' : 'fill-slate-200 text-slate-200'} />
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 mt-1.5">
                       <p className="text-slate-400 font-bold text-xs">{lead.mobile}</p>
                       <span className="w-1 h-1 bg-slate-200 rounded-full" />
                       <p className="text-[9px] font-black text-rose-400 uppercase tracking-widest">Timeout</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 ml-4">
                  <button 
                    onClick={(e) => { e.stopPropagation(); startCall(lead); }} 
                    disabled={!!activeCallLead}
                    className="w-11 h-11 rounded-2xl flex items-center justify-center transition-all active:scale-90 shadow-soft-depth bg-slate-50 text-slate-300 hover:bg-slate-900 hover:text-white"
                  >
                    <Phone size={18} strokeWidth={3} />
                  </button>
                  {isExpanded ? <ChevronUp size={16} className="text-slate-300" /> : <ChevronDown size={16} className="text-slate-300" />}
                </div>
              </div>

              {isExpanded && (
                <div className="px-5 pb-6 animate-in fade-in slide-in-from-top-2 duration-300 border-t border-slate-50 mt-1">
                  <div className="pt-6 space-y-5">
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-start space-x-3">
                       <AlertTriangle size={14} className="text-amber-500 mt-0.5 shrink-0" />
                       <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Status Report</p>
                          <p className="text-xs font-bold text-slate-600">This lead exceeded the max call attempt limit ({lead.callAttempts}/3) or was marked as an invalid contact.</p>
                       </div>
                    </div>

                    <div className="flex gap-3">
                       <button 
                         onClick={() => handleRestore(lead.id)}
                         className="flex-1 bg-slate-900 text-white py-4.5 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 border-b-4 border-slate-700"
                       >
                         <RefreshCcw size={16} /> Reactivate Pipeline
                       </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {expiredLeads.length === 0 && (
          <div className="py-24 flex flex-col items-center justify-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
             <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
               <ShieldOff size={24} className="text-slate-200" />
             </div>
             <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">No Expired Leads</p>
          </div>
        )}
      </div>
    </div>
  );
};
