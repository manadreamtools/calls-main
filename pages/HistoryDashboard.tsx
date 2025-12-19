
import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { HistoryType, Lead } from '../types';
import { 
  History, 
  Phone, 
  ArrowRight, 
  UserPlus, 
  CalendarCheck, 
  MessageSquare,
  Clock,
  User,
  Search
} from 'lucide-react';

interface CombinedHistoryItem {
  leadId: string;
  leadName: string;
  leadMobile: string;
  record: any;
}

export const HistoryDashboard = () => {
  const { leads } = useApp();
  const [searchTerm, setSearchTerm] = React.useState('');

  const allHistory = useMemo(() => {
    const combined: CombinedHistoryItem[] = [];
    leads.forEach(lead => {
      lead.history.forEach(record => {
        combined.push({
          leadId: lead.id,
          leadName: lead.name,
          leadMobile: lead.mobile,
          record
        });
      });
    });

    return combined
      .filter(item => {
        const search = searchTerm.toLowerCase();
        return item.leadName.toLowerCase().includes(search) || 
               item.leadMobile.includes(search) ||
               item.record.outcome.toLowerCase().includes(search);
      })
      .sort((a, b) => new Date(b.record.date).getTime() - new Date(a.record.date).getTime());
  }, [leads, searchTerm]);

  const getIcon = (type: HistoryType) => {
    switch (type) {
      case 'call': return <Phone size={14} />;
      case 'stage': return <ArrowRight size={14} />;
      case 'creation': return <UserPlus size={14} />;
      case 'attendance': return <CalendarCheck size={14} />;
      default: return <MessageSquare size={14} />;
    }
  };

  const getBg = (type: HistoryType) => {
    switch (type) {
      case 'call': return 'bg-indigo-50 text-indigo-600';
      case 'stage': return 'bg-amber-50 text-amber-600';
      case 'creation': return 'bg-emerald-50 text-emerald-600';
      case 'attendance': return 'bg-blue-50 text-blue-600';
      default: return 'bg-slate-50 text-slate-600';
    }
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Movement History</h2>
          <p className="text-slate-500 mt-1 text-lg font-medium">Real-time log of every interaction and stage change.</p>
        </div>
        <div className="relative group w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Filter by name, mobile or action..." 
            className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-premium overflow-hidden">
        {allHistory.length > 0 ? (
          <div className="divide-y divide-slate-50">
            {allHistory.map((item, index) => (
              <div key={item.record.id + index} className="p-6 hover:bg-slate-50/50 transition-all flex flex-col md:flex-row md:items-center gap-4">
                <div className="flex items-center gap-4 min-w-[240px]">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${getBg(item.record.type)}`}>
                    {getIcon(item.record.type)}
                  </div>
                  <div>
                    <h4 className="font-black text-slate-800 text-sm">{item.leadName}</h4>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.leadMobile}</p>
                  </div>
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border ${getBg(item.record.type)} border-current/10`}>
                      {item.record.type}
                    </span>
                    <span className="font-bold text-slate-700 text-sm">
                      {item.record.outcome}
                    </span>
                  </div>
                  {item.record.note && (
                    <p className="text-xs text-slate-500 mt-1 italic">"{item.record.note}"</p>
                  )}
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end gap-3 md:gap-1 text-right shrink-0">
                  <div className="flex items-center text-slate-400 font-bold text-xs">
                    <Clock size={12} className="mr-1.5" />
                    {new Date(item.record.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    {new Date(item.record.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                  </div>
                  {item.record.duration && (
                    <div className="bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded text-[10px] font-black">
                      {formatDuration(item.record.duration)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-32 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <History size={32} className="text-slate-200" />
            </div>
            <p className="text-slate-400 font-black uppercase tracking-widest text-sm">No History Recorded</p>
            <p className="text-slate-300 text-xs font-bold mt-2">Actions will appear here as they happen.</p>
          </div>
        )}
      </div>
    </div>
  );
};
