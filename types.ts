
export enum VehicleType {
  BIKE = 'Bike',
  AUTO = 'Auto',
  CAR = 'Car',
  NONE = 'None'
}

export enum CallOutcome {
  INTERESTED = 'Connected - Interested',
  NOT_INTERESTED = 'Connected - Not Interested',
  NOT_ANSWERING = 'Not Answering',
  BUSY = 'Busy',
  SWITCHED_OFF = 'Switched Off',
  INVALID = 'Invalid Number'
}

export enum LeadStage {
  NEW = 'Leads',
  TRAINING = 'Training',
  ONBOARDING = 'Onboarding',
  COMPLETE = 'Complete',
  DEBOARDED = 'Deboard',
  EXPIRED = 'Expired'
}

export type HistoryType = 'call' | 'stage' | 'attendance' | 'creation' | 'update';

export interface HistoryRecord {
  id: string;
  date: string; // ISO string
  type: HistoryType;
  outcome: string; // The primary action/result
  note?: string;
  duration?: number; // Time in seconds (for calls)
  stageFrom?: LeadStage;
  stageTo?: LeadStage;
}

export interface Lead {
  id: string;
  name: string;
  mobile: string;
  workingMode: string; // The "Mode" requested (e.g., Bike, Van, Auto, Store, IHS)
  vehicle: string;
  area: string;
  branch: string;
  assignedCaller: string;

  callAttempts: number;
  lastCallDate: string | null;
  nextFollowUp: string | null;
  reminderTime?: string; // New field for custom reminders
  history: HistoryRecord[];

  stage: LeadStage;

  trainerAssigned?: string;
  trainingStartDate?: string;
  trainingStatus?: string;

  // Attendance tracking
  lastAttendanceDate?: string; // ISO string of last interaction
  totalAttendanceDays?: number; // Count of days marked "Present"
  attendanceLog?: Record<string, 'present' | 'absent'>; // Mapping "YYYY-MM-DD" -> status

  checklistStatus?: Record<string, boolean>;
  joiningDate?: string;
  onboardingStatus?: string;
  onboardingOption?: string; // Note/Option specifically for onboarding

  email?: string;
  ownerId?: string;
  bufferId?: string;

  exitReason?: string;
  isExported?: boolean; // Track if lead has been exported/saved

  // Multi-Tenancy
  userId: string; // Creator of lead
  userName: string; // For display
  organizationId: string; // SaaS: which Org owns this lead

  // Round Robin Assignment
  assignedTo?: string; // Agent UID who is assigned this lead
  assignedAt?: string; // ISO timestamp of assignment
}

export interface AppSettings {
  branches: string[];
  vehicleTypes: string[];
  workingModes: string[]; // List of available modes (Bike, Van, Auto, Store, IHS)
  onboardingChecklist: string[];
  maxCallAttempts: number;
  followUpDelayDays: number;
  callOutcomes: string[];
  deboardReasons: string[];
  trainingStatuses: string[];
  callers: string[]; // Centralized Team Management
  disabledItems: Record<string, string[]>; // Tracks disabled items per category
}

export interface DashboardStats {
  totalLeads: number;
  callsToday: number;
  avgCallsPerLead: number;
  conversionRate: number;
  expiredRate: number;
}

export interface Organization {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
  subscriptionPlan: 'free' | 'pro';
}

export interface Invite {
  id: string;
  organizationId: string;
  organizationName: string;
  code: string;
  role: 'Agent' | 'Admin';
  createdAt: string;
  expiresAt: string;
  maxUses?: number; // Optional: limit usage
  usedCount: number;
  createdBy: string;
  status: 'active' | 'revoked' | 'expired';
}

export interface User {
  uid: string;
  username: string;
  email: string | null;
  name: string;
  role: 'Admin' | 'Agent';
  organizationId?: string; // Optional for now until migration complete
  createdAt?: string;
}
