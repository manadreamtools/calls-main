
import React, { useState, useCallback, memo, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Trash2, 
  Plus, 
  Save, 
  ClipboardList, 
  PhoneCall, 
  UserMinus, 
  GraduationCap, 
  Users, 
  MapPin, 
  Truck, 
  AlertOctagon, 
  RefreshCcw, 
  Zap, 
  Eye, 
  EyeOff,
  Download,
  Upload,
  Database
} from 'lucide-react';

const ConfigSection = memo(({ title, items, disabledItems, newItem, setNewItem, category, icon: Icon, onAdd, onRemove, onToggle }: any) => {
  return (
    <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-premium border border-slate-100 flex flex-col h-full transition-all hover:shadow-xl group">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-3 bg-indigo-50 rounded-2xl group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
          {Icon && <Icon size={20} className="" />}
        </div>
        <h3 className="text-lg font-black text-slate-800 tracking-tight">{title}</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto mb-6 max-h-[300px] custom-scrollbar pr-2">
        <div className="flex flex-col gap-2">
          {items.map((item: string, idx: number) => {
            const isDisabled = disabledItems?.includes(item);
            return (
              <div key={`${category}-${idx}`} className={`flex items-center justify-between p-3 rounded-xl border transition-all ${isDisabled ? 'bg-slate-50 opacity-60 border-slate-100' : 'bg-white border-slate-200'}`}>
                <span className={`text-[11px] font-black uppercase tracking-widest ${isDisabled ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                  {item}
                </span>
                <div className="flex items-center space-x-2">
                  <button 
                    type="button" 
                    onClick={() => onToggle(category, item)} 
                    className={`p-1.5 rounded-lg transition-all active:scale-90 ${isDisabled ? 'text-slate-300 bg-slate-100 hover:text-indigo-600' : 'text-indigo-400 bg-indigo-50 hover:bg-indigo-600 hover:text-white'}`}
                    title={isDisabled ? "Enable" : "Disable"}
                  >
                    {isDisabled ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => onRemove(category, idx)} 
                    className="p-1.5 rounded-lg text-slate-300 bg-slate-50 hover:bg-red-50 hover:text-red-600 transition-all active:scale-90"
                    title="Remove Permanently"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
          {items.length === 0 && (
            <div className="w-full py-8 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">Empty Category</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-2 mt-auto">
        <input type="text" placeholder={`Add ${title.toLowerCase()}...`} className="flex-1 bg-slate-50 border border-slate-200 text-sm font-bold rounded-xl px-4 py-3.5 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 transition-all" value={newItem} onChange={(e) => setNewItem(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && onAdd(category, newItem, setNewItem)} />
        <button onClick={() => onAdd(category, newItem, setNewItem)} className="bg-slate-900 hover:bg-black text-white w-12 h-12 rounded-xl shadow-lg flex items-center justify-center shrink-0 active:scale-90 transition-transform"><Plus size={24} strokeWidth={3} /></button>
      </div>
    </div>
  );
});

export const SettingsDashboard = () => {
  const { settings, updateSettings, toggleSettingItemStatus, resetAllData, exportLeads, importLeads } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [newBranch, setNewBranch] = useState('');
  const [newVehicle, setNewVehicle] = useState('');
  const [newWorkingMode, setNewWorkingMode] = useState('');
  const [newChecklistItem, setNewChecklistItem] = useState('');
  const [newOutcome, setNewOutcome] = useState('');
  const [newDeboardReason, setNewDeboardReason] = useState('');
  const [newTrainingStatus, setNewTrainingStatus] = useState('');
  const [newCaller, setNewCaller] = useState('');
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleAddItem = useCallback((category: string, value: string, setter: (v: string) => void) => {
    const trimmedValue = value.trim();
    if (!trimmedValue) return;
    const cat = category as keyof typeof settings;
    const currentList = settings[cat] as string[];
    if (currentList.includes(trimmedValue)) return;
    updateSettings({ [cat]: [...currentList, trimmedValue] });
    setter('');
  }, [settings, updateSettings]);

  const handleRemoveItem = useCallback((category: string, index: number) => {
    const cat = category as keyof typeof settings;
    const currentList = [...(settings[cat] as string[])];
    currentList.splice(index, 1);
    updateSettings({ [cat]: currentList });
  }, [settings, updateSettings]);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const success = await importLeads(file);
    setImportStatus(success ? 'success' : 'error');
    setTimeout(() => setImportStatus('idle'), 3000);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-32 md:pb-20 page-enter">
      <div className="flex justify-between items-end px-1">
         <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">System Configuration</h2>
            <p className="text-slate-500 mt-1 text-lg font-medium">Toggle visibility or remove parameters.</p>
         </div>
         <div className="hidden md:flex bg-emerald-50 text-emerald-600 px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-emerald-100">
            Auto-Saving Changes
         </div>
      </div>

      {/* Data Portability Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-1">
         <div className="inflated-element bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center space-x-5">
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-indigo-400">
                <Database size={28} />
              </div>
              <div>
                <h3 className="text-xl font-black tracking-tight">Data Portability</h3>
                <p className="text-slate-400 text-xs font-bold mt-1">Export backups or import previous rosters.</p>
              </div>
            </div>
            <div className="flex gap-3 w-full md:w-auto">
              <button 
                onClick={exportLeads}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all"
              >
                <Download size={16} /> Export
              </button>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all"
              >
                <Upload size={16} /> Import
              </button>
              <input 
                ref={fileInputRef}
                type="file" 
                accept=".json" 
                className="hidden" 
                onChange={handleImport} 
              />
            </div>
         </div>
         {importStatus !== 'idle' && (
           <div className={`rounded-[2.5rem] p-8 flex items-center justify-center font-black uppercase tracking-widest text-xs border-2 border-dashed animate-in fade-in slide-in-from-right-4 ${importStatus === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-rose-50 border-rose-200 text-rose-600'}`}>
              {importStatus === 'success' ? 'Roster Imported Successfully' : 'Invalid Backup File'}
           </div>
         )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <ConfigSection title="Team Members" items={settings.callers} disabledItems={settings.disabledItems['callers']} newItem={newCaller} setNewItem={setNewCaller} category="callers" icon={Users} onAdd={handleAddItem} onRemove={handleRemoveItem} onToggle={toggleSettingItemStatus} />
        <ConfigSection title="Call Outcomes" items={settings.callOutcomes} disabledItems={settings.disabledItems['callOutcomes']} newItem={newOutcome} setNewItem={setNewOutcome} category="callOutcomes" icon={PhoneCall} onAdd={handleAddItem} onRemove={handleRemoveItem} onToggle={toggleSettingItemStatus} />
        <ConfigSection title="Onboarding Steps" items={settings.onboardingChecklist} disabledItems={settings.disabledItems['onboardingChecklist']} newItem={newChecklistItem} setNewItem={setNewChecklistItem} category="onboardingChecklist" icon={ClipboardList} onAdd={handleAddItem} onRemove={handleRemoveItem} onToggle={toggleSettingItemStatus} />
        
        <ConfigSection title="Working Modes" items={settings.workingModes} disabledItems={settings.disabledItems['workingModes']} newItem={newWorkingMode} setNewItem={setNewWorkingMode} category="workingModes" icon={Zap} onAdd={handleAddItem} onRemove={handleRemoveItem} onToggle={toggleSettingItemStatus} />
        <ConfigSection title="Branches" items={settings.branches} disabledItems={settings.disabledItems['branches']} newItem={newBranch} setNewItem={setNewBranch} category="branches" icon={MapPin} onAdd={handleAddItem} onRemove={handleRemoveItem} onToggle={toggleSettingItemStatus} />
        <ConfigSection title="Asset Classes" items={settings.vehicleTypes} disabledItems={settings.disabledItems['vehicleTypes']} newItem={newVehicle} setNewItem={setNewVehicle} category="vehicleTypes" icon={Truck} onAdd={handleAddItem} onRemove={handleRemoveItem} onToggle={toggleSettingItemStatus} />
        
        <ConfigSection title="Deboard Reasons" items={settings.deboardReasons} disabledItems={settings.disabledItems['deboardReasons']} newItem={newDeboardReason} setNewItem={setNewDeboardReason} category="deboardReasons" icon={UserMinus} onAdd={handleAddItem} onRemove={handleRemoveItem} onToggle={toggleSettingItemStatus} />
        <ConfigSection title="Training Milestones" items={settings.trainingStatuses} disabledItems={settings.disabledItems['trainingStatuses']} newItem={newTrainingStatus} setNewItem={setNewTrainingStatus} category="trainingStatuses" icon={GraduationCap} onAdd={handleAddItem} onRemove={handleRemoveItem} onToggle={toggleSettingItemStatus} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
              <div className="flex items-center space-x-3 mb-10 relative z-10">
                 <div className="p-3 bg-white/10 rounded-2xl"><Save size={24} className="text-indigo-400" /></div>
                 <div><h3 className="text-xl font-black tracking-tight">Recruitment Automation</h3></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                <div className="space-y-4">
                  <label className="block text-indigo-300 text-[10px] font-black uppercase tracking-[0.2em]">Call Attempt Limit</label>
                  <div className="flex items-center space-x-5 bg-white/5 p-4 rounded-3xl border border-white/5 focus-within:border-indigo-500 transition-all">
                    <input type="number" min="1" max="10" className="bg-transparent text-center text-white text-4xl font-black w-20 outline-none" value={settings.maxCallAttempts} onChange={(e) => updateSettings({ maxCallAttempts: Math.max(1, parseInt(e.target.value) || 1) })} />
                    <div className="flex-1 border-l border-white/10 pl-5"><span className="block text-sm font-black text-white leading-tight">Max pushes before lead is expired</span></div>
                  </div>
                </div>
                <div className="space-y-4">
                  <label className="block text-indigo-300 text-[10px] font-black uppercase tracking-[0.2em]">Follow-up Cycle (Days)</label>
                   <div className="flex items-center space-x-5 bg-white/5 p-4 rounded-3xl border border-white/5 focus-within:border-indigo-500 transition-all">
                    <input type="number" min="1" max="30" className="bg-transparent text-center text-white text-4xl font-black w-20 outline-none" value={settings.followUpDelayDays} onChange={(e) => updateSettings({ followUpDelayDays: Math.max(1, parseInt(e.target.value) || 1) })} />
                     <div className="flex-1 border-l border-white/10 pl-5"><span className="block text-sm font-black text-white leading-tight">Cooldown period between interactions</span></div>
                  </div>
                </div>
              </div>
          </div>

          <div className="bg-rose-50 border border-rose-100 p-8 rounded-[2.5rem] flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-3xl flex items-center justify-center mb-4">
                  <AlertOctagon size={32} />
              </div>
              <h4 className="text-rose-900 font-black text-lg">Danger Zone</h4>
              <p className="text-rose-600/70 text-xs font-bold mt-2 mb-8 px-4">This will clear all leads and revert settings to factory defaults.</p>
              <button 
                onClick={() => {
                   if(confirm("Are you absolutely sure you want to reset all data?")) resetAllData();
                }}
                className="w-full bg-rose-600 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-rose-200 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <RefreshCcw size={18} /> Reset All Data
              </button>
          </div>
      </div>
    </div>
  );
};
