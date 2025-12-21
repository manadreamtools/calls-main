import React, { useState, useEffect, useRef, Suspense } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { OrganizationProvider, useOrg } from './context/OrganizationContext';
import { CreateOrganization } from './pages/CreateOrganization';
import { JoinOrganization } from './pages/JoinOrganization';
import { FaceCapture } from './components/FaceCapture';
import { Modal } from './components/Modal';
import { LeadStage, Lead } from './types';
import { db } from './firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import {
  UserPlus,
  LayoutGrid,
  Phone,
  Users,
  UserCheck,
  Search,
  X,
  Check,
  Clock,
  User,
  MessageSquare,
  LayoutDashboard,
  Calendar,
  ChevronLeft,
  ChevronDown,
  Camera,
  Edit3
} from 'lucide-react';

// Lazy Loaded Dashboards
const LeadsDashboard = React.lazy(() => import('./pages/LeadsDashboard').then(module => ({ default: module.LeadsDashboard })));
const TrainingDashboard = React.lazy(() => import('./pages/TrainingDashboard').then(module => ({ default: module.TrainingDashboard })));
const OnboardingDashboard = React.lazy(() => import('./pages/OnboardingDashboard').then(module => ({ default: module.OnboardingDashboard })));
const CompleteDashboard = React.lazy(() => import('./pages/CompleteDashboard').then(module => ({ default: module.CompleteDashboard })));
const DeboardDashboard = React.lazy(() => import('./pages/DeboardDashboard').then(module => ({ default: module.DeboardDashboard })));
const ExpireDashboard = React.lazy(() => import('./pages/ExpireDashboard').then(module => ({ default: module.ExpireDashboard })));
const AnalyticsDashboard = React.lazy(() => import('./pages/AnalyticsDashboard').then(module => ({ default: module.AnalyticsDashboard })));
const SettingsDashboard = React.lazy(() => import('./pages/SettingsDashboard').then(module => ({ default: module.SettingsDashboard })));
const HistoryDashboard = React.lazy(() => import('./pages/HistoryDashboard').then(module => ({ default: module.HistoryDashboard })));
const MenuDashboard = React.lazy(() => import('./pages/MenuDashboard').then(module => ({ default: module.MenuDashboard })));
const AttendanceDashboard = React.lazy(() => import('./pages/AttendanceDashboard').then(module => ({ default: module.AttendanceDashboard })));
const LoginDashboard = React.lazy(() => import('./pages/LoginDashboard').then(module => ({ default: module.LoginDashboard })));
const OperationalDashboard = React.lazy(() => import('./pages/OperationalDashboard').then(module => ({ default: module.OperationalDashboard })));
const ProfileDashboard = React.lazy(() => import('./pages/ProfileDashboard').then(module => ({ default: module.ProfileDashboard })));
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard').then(module => ({ default: module.AdminDashboard })));
const BillingDashboard = React.lazy(() => import('./pages/BillingDashboard').then(module => ({ default: module.BillingDashboard })));

const LoadingSpinner = ({ label }: { label?: string }) => (
  <div className="min-h-screen flex items-center justify-center bg-[#fdfdff]">
    <div className="flex flex-col items-center space-y-4">
      <div className="w-12 h-12 border-4 border-slate-900 border-t-transparent rounded-full animate-spin" />
      {label && <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300 animate-pulse">{label}</p>}
    </div>
  </div>
);

// --- MODALS ---

const GlobalEditLeadModal = () => {
  const { editingLead, setEditingLead, updateLead, settings, currentUser } = useApp();
  const [formData, setFormData] = useState<Partial<Lead>>({});
  const [agents, setAgents] = useState<{ uid: string, name: string }[]>([]);

  useEffect(() => {
    if (editingLead) {
      setFormData({
        name: editingLead.name,
        mobile: editingLead.mobile,
        area: editingLead.area,
        branch: editingLead.branch,
        workingMode: editingLead.workingMode,
        ownerId: editingLead.ownerId,
        email: editingLead.email,
        userId: editingLead.userId // Load current assignment
      });
    }
  }, [editingLead]);

  // Fetch agents if Admin
  useEffect(() => {
    const fetchAgents = async () => {
      if (currentUser?.role === 'Admin') {
        const q = query(collection(db, "users"), where("role", "==", "Agent"));
        const snap = await getDocs(q);
        const agentList: { uid: string, name: string }[] = [];
        snap.forEach(d => agentList.push({ uid: d.data().uid, name: d.data().name }));
        setAgents(agentList);
      }
    };
    if (editingLead && currentUser?.role === 'Admin') fetchAgents();
  }, [editingLead, currentUser]);

  const activeBranches = settings.branches.filter(b => !settings.disabledItems['branches']?.includes(b));
  const activeModes = settings.workingModes.filter(m => !settings.disabledItems['workingModes']?.includes(m));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingLead && formData) {
      updateLead(editingLead.id, formData);
      setEditingLead(null);
    }
  };

  if (!editingLead) return null;

  return (
    <Modal isOpen={!!editingLead} onClose={() => setEditingLead(null)} title="Modify Profile">
      <form onSubmit={handleSave} className="space-y-5">
        <div className="space-y-3">
          <div>
            <label className="label-text mb-1.5 block ml-1">Identity Information</label>
            <input required type="text" placeholder="Full Name" className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-medium focus:bg-white focus:border-aura-indigo/30 transition-all outline-none text-[13px]" value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} />
          </div>
          <div>
            <input required type="tel" placeholder="Mobile Number" className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-medium focus:bg-white focus:border-aura-indigo/30 transition-all outline-none text-[13px]" value={formData.mobile || ''} onChange={e => setFormData({ ...formData, mobile: e.target.value.replace(/\D/g, '') })} />
          </div>
        </div>

        {currentUser?.role === 'Admin' && (
          <div>
            <label className="label-text mb-1.5 block ml-1">Assign Agent (Admin Only)</label>
            <select
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-medium focus:bg-white focus:border-aura-indigo/30 transition-all outline-none text-[13px appearance-none"
              value={formData.userId || ''}
              onChange={(e) => {
                const selectedId = e.target.value;
                const selectedAgent = agents.find(a => a.uid === selectedId);
                const assignedName = selectedId === currentUser.uid ? currentUser.name : (selectedAgent?.name || 'Admin');

                setFormData({
                  ...formData,
                  userId: selectedId,
                  assignedCaller: selectedId ? assignedName : 'Unassigned'
                });
              }}
            >
              <option value="">Unassigned (Admin Pool)</option>
              <option value={currentUser.uid}>Assign to Me (Admin)</option>
              {agents.map(a => <option key={a.uid} value={a.uid}>{a.name}</option>)}
            </select>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label-text mb-1.5 block ml-1">Unit Assignment</label>
            <select className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-semibold outline-none appearance-none text-[13px]" value={formData.branch || ''} onChange={e => setFormData({ ...formData, branch: e.target.value })}>
              {activeBranches.map(b => <option key={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label className="label-text mb-1.5 block ml-1">Operating Area</label>
            <input type="text" placeholder="Locality..." className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-semibold outline-none text-[13px]" value={formData.area || ''} onChange={e => setFormData({ ...formData, area: e.target.value })} />
          </div>
        </div>

        <div>
          <label className="label-text mb-1.5 block ml-1">Working Mode</label>
          <select className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-semibold outline-none appearance-none text-[13px]" value={formData.workingMode || ''} onChange={e => setFormData({ ...formData, workingMode: e.target.value })}>
            {activeModes.map(m => <option key={m}>{m}</option>)}
          </select>
        </div>

        <button type="submit" className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl shadow-premium active:scale-95 transition-all mt-2 flex items-center justify-center space-x-2">
          <Edit3 size={18} />
          <span className="text-[12px] uppercase tracking-widest">Update Records</span>
        </button>
      </form>
    </Modal>
  );
};

const GlobalAddLeadModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const { addLead, settings } = useApp();
  const [showCamera, setShowCamera] = useState(false);
  const [faceImage, setFaceImage] = useState<string | null>(null);
  const [newLead, setNewLead] = useState({
    name: '',
    mobile: '',
    workingMode: '',
    vehicle: '',
    area: '',
    branch: '',
    assignedCaller: ''
  });

  const activeBranches = settings.branches.filter(b => !settings.disabledItems['branches']?.includes(b));
  const activeVehicles = settings.vehicleTypes.filter(v => !settings.disabledItems['vehicleTypes']?.includes(v));
  const activeModes = settings.workingModes.filter(m => !settings.disabledItems['workingModes']?.includes(m));
  const activeCallers = settings.callers.filter(c => !settings.disabledItems['callers']?.includes(c));

  useEffect(() => {
    if (isOpen) {
      setFaceImage(null);
      setNewLead({
        name: '',
        mobile: '',
        area: '',
        workingMode: activeModes[0] || '',
        vehicle: activeVehicles[0] || '',
        branch: activeBranches[0] || '',
        assignedCaller: activeCallers[0] || 'Me'
      });
    }
  }, [settings, isOpen]);

  const handleAddLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (newLead.mobile.length < 10) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }
    addLead(newLead);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={showCamera ? "Face Verification" : "Register New Lead"}>
      {showCamera ? (
        <FaceCapture
          onCapture={(img) => { setFaceImage(img); setShowCamera(false); }}
          onClose={() => setShowCamera(false)}
        />
      ) : (
        <form onSubmit={handleAddLead} className="space-y-4">
          {/* Face Preview Area */}
          <div className="flex justify-center mb-4">
            <div
              onClick={() => setShowCamera(true)}
              className="w-24 h-24 rounded-3xl bg-slate-50 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 transition-all overflow-hidden"
            >
              {faceImage ? (
                <img src={faceImage} className="w-full h-full object-cover scale-x-[-1]" />
              ) : (
                <>
                  <Camera size={20} className="text-slate-300 mb-1" />
                  <span className="text-[8px] font-black uppercase text-slate-400">Add Face</span>
                </>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="label-text mb-1.5 block ml-1">Personal Details</label>
              <input required type="text" placeholder="Full Name" className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-medium focus:bg-white focus:border-aura-indigo/30 transition-all outline-none text-[13px]" value={newLead.name} onChange={e => setNewLead({ ...newLead, name: e.target.value })} />
            </div>
            <div>
              <input required type="tel" inputMode="numeric" placeholder="Mobile Number" className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-medium focus:bg-white focus:border-aura-indigo/30 transition-all outline-none text-[13px]" value={newLead.mobile} onChange={e => setNewLead({ ...newLead, mobile: e.target.value.replace(/\D/g, '') })} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text mb-1.5 block ml-1">Branch</label>
              <select className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-semibold outline-none appearance-none text-[13px]" value={newLead.branch} onChange={e => setNewLead({ ...newLead, branch: e.target.value })}>
                {activeBranches.map(b => <option key={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="label-text mb-1.5 block ml-1">Area</label>
              <input type="text" placeholder="Locality..." className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-semibold outline-none text-[13px]" value={newLead.area} onChange={e => setNewLead({ ...newLead, area: e.target.value })} />
            </div>
          </div>

          <button type="submit" className="w-full bg-slate-900 text-white font-bold py-3.5 rounded-2xl shadow-premium active:scale-[0.98] transition-all hover:bg-slate-950 mt-2 flex items-center justify-center space-x-2">
            <UserPlus size={18} strokeWidth={1.5} />
            <span className="text-[13px] uppercase tracking-wider">Register Lead</span>
          </button>
        </form>
      )}
    </Modal>
  );
};

const GlobalOutcomeModal = () => {
  const { activeCallLead, isCallOutcomeModalOpen, clearActiveCall, recordCall, moveStage, settings, markAttendance } = useApp();
  const [callOutcome, setCallOutcome] = useState('');
  const [note, setNote] = useState('');
  const [duration, setDuration] = useState(0);
  const [callbackDate, setCallbackDate] = useState('');
  const timerRef = useRef<number | null>(null);

  const isAttendanceLead = activeCallLead?.stage === LeadStage.COMPLETE;
  const activeOutcomes = settings.callOutcomes.filter(o => !settings.disabledItems['callOutcomes']?.includes(o));

  useEffect(() => {
    if (isCallOutcomeModalOpen && activeCallLead) {
      if (timerRef.current) clearInterval(timerRef.current);
    } else if (activeCallLead && !isCallOutcomeModalOpen) {
      setDuration(0);
      timerRef.current = window.setInterval(() => setDuration(prev => prev + 1), 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [activeCallLead, isCallOutcomeModalOpen]);

  // @ts-ignore
  const getMinutes = (totalSeconds: number) => Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  // @ts-ignore
  const getSeconds = (totalSeconds: number) => (totalSeconds % 60).toString().padStart(2, '0');

  const handleOutcomeSubmit = (customOutcome?: string) => {
    if (!activeCallLead) return;
    const finalOutcome = customOutcome || callOutcome;
    if (!finalOutcome) return;

    recordCall(activeCallLead.id, finalOutcome, note, duration, callbackDate || undefined);

    if (isAttendanceLead) {
      if (finalOutcome === 'Agent - Present') {
        markAttendance(activeCallLead.id, 'present');
      } else if (finalOutcome === 'Agent - Absent') {
        markAttendance(activeCallLead.id, 'absent');
      }
    }

    const lowerOutcome = finalOutcome.toLowerCase();
    if (lowerOutcome.includes('invalid') || lowerOutcome.includes('not interested')) {
      moveStage(activeCallLead.id, LeadStage.EXPIRED, `Outcome: ${finalOutcome}`);
    }

    setCallOutcome(''); setNote(''); setDuration(0); setCallbackDate(''); clearActiveCall();
  };

  return (
    <Modal isOpen={isCallOutcomeModalOpen} onClose={clearActiveCall} title={isAttendanceLead ? "Daily Verification" : "Call Summary"}>
      <div className="space-y-6">
        <div className="bg-[#121926] text-white rounded-[2rem] p-8 flex flex-col items-center justify-center relative overflow-hidden shadow-inner">
          <div className="flex items-center space-x-2 mb-3 relative z-10">
            <span className="flex h-2 w-2 relative">
              <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
            </span>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Duration</p>
          </div>

          <div className="flex items-baseline relative z-10 mb-6">
            <p className="text-6xl font-black tracking-tight tabular-nums leading-none">
              {getMinutes(duration)}
            </p>
            <p className="text-2xl font-bold text-slate-400 tabular-nums ml-1 leading-none opacity-80">
              :{getSeconds(duration)}
            </p>
          </div>

          <div className="flex items-center space-x-2 bg-white/5 backdrop-blur-md px-5 py-2 rounded-full border border-white/10 relative z-10 shadow-sm">
            <User size={14} className="text-indigo-400" />
            <span className="text-[12px] font-bold text-white tracking-wide">{activeCallLead?.name}</span>
          </div>
        </div>

        {isAttendanceLead ? (
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => handleOutcomeSubmit('Agent - Present')} className="bg-emerald-600 hover:bg-emerald-700 text-white p-5 rounded-2xl font-bold text-[11px] uppercase tracking-wider flex flex-col items-center space-y-2 active:scale-95 transition-all shadow-premium">
              <Check size={20} strokeWidth={3} />
              <span>Present</span>
            </button>
            <button onClick={() => handleOutcomeSubmit('Agent - Absent')} className="bg-slate-900 hover:bg-slate-950 text-white p-5 rounded-2xl font-bold text-[11px] uppercase tracking-wider flex flex-col items-center space-y-2 active:scale-95 transition-all shadow-premium">
              <X size={20} strokeWidth={3} />
              <span>Absent</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {activeOutcomes.map((outcome) => (
              <button
                key={outcome}
                type="button"
                onClick={() => setCallOutcome(outcome)}
                className={`px-4 py-4 rounded-xl text-[10px] font-bold uppercase tracking-[0.05em] border leading-tight transition-all text-center flex items-center justify-center ${callOutcome === outcome ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-[#F8FAFC] text-slate-500 border-[#E2E8F0] hover:bg-slate-50'}`}
              >
                {outcome}
              </button>
            ))}
          </div>
        )}

        <div className="space-y-3 mt-2">
          {!isAttendanceLead && (
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                <Calendar size={18} strokeWidth={1.5} />
              </div>
              <input
                type="date"
                className="w-full bg-[#F8FAFC] border border-[#E2E8F0] pl-11 pr-10 py-3.5 rounded-2xl font-bold text-[11px] uppercase outline-none focus:bg-white focus:border-indigo-200 transition-all text-slate-700"
                value={callbackDate}
                onChange={(e) => setCallbackDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <ChevronDown size={16} />
              </div>
            </div>
          )}

          <div className="relative group">
            <div className="absolute left-4 top-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors">
              <MessageSquare size={18} strokeWidth={1.5} />
            </div>
            <textarea
              className="w-full p-4 pl-11 border border-[#E2E8F0] bg-[#F8FAFC] rounded-2xl outline-none font-medium text-[13px] focus:bg-white focus:border-indigo-200 transition-all leading-relaxed min-h-[100px] resize-none"
              placeholder="Add detailed call notes..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
        </div>

        {!isAttendanceLead && (
          <button
            type="button"
            disabled={!callOutcome}
            onClick={() => handleOutcomeSubmit()}
            className={`w-full py-4.5 rounded-full font-black text-[12px] uppercase tracking-[0.15em] transition-all active:scale-[0.98] shadow-soft-depth ${!callOutcome ? 'bg-[#F1F5F9] text-slate-300' : 'bg-slate-900 text-white hover:bg-black'}`}
          >
            Save Record
          </button>
        )}
      </div>
    </Modal>
  );
};

// --- LAYOUT COMPONENTS ---

interface HeaderProps {
  onSearch: (term: string) => void;
  currentSearch: string;
  onBack?: () => void;
  onProfile?: () => void;
  showBack?: boolean;
}

const Header = ({ onSearch, currentSearch, onBack, onProfile, showBack }: HeaderProps) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { currentUser } = useApp();

  useEffect(() => {
    if (isSearchOpen && inputRef.current) inputRef.current.focus();
  }, [isSearchOpen]);

  return (
    <header className="px-5 py-3 flex items-center justify-between sticky top-0 z-50 pt-safe bg-[#fdfdff]/80 backdrop-blur-md">
      <div className={`flex items-center space-x-3 transition-all duration-300 ${isSearchOpen ? 'opacity-0 -translate-x-4 pointer-events-none' : 'opacity-100'}`}>
        {showBack ? (
          <button
            onClick={onBack}
            className="w-8 h-8 bg-slate-100 text-slate-900 rounded-lg flex items-center justify-center shadow-sm active:scale-90 transition-all"
          >
            <ChevronLeft size={18} strokeWidth={2.5} />
          </button>
        ) : (
          <div
            onClick={onProfile}
            className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white font-black text-[11px] shadow-sm animate-liquid cursor-pointer hover:bg-aura-indigo transition-all"
          >
            {currentUser?.name.charAt(0) || 'M'}
          </div>
        )}
        <div className="flex flex-col">
          <div className="font-black text-[13px] text-slate-900 tracking-tight leading-none uppercase">Manadream</div>
          <span className="label-text mt-0.5">Control Panel</span>
        </div>
      </div>

      <div className={`absolute left-5 right-14 top-1/2 -translate-y-1/2 flex items-center transition-all duration-300 ${isSearchOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
        <div className="w-full relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" strokeWidth={2} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Deep search leads..."
            className="w-full bg-white border border-slate-100 pl-10 pr-4 py-2 rounded-full font-medium text-[13px] outline-none focus:border-aura-indigo/30 transition-all shadow-premium"
            value={currentSearch}
            onChange={(e) => onSearch(e.target.value)}
          />
        </div>
      </div>

      <button
        onClick={() => setIsSearchOpen(!isSearchOpen)}
        className={`relative z-30 p-2.5 rounded-full transition-all active:scale-90 ${isSearchOpen ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}
      >
        {isSearchOpen ? <X size={18} strokeWidth={2} /> : <Search size={18} strokeWidth={2} />}
      </button>
    </header>
  );
};

const BottomNav = ({ currentView, setView }: { currentView: string, setView: (v: string) => void }) => {
  const navItems = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'leads', label: 'Leads', icon: Phone },
    { id: 'training', label: 'Training', icon: Users },
    { id: 'onboarding', label: 'Onboard', icon: UserCheck },
    { id: 'menu', label: 'Menu', icon: LayoutGrid },
  ];

  return (
    <nav className="fixed bottom-5 left-5 right-5 z-50 flex items-center justify-around px-2 py-2 glass-premium rounded-full shadow-premium">
      {navItems.map((item) => {
        const isActive = currentView === item.id;
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`flex flex-col items-center justify-center flex-1 transition-all duration-300 relative py-1 active:scale-90 ${isActive ? 'text-aura-indigo' : 'text-slate-400'}`}
          >
            <Icon size={18} strokeWidth={isActive ? 2 : 1.5} />
            <span className="text-[9px] font-bold uppercase tracking-wider mt-0.5">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

const MainDashboard = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [viewHistory, setViewHistory] = useState<string[]>([]);
  const [isAddLeadModalOpen, setIsAddLeadModalOpen] = useState(false);
  const [globalSearchTerm, setGlobalSearchTerm] = useState('');
  const [isFabVisible, setIsFabVisible] = useState(true);
  const lastScrollY = useRef(0);
  const { activeCallLead } = useApp();

  useEffect(() => {
    const scrollContainer = document.querySelector('.scroll-container');
    if (!scrollContainer) return;
    const handleScroll = () => {
      const currentScrollY = scrollContainer.scrollTop;
      setIsFabVisible(currentScrollY < lastScrollY.current || currentScrollY < 100);
      lastScrollY.current = currentScrollY;
    };
    scrollContainer.addEventListener('scroll', handleScroll, { passive: true });
    return () => scrollContainer.removeEventListener('scroll', handleScroll);
  }, []);

  const navigateTo = (view: string) => {
    if (view === currentView) return;
    setViewHistory(prev => [...prev, currentView]);
    setCurrentView(view);
  };

  const handleBack = () => {
    if (viewHistory.length > 0) {
      const lastView = viewHistory[viewHistory.length - 1];
      setViewHistory(prev => prev.slice(0, -1));
      setCurrentView(lastView);
    } else if (currentView !== 'dashboard') {
      setCurrentView('dashboard');
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <OperationalDashboard onNavigate={navigateTo} />;
      case 'menu': return <MenuDashboard onNavigate={navigateTo} />;
      case 'leads': return <LeadsDashboard externalSearchTerm={globalSearchTerm} onNavigate={navigateTo} />;
      case 'attendance': return <AttendanceDashboard onNavigate={navigateTo} />;
      case 'training': return <TrainingDashboard />;
      case 'onboarding': return <OnboardingDashboard />;
      case 'complete': return <CompleteDashboard />;
      case 'history': return <HistoryDashboard />;
      case 'deboard': return <DeboardDashboard />;
      case 'expire': return <ExpireDashboard />;
      case 'analytics': return <AnalyticsDashboard />;
      case 'settings': return <SettingsDashboard />;
      case 'profile': return <ProfileDashboard />;
      case 'admin': return <AdminDashboard onNavigate={navigateTo} />;
      case 'billing': return <BillingDashboard onNavigate={navigateTo} />;
      default: return <OperationalDashboard onNavigate={navigateTo} />;
    }
  };

  return (
    <div className="bg-[#fdfdff] min-h-screen">
      <Header
        onSearch={setGlobalSearchTerm}
        currentSearch={globalSearchTerm}
        onBack={handleBack}
        onProfile={() => navigateTo('profile')}
        showBack={currentView !== 'dashboard'}
      />

      <main className="flex-1 px-4 md:px-10 max-w-7xl mx-auto w-full min-h-screen pb-40">
        <div key={currentView} className="page-enter">
          <Suspense fallback={<LoadingSpinner />}>
            {renderView()}
          </Suspense>
        </div>
      </main>

      {!activeCallLead && !['menu', 'attendance', 'analytics', 'history', 'dashboard', 'profile'].includes(currentView) && (
        <button
          onClick={() => setIsAddLeadModalOpen(true)}
          className={`
            fixed bottom-32 right-6 z-[45] transition-all duration-300
            bg-slate-900 text-white shadow-fab-3d flex items-center justify-center 
            active:scale-95 group w-14 h-14 rounded-2xl
            ${isFabVisible ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-12 opacity-0 scale-90 pointer-events-none'}
          `}
        >
          <UserPlus size={22} strokeWidth={1.5} />
        </button>
      )}

      <GlobalOutcomeModal />
      <GlobalEditLeadModal />
      <GlobalAddLeadModal isOpen={isAddLeadModalOpen} onClose={() => setIsAddLeadModalOpen(false)} />
      <BottomNav currentView={currentView} setView={navigateTo} />
    </div>
  );
};

const AppContent = () => {
  const { currentUser } = useApp();
  const { currentOrg, orgLoading } = useOrg();

  // If loading org status (checking if they have one), show spinner
  if (currentUser && orgLoading) return <LoadingSpinner label="Checking workspace..." />;

  // If user exists but no Org, show Onboarding
  if (currentUser && !currentOrg) {
    return <CreateOrganization />;
  }

  return <MainDashboard />;
};

// Refactored to allow context usage
const AuthWrapper = () => {
  const { isAuthenticated } = useApp();
  const urlParams = new URLSearchParams(window.location.search);
  // const isJoinPage = window.location.pathname === '/join'; // This variable is no longer directly used

  // Special case: If viewing /join, we allow access to that specific page component which handles its own auth logic/display
  // However, our current router is manual.
  // Let's implement a simple router check here.

  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handlePop = () => setCurrentPath(window.location.pathname);
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  if (currentPath === '/join') {
    return (
      <OrganizationProvider>
        <JoinOrganization />
      </OrganizationProvider>
    );
  }

  if (!isAuthenticated) return <LoginDashboard />;

  return (
    <OrganizationProvider>
      <AppContent />
    </OrganizationProvider>
  );
};

import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <Suspense fallback={<div className="h-screen w-full flex items-center justify-center bg-[#fdfdff]"><div className="animate-pulse font-bold text-indigo-600">Loading Application...</div></div>}>
          <AuthWrapper />
        </Suspense>
      </AppProvider>
    </ErrorBoundary>
  );
}
