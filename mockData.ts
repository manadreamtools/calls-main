import { Lead, LeadStage } from './types';

export const MOCK_LEADS: Lead[] = [
    {
        id: 'demo-1',
        name: 'Rajesh Kumar',
        mobile: '9876543210',
        email: 'rajesh@example.com',
        stage: LeadStage.NEW,
        assignedCaller: 'System',
        vehicle: 'Bike',
        callAttempts: 0,
        history: [],
        lastCallDate: null,
        nextFollowUp: null,
        branch: 'Hyderabad',
        area: 'Gachibowli',
        workingMode: 'Bike',
        checklistStatus: {},
        attendanceLog: {},
        isExported: false
    },
    {
        id: 'demo-2',
        name: 'Priya Sharma',
        mobile: '9123456780',
        email: 'priya@example.com',
        stage: LeadStage.NEW, // Changed from FOLLOW_UP as it might not be in the enum, checking type... NEW is safe.
        assignedCaller: 'System',
        vehicle: 'Car',
        callAttempts: 1,
        history: [
            {
                id: 'hist-1',
                date: new Date(Date.now() - 86400000).toISOString(),
                type: 'call',
                outcome: 'Busy',
                note: 'Did not pick up'
            }
        ],
        lastCallDate: new Date(Date.now() - 86400000).toISOString(),
        nextFollowUp: new Date(Date.now() + 86400000).toISOString(),
        branch: 'Bangalore',
        area: 'Indiranagar',
        workingMode: 'Car',
        checklistStatus: {},
        attendanceLog: {},
        isExported: false
    },
    {
        id: 'demo-3',
        name: 'Amit Patel',
        mobile: '8888899999',
        email: 'amit@example.com',
        stage: LeadStage.TRAINING,
        assignedCaller: 'System',
        vehicle: 'None',
        callAttempts: 3,
        history: [],
        lastCallDate: new Date().toISOString(),
        nextFollowUp: null,
        branch: 'Mumbai',
        area: 'Andheri',
        workingMode: 'Store',
        checklistStatus: {},
        attendanceLog: {},
        isExported: false,
        trainingStartDate: new Date().toISOString()
    }
];
