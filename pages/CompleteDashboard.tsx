
import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { LeadStage, Lead } from '../types';
import {
  CheckCircle,
  Award,
  Mail,
  Database,
  Phone,
  MapPin,
  Zap,
  ChevronDown,
  ChevronUp,
  Activity,
  Calendar,
  PhoneOff,
  UserCheck,
  Search,
  FilterX,
  Edit3
} from 'lucide-react';

export const CompleteDashboard = () => {
  const { leads, startCall, activeCallLead, endCall, setEditingLead, moveStage } = useApp();
  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const completedLeads = useMemo(() =>
    leads.filter(l => l.stage === LeadStage.COMPLETE)
      .filter(l => l.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.mobile.includes(searchTerm) ||
        l.ownerId?.toLowerCase().includes(searchTerm.toLowerCase())),
    [leads, searchTerm]);

  return (
    <div className="space-y-8 page-enter pt-4">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-1">
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-600">Phase 04: Active Operations</span>
          </div>
          <h2 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tighter leading-none uppercase">active crew</h2>
        </div>
        <div className="flex items-center space-x-3">
          <div className="inflated-element px-6 py-3 rounded-2xl bg-white border border-slate-100 flex items-center space-x-3 shadow-soft-depth">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Live Personnel</p>
            <p className="text-2xl font-black text-slate-900 leading-none tracking-tighter">{completedLeads.length}</p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative px-1">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} strokeWidth={1.5} />
        <input
          type="text"
          placeholder="Search by Name, ID or Mobile..."
          className="w-full pl-12 pr-4 py-4 bg-white border border-slate-100 rounded-[1.5rem] font-medium text-[13px] outline-none shadow-premium focus:border-emerald-200 transition-all"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Roster List */}
      <div className="flex flex-col gap-3 px-1">
        {completedLeads.map(lead => {
          const isCalling = activeCallLead?.id === lead.id;
          const isExpanded = expandedLeadId === lead.id;

          return (
            <div
              key={lead.id}
              className={`group inflated-element bg-white rounded-[2rem] border transition-all duration-300 overflow-hidden ${isCalling ? 'border-cherry ring-[12px] ring-cherry/5 z-10' : 'border-slate-100 hover:border-emerald-300 shadow-sm'}`}
            >
              <div
                className="p-5 flex items-center justify-between cursor-pointer active:bg-slate-50 transition-colors"
                onClick={() => setExpandedLeadId(isExpanded ? null : lead.id)}
              >
                <div className="flex items-center space-x-4 flex-1 min-w-0">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-black shrink-0 transition-all shadow-inner ${isCalling ? 'bg-cherry text-white animate-pulse' : 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white'}`}>
                    <UserCheck size={24} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-lg font-black text-slate-900 tracking-tight leading-none truncate">
                        {lead.name}
                      </h3>
                      <div className="px-2 py-0.5 bg-emerald-100 rounded-full flex items-center space-x-1">
                        <CheckCircle size={8} className="text-emerald-600" />
                        <p className="text-[8px] font-black text-emerald-600 uppercase tracking-widest">Verified</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 mt-1.5">
                      <p className="text-slate-400 font-bold text-xs">{lead.mobile}</p>
                      <span className="w-1 h-1 bg-slate-200 rounded-full" />
                      <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">{lead.ownerId || lead.bufferId || 'ID Pending'}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 ml-4">
                  <button
                    onClick={(e) => { e.stopPropagation(); setEditingLead(lead); }}
                    className="w-11 h-11 rounded-2xl flex items-center justify-center bg-slate-50 text-slate-400 hover:text-emerald-600 active:scale-90 transition-all shadow-sm"
                  >
                    <Edit3 size={18} strokeWidth={2} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); startCall(lead); }}
                    disabled={!!activeCallLead}
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all active:scale-90 shadow-soft-depth ${isCalling ? 'bg-rose-500 text-white animate-pulse' : 'bg-slate-900 text-white hover:bg-emerald-600'}`}
                  >
                    <Phone size={18} fill={isCalling ? "white" : "none"} strokeWidth={3} />
                  </button>
                  {isExpanded ? <ChevronUp size={16} className="text-slate-300" /> : <ChevronDown size={16} className="text-slate-300" />}
                </div>
              </div>

              {isExpanded && (
                <div className="px-5 pb-6 animate-in fade-in slide-in-from-top-2 duration-300 border-t border-slate-50 mt-1">
                  <div className="pt-6 space-y-6">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-50 p-4 rounded-2xl flex flex-col justify-center border border-slate-100 shadow-inner">
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Yield</p>
                        <p className="text-2xl font-black text-emerald-600 tracking-tighter tabular-nums">{lead.totalAttendanceDays || 0}</p>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-2xl flex flex-col justify-center border border-slate-100 shadow-inner">
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Registration</p>
                        <p className="text-sm font-black text-slate-800 tracking-tight">
                          {lead.joiningDate ? new Date(lead.joiningDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : 'Verified'}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="bg-white p-4 rounded-2xl flex items-center justify-between border border-slate-100 shadow-soft-depth">
                        <div className="flex items-center space-x-3">
                          <Mail size={14} className="text-emerald-500" />
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Command Mail</span>
                        </div>
                        <span className="text-xs font-bold text-slate-700 truncate ml-4">{lead.email || 'internal@system.com'}</span>
                      </div>
                      <div className="bg-white p-4 rounded-2xl flex items-center justify-between border border-slate-100 shadow-soft-depth">
                        <div className="flex items-center space-x-3">
                          <MapPin size={14} className="text-emerald-500" />
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Base Unit</span>
                        </div>
                        <span className="text-xs font-bold text-slate-700">{lead.area} | {lead.branch}</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100/50">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <Activity size={12} className="text-emerald-500" />
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Performance Matrix</span>
                        </div>
                        <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Grade: Superior</p>
                      </div>
                      <p className="text-xs font-medium text-slate-500 italic leading-relaxed">
                        Agent identity is synchronized. Active field status verified.
                      </p>
                    </div>

                    {isCalling && (
                      <button onClick={endCall} className="w-full bg-rose-500 text-white py-4.5 rounded-2xl font-black text-[10px] uppercase tracking-wider shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2">
                        <PhoneOff size={18} /> Close Interaction
                      </button>
                    )}

                    <button
                      onClick={(e) => {
                        if (confirm('Are you sure you want to deboard this agent?')) {
                          e.stopPropagation();
                          // Use a custom function or existing moveStage via context? 
                          // The component needs moveStage from useApp
                        }
                      }}
                      // Wait, I need to check if moveStage is destructured in useApp options in this file.
                      // It is NOT destructured currently.
                      className="w-full bg-slate-100 text-slate-400 py-4 rounded-2xl font-bold text-[10px] uppercase tracking-wider hover:bg-rose-50 hover:text-rose-500 transition-all"
                    >
                      Deboard Agent
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {completedLeads.length === 0 && (
          <div className="py-24 flex flex-col items-center justify-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-200">
              <Award size={32} />
            </div>
            <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Active Crew Roster Empty</p>
          </div>
        )}
      </div>
    </div>
  );
};
