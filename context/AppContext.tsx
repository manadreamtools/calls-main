import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useOrg } from './OrganizationContext';
import { Lead, LeadStage, HistoryRecord, AppSettings, User } from '../types';
import { BRANCHES, VEHICLE_TYPES } from '../constants';
import { auth, db } from '../firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  updateProfile,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  limit,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  where
} from 'firebase/firestore';
import { MOCK_LEADS } from '../mockData';

// --- CONFIGURATION ---
const DEMO_MODE = false;

// Interface User imported from types

interface AppContextType {
  leads: Lead[];
  settings: AppSettings;
  addLead: (lead: Omit<Lead, 'id' | 'callAttempts' | 'history' | 'lastCallDate' | 'nextFollowUp' | 'stage'>) => Promise<void>;
  updateLead: (id: string, updates: Partial<Lead>) => Promise<void>;
  recordCall: (id: string, outcome: string, note?: string, duration?: number, customFollowUp?: string) => Promise<void>;
  moveStage: (id: string, stage: LeadStage, reason?: string) => Promise<void>;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  toggleSettingItemStatus: (category: string, item: string) => void;
  resetAllData: () => void;
  deleteUser: (userId: string) => Promise<void>;
  markAttendance: (id: string, status: 'present' | 'absent') => Promise<void>;

  exportLeads: (format: 'json' | 'csv' | 'vcf', filter?: 'all' | 'new') => void;
  importLeads: (file: File) => Promise<boolean>;

  activeCallLead: Lead | null;
  startCall: (lead: Lead) => void;
  endCall: () => void;
  clearActiveCall: () => void;
  isCallOutcomeModalOpen: boolean;
  setCallOutcomeModalOpen: (open: boolean) => void;

  editingLead: Lead | null;
  setEditingLead: (lead: Lead | null) => void;

  autoDialMode: boolean;
  setAutoDialMode: (mode: boolean) => void;
  dialQueue: Lead[];
  setDialQueue: (queue: Lead[]) => void;

  isAuthenticated: boolean;
  authLoading: boolean;
  currentUser: User | null;
  login: (email: string, password: string) => Promise<string | null>;
  signUp: (userData: { name: string, email: string, password: string }) => Promise<string | null>;
  googleLogin: () => Promise<void>;
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const DEFAULT_SETTINGS: AppSettings = {
  branches: BRANCHES,
  vehicleTypes: VEHICLE_TYPES,
  workingModes: ['Bike', 'Van', 'Auto', 'Store', 'IHS'],
  onboardingChecklist: ['KYC Documents', 'Vehicle Inspection', 'Background Check'],
  maxCallAttempts: 3,
  followUpDelayDays: 3,
  callOutcomes: [
    'Connected - Interested',
    'Connected - Not Interested',
    'Not Answering',
    'Busy',
    'Switched Off',
    'Invalid Number'
  ],
  deboardReasons: ['Not Interested', 'Fake Lead', 'Competitor Joined', 'Documents Missing', 'Bad Behavior'],
  trainingStatuses: ['Scheduled', 'In Progress', 'Completed', 'Dropped'],
  callers: ['System'],
  disabledItems: {}
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [activeCallLead, setActiveCallLead] = useState<Lead | null>(null);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [isCallOutcomeModalOpen, setCallOutcomeModalOpen] = useState(false);

  // Auto-Dialer State
  const [autoDialMode, setAutoDialMode] = useState(false);
  const [dialQueue, setDialQueue] = useState<Lead[]>([]);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('manadream_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  const saveLeadsToLocal = (newLeads: Lead[]) => {
    localStorage.setItem('manadream_leads', JSON.stringify(newLeads));
    setLeads(newLeads);
  };

  const getLeadsFromLocal = (): Lead[] => {
    const saved = localStorage.getItem('manadream_leads');
    if (saved) return JSON.parse(saved);
    localStorage.setItem('manadream_leads', JSON.stringify(MOCK_LEADS));
    return MOCK_LEADS;
  };

  // --- AUTHENTICATION ---
  useEffect(() => {
    let unsubscribe: () => void;

    const initAuth = async () => {
      if (DEMO_MODE) {
        const demoUser: User = { uid: 'demo', username: 'demo', email: 'demo@mana.com', name: 'Demo User', role: 'Admin' };
        setCurrentUser(demoUser);
        setIsAuthenticated(true);
        setAuthLoading(false);
        return;
      }

      try {
        // Ensure redirect is processed BEFORE we listen to auth state
        // This prevents a "flash" of null state if onAuthStateChanged fires before redirect resolves
        await getRedirectResult(auth);
      } catch (error) {
        console.error("Google Redirect Error:", error);
      }

      unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          let userRole: 'Admin' | 'Agent' = 'Agent';

          if (!DEMO_MODE) {
            const userRef = doc(db, "users", firebaseUser.uid);
            const userSnap = await getDoc(userRef);

            // HARDCODED ADMIN FOR BOOTSTRAPPING
            const IS_SUPER_ADMIN = firebaseUser.email === 'admin@manadream.com' || firebaseUser.email === 'manadreamcalls@gmail.com';

            if (IS_SUPER_ADMIN) {
              userRole = 'Admin';
              // Ensure DB is in sync
              if (!userSnap.exists() || userSnap.data().role !== 'Admin') {
                await setDoc(userRef, {
                  uid: firebaseUser.uid,
                  email: firebaseUser.email,
                  name: firebaseUser.displayName || 'Super Admin',
                  role: 'Admin',
                  createdAt: new Date().toISOString()
                }, { merge: true });
              }
            } else if (userSnap.exists()) {
              userRole = userSnap.data().role as 'Admin' | 'Agent';
            } else {
              // Create new user profile
              await setDoc(userRef, {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                name: firebaseUser.displayName || 'User',
                role: 'Agent', // Default role
                createdAt: new Date().toISOString()
              });
            }
          } else {
            userRole = 'Admin'; // Demo mode is Admin
          }

          setCurrentUser({
            uid: firebaseUser.uid,
            username: firebaseUser.email?.split('@')[0] || 'user',
            email: firebaseUser.email,
            name: firebaseUser.displayName || 'Officer',
            role: userRole
          });
          setIsAuthenticated(true);
        } else {
          setCurrentUser(null);
          setIsAuthenticated(false);
        }
        setAuthLoading(false);
      });
    };

    initAuth();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // --- DATA LOADING ---
  useEffect(() => {
    if (!isAuthenticated || !currentUser) return;

    if (DEMO_MODE) {
      setLeads(getLeadsFromLocal());
      return;
    }

    // SAAS: Multi-Tenant Query
    // Admin: See all leads in THEIR Organization
    // Agent: See assigned leads in THEIR Organization
    // For now, if no OrganizationId is set (legacy users), fall back to old behavior? 
    // Or strictly enforce? STRICT ENFORCE is better for SaaS.
    // If no orgId, show nothing (or force onboarding).

    let q;
    if (currentUser.organizationId) {
      if (currentUser.role === 'Admin') {
        // Admin sees all in Org
        q = query(collection(db, "leads"), where("organizationId", "==", currentUser.organizationId), orderBy("lastCallDate", "desc"), limit(100));
      } else {
        // Agent sees assigned in Org
        q = query(collection(db, "leads"),
          where("organizationId", "==", currentUser.organizationId),
          where("userId", "==", currentUser.uid),
          orderBy("lastCallDate", "desc"),
          limit(100)
        );
      }
    } else {
      // Fallback for legacy / pre-saas users (like the current hardcoded admin)
      // If they have no org, maybe they see 'global' leads? 
      // Or we auto-assign them to a 'default' org?
      // For now, let's keep the old behavior for users WITHOUT orgId to prevent breaking the immediate demo.
      if (currentUser.role === 'Admin') {
        q = query(collection(db, "leads"), orderBy("lastCallDate", "desc"), limit(100));
      } else {
        q = query(collection(db, "leads"), where("userId", "==", currentUser.uid), orderBy("lastCallDate", "desc"), limit(100));
      }
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const leadsData: Lead[] = [];
      snapshot.forEach((doc) => {
        leadsData.push({ id: doc.id, ...doc.data() } as Lead);
      });
      setLeads(leadsData);
    }, (error) => {
      console.error("Error fetching leads:", error);
      // Fallback for missing index or permission issues
      if (error.code === 'failed-precondition') {
        console.log("Likely missing index for userId + lastCallDate");
      }
    });

    return () => unsubscribe();
  }, [isAuthenticated, currentUser]);

  useEffect(() => {
    localStorage.setItem('manadream_settings', JSON.stringify(settings));
  }, [settings]);

  // --- AUTH ACTIONS ---
  const login = async (email: string, password: string): Promise<string | null> => {
    if (DEMO_MODE) return null;
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return null;
    } catch (e: any) {
      console.error(e);
      return e.message || "Authentication failed";
    }
  };

  const signUp = async (userData: { name: string, email: string, password: string }): Promise<string | null> => {
    if (DEMO_MODE) return null;
    try {
      const res = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
      await updateProfile(res.user, { displayName: userData.name });
      return null;
    } catch (e: any) {
      console.error(e);
      return e.message || "Registration failed";
    }
  };

  const googleLogin = async (): Promise<void> => {
    if (DEMO_MODE) return;
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (e: any) {
      console.error("Google Login Error:", e);

      // Provide user-friendly error messages
      if (e.code === 'auth/popup-closed-by-user') {
        throw new Error("Sign-in cancelled");
      } else if (e.code === 'auth/unauthorized-domain') {
        throw new Error("This domain is not authorized. Please contact admin.");
      } else if (e.code === 'auth/popup-blocked') {
        throw new Error("Popup was blocked. Please allow popups for this site.");
      } else {
        throw new Error(e.message || "Google sign-in failed");
      }
    }
  };

  const logout = () => {
    if (DEMO_MODE) {
      setIsAuthenticated(false);
      setCurrentUser(null);
    } else {
      signOut(auth);
    }
  };

  // --- DATA OPERATIONS (UNCHANGED LOGIC, JUST CLEANED) ---
  const addLead = async (newLeadData: Omit<Lead, 'id' | 'callAttempts' | 'history' | 'lastCallDate' | 'nextFollowUp' | 'stage'>) => {
    if (!currentUser) return;

    // Check plan limits (will throw if OrganizationProvider not available, acceptable for legacy users)
    try {
      const orgContext = useOrg();
      const check = await orgContext.checkCanAddLead();
      if (!check.allowed) {
        alert(check.reason || "Cannot add more leads");
        return;
      }
    } catch (e) {
      // If OrganizationContext not available (legacy users), allow creation
      console.warn("Organization context not available, skipping limit check", e);
    }

    const leadBase = {
      ...newLeadData,
      stage: LeadStage.NEW,
      callAttempts: 0,
      lastCallDate: null,
      nextFollowUp: null,
      history: [{
        id: Date.now().toString(),
        date: new Date().toISOString(),
        type: 'creation',
        outcome: 'Lead Created'
      }],
      userId: currentUser.uid, // Creator is owner by default
      userName: currentUser.name, // Store for easy display
      organizationId: currentUser.organizationId || 'legacy' // SaaS: Tag with Org ID
    };

    // Round Robin Assignment: Auto-assign to agent with fewest leads
    let assignedAgentId: string | undefined;
    try {
      const orgContext = useOrg();
      if (orgContext.currentOrg && currentUser.organizationId) {
        // Fetch all agents in organization
        const agentsQuery = query(
          collection(db, "users"),
          where("organizationId", "==", currentUser.organizationId),
          where("role", "==", "Agent")
        );
        const agentsSnap = await getDocs(agentsQuery);

        if (!agentsSnap.empty) {
          // Count active leads per agent
          const leadsQuery = query(
            collection(db, "leads"),
            where("organizationId", "==", currentUser.organizationId)
          );
          const leadsSnap = await getDocs(leadsQuery);
          const leadCounts: Record<string, number> = {};

          leadsSnap.forEach(doc => {
            const lead = doc.data();
            const agentId = lead.assignedTo || lead.userId;
            leadCounts[agentId] = (leadCounts[agentId] || 0) + 1;
          });

          // Find agent with fewest leads
          let minCount = Infinity;
          agentsSnap.forEach(doc => {
            const count = leadCounts[doc.id] || 0;
            if (count < minCount) {
              minCount = count;
              assignedAgentId = doc.id;
            }
          });
        }
      }
    } catch (e) {
      console.warn("Round Robin assignment failed, lead will be unassigned", e);
    }

    const finalLeadData = {
      ...leadBase,
      assignedTo: assignedAgentId,
      assignedAt: assignedAgentId ? new Date().toISOString() : undefined
    };

    if (DEMO_MODE) {
      const newLead = { id: Date.now().toString(), ...finalLeadData } as Lead;
      setLeads((prev) => [newLead, ...prev]);
    } else {
      await addDoc(collection(db, "leads"), finalLeadData);
    }
  };

  const updateLead = async (id: string, updates: Partial<Lead>) => {
    if (DEMO_MODE) {
      const updatedLeads = leads.map(l => l.id === id ? { ...l, ...updates } : l);
      saveLeadsToLocal(updatedLeads);
    } else {
      const leadRef = doc(db, "leads", id);
      await updateDoc(leadRef, updates);
    }
  };

  const recordCall = async (id: string, outcome: string, note?: string, duration?: number, customFollowUp?: string) => {
    const lead = leads.find(l => l.id === id);
    if (!lead) return;

    const now = new Date();
    const newHistory: HistoryRecord = {
      id: Date.now().toString(),
      date: now.toISOString(),
      type: 'call',
      outcome,
      note,
      duration
    };

    let nextFollowUpDate = new Date();
    if (customFollowUp) {
      nextFollowUpDate = new Date(customFollowUp);
    } else {
      nextFollowUpDate.setDate(nextFollowUpDate.getDate() + settings.followUpDelayDays);
    }

    const isoFollowUp = nextFollowUpDate.toISOString();
    const updates = {
      callAttempts: (lead.callAttempts || 0) + 1,
      lastCallDate: now.toISOString(),
      nextFollowUp: isoFollowUp,
      reminderTime: isoFollowUp,
      history: [newHistory, ...(lead.history || [])]
    };

    if (DEMO_MODE) updateLead(id, updates);
    else await updateLead(id, updates);
  };

  const moveStage = async (id: string, stage: LeadStage, reason?: string) => {
    try {
      const lead = leads.find(l => l.id === id);
      if (!lead || lead.stage === stage) return;

      const stageHistory: HistoryRecord = {
        id: Math.random().toString(36).substr(2, 9),
        date: new Date().toISOString(),
        type: 'stage',
        outcome: `Stage Change: ${lead.stage} → ${stage}`,
        stageFrom: lead.stage,
        stageTo: stage,
        note: reason
      };

      const updates: Partial<Lead> = {
        stage,
        history: [stageHistory, ...(lead.history || [])]
      };

      if (reason || lead.exitReason) {
        updates.exitReason = reason || lead.exitReason;
      }

      if (stage === LeadStage.TRAINING && !lead.trainingStartDate) updates.trainingStartDate = new Date().toISOString();

      // Auto-complete training status if moving to Onboarding
      if (stage === LeadStage.ONBOARDING && lead.stage === LeadStage.TRAINING) {
        updates.trainingStatus = 'Completed';
      }

      if (stage === LeadStage.COMPLETE) {
        updates.joiningDate = new Date().toISOString();
        updates.totalAttendanceDays = 0;
        updates.attendanceLog = {};
      }

      console.log(`Moving lead ${id} to ${stage}`, updates);

      if (DEMO_MODE) updateLead(id, updates);
      else await updateLead(id, updates);
    } catch (error) {
      console.error("Error moving stage:", error);
      alert("Failed to update status. Please check your connection or permissions.");
    }
  };

  const markAttendance = async (id: string, status: 'present' | 'absent') => {
    const lead = leads.find(l => l.id === id);
    if (!lead) return;

    const now = new Date();
    const dateKey = now.toISOString().split('T')[0];
    const newLog = { ...(lead.attendanceLog || {}), [dateKey]: status };
    let newTotal = lead.totalAttendanceDays || 0;
    if (status === 'present') newTotal++;

    const attendanceHistory: HistoryRecord = {
      id: Date.now().toString(),
      date: now.toISOString(),
      type: 'attendance',
      outcome: `Attendance: ${status.toUpperCase()}`,
      note: status === 'present' ? `Day ${newTotal} present` : 'Candidate marked absent'
    };

    const updates = {
      lastAttendanceDate: now.toISOString(),
      totalAttendanceDays: newTotal,
      attendanceLog: newLog,
      history: [attendanceHistory, ...(lead.history || [])]
    };

    if (DEMO_MODE) updateLead(id, updates);
    else await updateLead(id, updates);
  };

  const exportLeads = (format: 'json' | 'csv' | 'vcf', filter: 'all' | 'new' = 'all') => {
    const leadsToExport = filter === 'new' ? leads.filter(l => !l.isExported) : leads;
    if (leadsToExport.length === 0) return;

    let dataStr = '';
    let fileName = `manadream_${filter}_${new Date().toISOString().split('T')[0]}`;
    let mimeType = 'text/plain';

    if (format === 'json') {
      dataStr = JSON.stringify({ leads: leadsToExport, settings, version: '2.0' }, null, 2);
      fileName += '.json';
      mimeType = 'application/json';
    } else if (format === 'csv') {
      const headers = ['Name', 'Mobile', 'Mode', 'Area', 'Branch', 'Stage'];
      const rows = leadsToExport.map(l => [l.name, l.mobile, l.workingMode, l.area, l.branch, l.stage]);
      dataStr = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      fileName += '.csv';
      mimeType = 'text/csv';
    }

    const blob = new Blob([dataStr], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importLeads = async (file: File): Promise<boolean> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          if (data.leads && Array.isArray(data.leads)) {
            if (DEMO_MODE) {
              const newLeads = data.leads.map((l: any) => ({ ...l, id: 'imported-' + Date.now() + Math.random() }));
              saveLeadsToLocal([...newLeads, ...leads]);
            } else {
              for (const l of data.leads) await addDoc(collection(db, "leads"), { ...l, id: undefined });
            }
            resolve(true);
          } else resolve(false);
        } catch (err) { resolve(false); }
      };
      reader.readAsText(file);
    });
  };

  const updateSettings = (newSettings: Partial<AppSettings>) => setSettings(prev => ({ ...prev, ...newSettings }));
  const toggleSettingItemStatus = (category: string, item: string) => {
    setSettings(prev => {
      const currentDisabled = prev.disabledItems[category] || [];
      const newDisabledList = currentDisabled.includes(item)
        ? currentDisabled.filter(i => i !== item)
        : [...currentDisabled, item];
      return { ...prev, disabledItems: { ...prev.disabledItems, [category]: newDisabledList } };
    });
  };

  const resetAllData = () => {
    if (!confirm("This will clear your local settings. Cloud leads must be deleted in Firebase Console.")) return;
    setSettings(DEFAULT_SETTINGS);
    if (DEMO_MODE) {
      localStorage.removeItem('manadream_leads');
      setLeads([]);
    }
    localStorage.removeItem('manadream_settings');
  };

  const deleteUser = async (userId: string) => {
    if (DEMO_MODE || currentUser?.role !== 'Admin') return;
    if (confirm("Are you sure you want to remove this agent? They will lose access.")) {
      try {
        await deleteDoc(doc(db, "users", userId));
      } catch (e) {
        console.error("Error deleting user:", e);
        alert("Failed to delete user.");
      }
    }
  };

  const startCall = (lead: Lead) => {
    if (activeCallLead) return;
    setActiveCallLead(lead);
    window.location.href = `tel:${lead.mobile}`;
  };

  const endCall = () => setCallOutcomeModalOpen(true);
  const clearActiveCall = () => { setActiveCallLead(null); setCallOutcomeModalOpen(false); };

  return (
    <AppContext.Provider value={{
      leads, settings, addLead, updateLead, recordCall, moveStage, updateSettings, toggleSettingItemStatus, resetAllData, deleteUser, markAttendance,
      exportLeads, importLeads, activeCallLead, startCall, endCall, clearActiveCall, isCallOutcomeModalOpen, setCallOutcomeModalOpen,
      editingLead, setEditingLead, autoDialMode, setAutoDialMode, dialQueue, setDialQueue, isAuthenticated, authLoading, currentUser, login, signUp, googleLogin, logout
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
