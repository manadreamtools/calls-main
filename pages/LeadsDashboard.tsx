import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { LeadStage, Lead } from '../types';
import { AutoDialer } from '../components/AutoDialer';
import {
  Phone,
  MapPin,
  Clock,
  Zap,
  ChevronDown,
  ChevronUp,
  Circle,
  UserPlus,
  ArrowRight,
  AlarmClock,
  Edit3,
  Filter,
  PlayCircle
} from 'lucide-react';

const LiveTimer = () => {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setSeconds(prev => prev + 1), 1000);
    return () => clearInterval(interval);
  }, []);
  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  return <span>{formatTime(seconds)}</span>;
};

const ReminderStatus = ({ lead }: { lead: Lead }) => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000); // Update every 30s
    return () => clearInterval(timer);
  }, []);

  const timeSource = lead.reminderTime || lead.nextFollowUp;
  if (!timeSource) return null;

  const reminderDate = new Date(timeSource);
  const diffMs = reminderDate.getTime() - now.getTime();
  const isOverdue = diffMs < 0;
  const absDiff = Math.abs(diffMs);

  const hours = Math.floor(absDiff / (1000 * 60 * 60));
  const minutes = Math.floor((absDiff % (1000 * 60 * 60)) / (1000 * 60));

  let timeStr = "";
  if (hours > 0) timeStr += `${hours}h `;
  timeStr += `${minutes}m`;

  return (
    <div className={`flex items-center space-x-1 mt-1 ${isOverdue ? 'text-rose-500' : 'text-slate-400'}`}>
      <AlarmClock size={10} strokeWidth={2.5} />
      <span className="text-[9px] font-black uppercase tracking-wider leading-none">
        {isOverdue ? `Overdue ${timeStr}` : `Remind in ${timeStr}`}
      </span>
    </div>
  );
};

export const LeadsDashboard = ({ externalSearchTerm = '', onNavigate }: { externalSearchTerm?: string, onNavigate?: (view: string) => void }) => {
  const { leads, moveStage, updateLead, activeCallLead, startCall, endCall, setEditingLead, setAutoDialMode, setDialQueue, autoDialMode, currentUser, filters, setFilters, settings } = useApp();
  const [isAutoDialActive, setIsAutoDialActive] = useState(false);
  const [localSearchTerm, setLocalSearchTerm] = useState('');
  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'hot' | 'today' | 'new'>('all');

  useEffect(() => {
    if (externalSearchTerm) setLocalSearchTerm(externalSearchTerm);
  }, [externalSearchTerm]);

  const filteredLeads = useMemo(() => {
    const term = (externalSearchTerm || localSearchTerm).toLowerCase().trim();
    let baseLeads = leads.filter(l => l.stage === LeadStage.NEW);

    // Apply Smart Filters
    if (activeFilter === 'hot') {
      // Mock logic for "Hot": e.g., leads with > 1 attempt or specific tag. For now, just high attempts.
      baseLeads = baseLeads.filter(l => (l.callAttempts || 0) > 1);
    } else if (activeFilter === 'today') {
      const today = new Date().toISOString().split('T')[0];
      baseLeads = baseLeads.filter(l => l.nextFollowUp && l.nextFollowUp.startsWith(today));
    } else if (activeFilter === 'new') {
      baseLeads = baseLeads.filter(l => (l.callAttempts || 0) === 0);
    }

    return baseLeads.filter(lead => {
      return term === '' ||
        lead.name.toLowerCase().includes(term) ||
        lead.mobile.includes(term) ||
        lead.area.toLowerCase().includes(term);
    });
  }, [leads, localSearchTerm, externalSearchTerm, activeFilter]);

  // Handler for starting Auto-Dialer
  const startAutoDialSession = () => {
    if (filteredLeads.length === 0) {
      alert("No leads to dial in current view.");
      return;
    }
    setDialQueue(filteredLeads);
    setAutoDialMode(true);
  };

  const saveToContacts = (lead: Lead) => {
    const vCard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${lead.name}`,
      `TEL;TYPE=CELL:${lead.mobile}`,
      `NOTE:Manadream Lead - ${lead.branch} (${lead.area})`,
      'END:VCARD'
    ].join('\n');
    const blob = new Blob([vCard], { type: 'text/vcard' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${lead.name.replace(/\s+/g, '_')}_Contact.vcf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSetReminder = (leadId: string, time: string) => {
    const isoTime = time ? new Date(time).toISOString() : undefined;
    updateLead(leadId, { reminderTime: isoTime, nextFollowUp: isoTime });
  };

  return (
    <div className="space-y-6 page-enter pb-32">
      <div className="flex items-center justify-between px-1">
        <div>
          <div className="flex items-center space-x-1.5 mb-1">
            <div className="w-1.5 h-1.5 rounded-full bg-cherry animate-pulse" />
            <span className="label-text text-cherry">Pipeline Active</span>
          </div>
          <h2 className="text-[28px] font-black text-slate-900 tracking-tight leading-none uppercase">Leads</h2>
        </div>

        <button
          onClick={startAutoDialSession}
          disabled={autoDialMode}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-bold text-[11px] uppercase tracking-wider transition-all active:scale-95 ${autoDialMode ? 'bg-slate-100 text-slate-400' : 'bg-slate-900 text-white shadow-premium hover:bg-black'}`}
        >
          <PlayCircle size={16} />
          <span>Auto Dial</span>
        </button>
      </div>

      {/* Smart Filters Bar */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 no-scrollbar px-1">
        <FilterButton label="All Leads" active={activeFilter === 'all'} onClick={() => setActiveFilter('all')} />
        <FilterButton label="Hot Leads" active={activeFilter === 'hot'} onClick={() => setActiveFilter('hot')} icon={<Zap size={12} />} />
        <FilterButton label="Focus Today" active={activeFilter === 'today'} onClick={() => setActiveFilter('today')} icon={<AlarmClock size={12} />} />
        <FilterButton label="Untouched" active={activeFilter === 'new'} onClick={() => setActiveFilter('new')} />
      </div>

      <div className="space-y-2">
        {filteredLeads.map(lead => {
          const isCalling = activeCallLead?.id === lead.id;
          const isExpanded = expandedLeadId === lead.id;
          const lastHistory = lead.history[0];

          return (
            <div
              key={lead.id}
              className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden ${isCalling ? 'border-cherry shadow-glow' : 'border-slate-50 shadow-sm'}`}
            >
              <div
                className="p-3.5 flex items-center justify-between cursor-pointer active:bg-slate-50/50"
                onClick={() => setExpandedLeadId(isExpanded ? null : lead.id)}
              >
                <div className="flex items-center space-x-3.5 flex-1 min-w-0">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-[13px] font-black shrink-0 transition-colors ${isCalling ? 'bg-cherry text-white animate-pulse' : 'bg-slate-50 text-slate-400'}`}>
                    {lead.name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-[13px] font-bold text-slate-900 tracking-tight leading-none truncate">{lead.name}</h3>
                      <div className="flex space-x-0.5 shrink-0">
                        {[...Array(3)].map((_, i) => (
                          <Circle key={i} size={5} strokeWidth={4} className={i < lead.callAttempts ? 'fill-cherry text-cherry' : 'fill-slate-100 text-slate-100'} />
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col mt-0.5">
                      <div className="flex items-center space-x-2">
                        <p className="text-slate-400 font-medium text-[11px] leading-none">{lead.mobile}</p>
                        <span className="w-0.5 h-0.5 bg-slate-200 rounded-full" />
                        <p className="compact-text text-aura-indigo leading-none">{lead.workingMode}</p>
                      </div>

                      {/* Admin View: Show Assigned Agent */}
                      {currentUser?.role === 'Admin' && lead.assignedCaller && (
                        <div className="mt-1 flex items-center">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mr-1">Assigned:</span>
                          <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-md truncate max-w-[100px]">
                            {lead.assignedCaller}
                          </span>
                        </div>
                      )}

                      <ReminderStatus lead={lead} />
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2.5">
                  <button
                    onClick={(e) => { e.stopPropagation(); setEditingLead(lead); }}
                    className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-aura-indigo transition-all active:scale-90"
                  >
                    <Edit3 size={16} strokeWidth={1.5} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); startCall(lead); }}
                    disabled={!!activeCallLead}
                    className={`p-2 rounded-lg transition-all shadow-sm ${isCalling ? 'bg-rose-500 text-white' : 'bg-slate-900 text-white hover:bg-slate-950 active:scale-90'}`}
                  >
                    <Phone size={16} strokeWidth={1.5} />
                  </button>
                  <div className="text-slate-300">
                    {isExpanded ? <ChevronUp size={16} strokeWidth={1.5} /> : <ChevronDown size={16} strokeWidth={1.5} />}
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="px-3.5 pb-4 animate-in fade-in duration-200 border-t border-slate-50 mt-1">
                  <div className="pt-4 space-y-4">
                    <div className="space-y-1.5">
                      <label className="label-text flex items-center space-x-2">
                        <AlarmClock size={12} className="text-aura-indigo" />
                        <span>Set Follow-up Reminder</span>
                      </label>
                      <input
                        type="datetime-local"
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 font-bold text-[11px] outline-none focus:bg-white transition-all"
                        value={lead.reminderTime ? lead.reminderTime.slice(0, 16) : ''}
                        onChange={(e) => handleSetReminder(lead.id, e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-slate-50 p-2 rounded-xl flex items-center space-x-2 border border-slate-100">
                        <MapPin size={12} className="text-aura-indigo" strokeWidth={1.5} />
                        <span className="compact-text text-slate-600 truncate">{lead.area}</span>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-xl flex items-center space-x-2 border border-slate-100">
                        <Clock size={12} className="text-aura-indigo" strokeWidth={1.5} />
                        <span className="compact-text text-slate-600 truncate">{lead.callAttempts} Records</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50/50 border border-slate-100">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="label-text">Recent Interaction</span>
                        {isCalling && <div className="text-[10px] font-black text-rose-500 tabular-nums"><LiveTimer /></div>}
                      </div>
                      {lastHistory ? (
                        <div className="space-y-0.5">
                          <p className="compact-text text-aura-indigo leading-tight uppercase">{lastHistory.outcome}</p>
                          <p className="text-[12px] font-medium text-slate-500 italic line-clamp-2 leading-tight">"{lastHistory.note || "Fresh recruitment lead."}"</p>
                        </div>
                      ) : (
                        <p className="label-text text-slate-300 italic">No logs found</p>
                      )}
                    </div>

                    <div className="flex gap-2.5">
                      <button
                        onClick={(e) => { e.stopPropagation(); saveToContacts(lead); }}
                        className="p-3 bg-white border border-slate-100 text-slate-400 rounded-xl transition-all active:scale-90"
                      >
                        <UserPlus size={18} strokeWidth={1.5} />
                      </button>

                      {isCalling && (
                        <button onClick={(e) => { e.stopPropagation(); endCall(); }} className="flex-1 bg-rose-500 text-white py-3 rounded-xl font-bold text-[12px] uppercase tracking-wider shadow-sm active:scale-95 transition-all">
                          End Call
                        </button>
                      )}

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          moveStage(lead.id, LeadStage.TRAINING);
                          if (onNavigate) onNavigate('training');
                        }}
                        className="flex-1 bg-emerald-600 text-white py-3 rounded-xl font-bold text-[12px] uppercase tracking-wider shadow-sm flex items-center justify-center space-x-2 active:scale-95 transition-all"
                      >
                        <span>Approve Training</span>
                        <ArrowRight size={14} strokeWidth={2} />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filteredLeads.length === 0 && (
          <div className="py-20 flex flex-col items-center justify-center bg-white rounded-3xl border border-dashed border-slate-100">
            <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center mb-2.5">
              <Zap size={18} className="text-slate-200" strokeWidth={1.5} />
            </div>
            <p className="label-text">No leads found for "{activeFilter}"</p>
          </div>
        )}
      </div>

      <AutoDialer />
    </div>
  );
};

const FilterButton = ({ label, active, onClick, icon }: { label: string, active: boolean, onClick: () => void, icon?: React.ReactNode }) => (
  <button
    onClick={onClick}
    className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-full border text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-all ${active ? 'bg-slate-900 border-slate-900 text-white shadow-md' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}
  >
    {icon && <span>{icon}</span>}
    <span>{label}</span>
  </button>
);
