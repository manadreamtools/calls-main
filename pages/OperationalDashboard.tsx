
import React, { useMemo, useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { LeadStage } from '../types';
import { 
  BarChart3, 
  Users, 
  Bike, 
  UserCheck, 
  CheckCircle2, 
  Download, 
  Upload, 
  Clock, 
  ArrowRight, 
  ChevronRight, 
  TrendingUp, 
  Zap, 
  Search,
  FileJson, 
  FileSpreadsheet, 
  UserPlus, 
  X, 
  Share2, 
  Database 
} from 'lucide-react';

export const OperationalDashboard = ({ onNavigate }: { onNavigate: (view: string) => void }) => {
  const { leads, exportLeads, importLeads } = useApp();
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const container = document.querySelector('.scroll-container');
    if (!container) return;
    const handleScroll = () => {
      setIsScrolled(container.scrollTop > 60);
    };
    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  const stats = useMemo(() => {
    return {
      total: leads.length,
      new: leads.filter(l => l.stage === LeadStage.NEW).length,
      training: leads.filter(l => l.stage === LeadStage.TRAINING).length,
      onboarding: leads.filter(l => l.stage === LeadStage.ONBOARDING).length,
      joined: leads.filter(l => l.stage === LeadStage.COMPLETE).length,
      unexportedCount: leads.filter(l => !l.isExported).length,
    };
  }, [leads]);

  const followUpsToday = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return leads.filter(l => l.nextFollowUp?.startsWith(today) && l.stage === LeadStage.NEW).slice(0, 5);
  }, [leads]);

  const handleImportClick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const success = await importLeads(file);
    if (success) alert("Data Roster Updated Successfully");
    else alert("Invalid backup file. Use .json or .csv");
  };

  const handleExport = (format: 'json' | 'csv' | 'vcf', filter: 'all' | 'new') => {
    exportLeads(format, filter);
    setIsExportMenuOpen(false);
  };

  return (
    <div className="space-y-6 pb-32 pt-2 page-enter">
      
      {/* HERO SECTION */}
      <div className={`transition-all duration-300 transform ${isScrolled ? 'opacity-0 -translate-y-6 pointer-events-none h-0 mb-0 overflow-hidden' : 'opacity-100 translate-y-0 h-auto mb-4'}`}>
        <div className="flex items-center space-x-2 mb-5 px-1 pt-4">
          <div className="h-0.5 w-6 bg-aura-indigo rounded-full" />
          <span className="label-text text-aura-indigo">Executive Command</span>
        </div>

        <div className="flex flex-row items-center gap-3 px-1">
          <button 
            onClick={() => setIsExportMenuOpen(true)}
            className="flex-1 px-4 py-3.5 rounded-2xl bg-slate-900 text-white flex items-center justify-center space-x-2 shadow-premium active:scale-98 transition-all"
          >
            <Download size={16} strokeWidth={1.5} />
            <span className="text-[11px] font-bold uppercase tracking-wider">Export</span>
          </button>

          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 px-4 py-3.5 rounded-2xl bg-white border border-slate-100 flex items-center justify-center space-x-2 shadow-soft-depth active:scale-98 transition-all"
          >
            <Upload size={16} strokeWidth={1.5} className="text-aura-indigo" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">Import</span>
          </button>
        </div>
      </div>

      {/* CORE CONTENT AREA */}
      <div>
        <div className="px-1 mb-6">
          <h2 className="text-[32px] font-black text-slate-900 tracking-tightest leading-none">
            operational<br/>command
          </h2>
        </div>

        {/* COMPACT STATS GRID */}
        <div className="grid grid-cols-2 gap-3 px-1">
          {[
            { label: 'Pipeline', val: stats.new, icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50', view: 'leads' },
            { label: 'Training', val: stats.training, icon: Bike, color: 'text-amber-600', bg: 'bg-amber-50', view: 'training' },
            { label: 'Verify', val: stats.onboarding, icon: UserCheck, color: 'text-violet-600', bg: 'bg-violet-50', view: 'onboarding' },
            { label: 'Active', val: stats.joined, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50', view: 'complete' },
          ].map((s) => (
            <button 
              key={s.label}
              onClick={() => onNavigate(s.view)}
              className="p-4 rounded-3xl bg-white border border-slate-50 shadow-premium flex flex-col items-start text-left hover:border-aura-indigo/10 transition-all"
            >
              <div className={`p-2 rounded-xl ${s.bg} ${s.color} mb-3.5`}>
                <s.icon size={18} strokeWidth={1.5} />
              </div>
              <p className="label-text mb-0.5">{s.label}</p>
              <p className="text-[28px] font-black text-slate-900 tracking-tight leading-none">{s.val}</p>
            </button>
          ))}
        </div>

        {/* FOLLOW UPS */}
        <div className="mt-8 space-y-4 px-1">
           <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center">
                <Clock size={16} className="mr-2 text-cherry" strokeWidth={2} /> To-do Today
              </h3>
              <button onClick={() => onNavigate('leads')} className="label-text text-aura-indigo">
                View All
              </button>
           </div>
           
           <div className="space-y-2">
              {followUpsToday.length > 0 ? followUpsToday.map(lead => (
                <div key={lead.id} className="bg-white p-3.5 rounded-2xl border border-slate-50 flex items-center justify-between shadow-soft-depth hover:border-indigo-100 transition-all">
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 bg-slate-50 text-slate-400 font-bold rounded-xl flex items-center justify-center text-xs shadow-inner">
                      {lead.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 text-[13px] leading-tight truncate">{lead.name}</p>
                      <p className="label-text text-[9px] truncate">{lead.area}</p>
                    </div>
                  </div>
                  <button onClick={() => onNavigate('leads')} className="p-2 bg-indigo-50 text-indigo-600 rounded-lg active:scale-90 transition-all">
                    <ArrowRight size={14} strokeWidth={2} />
                  </button>
                </div>
              )) : (
                <div className="py-10 bg-white/50 rounded-3xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-center">
                  <p className="label-text text-slate-300">No follow-ups today</p>
                </div>
              )}
           </div>
        </div>
      </div>

      <input ref={fileInputRef} type="file" accept=".json,.csv" className="hidden" onChange={handleImportClick} />

      {/* EXPORT HUB MODAL */}
      {isExportMenuOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-white/60 backdrop-blur-md" onClick={() => setIsExportMenuOpen(false)} />
          <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-premium border border-slate-100 p-6 animate-in fade-in scale-95 duration-200">
            <button onClick={() => setIsExportMenuOpen(false)} className="absolute top-4 right-4 p-2 text-slate-400"><X size={16}/></button>
            <div className="mb-6 text-center">
              <div className="w-10 h-10 bg-aura-indigo/10 text-aura-indigo rounded-xl flex items-center justify-center mx-auto mb-3.5">
                <Share2 size={20} strokeWidth={1.5} />
              </div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">Sync Vault</h3>
              <p className="text-slate-500 font-medium text-[11px] mt-1">Export your data to external formats.</p>
            </div>
            <div className="grid grid-cols-1 gap-2">
              <button onClick={() => handleExport('json', 'all')} className="flex items-center space-x-3 p-3 bg-slate-50 hover:bg-slate-100 rounded-xl transition-all">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center"><FileJson size={14}/></div>
                <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">Full JSON Backup</p>
              </button>
              <button onClick={() => handleExport('csv', 'all')} className="flex items-center space-x-3 p-3 bg-slate-50 hover:bg-slate-100 rounded-xl transition-all">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center"><FileSpreadsheet size={14}/></div>
                <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">Excel Spreadsheet</p>
              </button>
              <button onClick={() => handleExport('vcf', 'new')} className="flex items-center space-x-3 p-3 bg-slate-900 text-white rounded-xl transition-all">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center"><UserPlus size={14}/></div>
                <p className="text-[11px] font-bold uppercase tracking-wider">Sync New (VCF)</p>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
