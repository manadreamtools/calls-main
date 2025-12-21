```
import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Trash2, User, Search, Shield, ShieldAlert, ArrowLeft } from 'lucide-react';
import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';
import { LeadStage, Lead, User } from '../types';
import { db } from '../firebase';

export const AdminDashboard = ({ onNavigate }: { onNavigate: (view: string) => void }) => {
    const { currentUser, deleteUser } = useApp();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchUsers = async () => {
            if (currentUser?.role !== 'Admin') return;
            try {
                let q;
                if (currentUser.organizationId) {
                    q = query(collection(db, "users"), where("organizationId", "==", currentUser.organizationId));
                } else {
                    // Legacy fallback: Show all users if generic admin
                    q = query(collection(db, "users"));
                }
                
                const snapshot = await getDocs(q);
                const fetchedUsers: User[] = [];
                snapshot.forEach(doc => {
                    fetchedUsers.push(doc.data() as User);
                });
                setUsers(fetchedUsers);
            } catch (err) {
                console.error("Failed to fetch users", err);
            } finally {
                setLoading(false);
            }
        };
        fetchUsers();
    }, [currentUser]);

    const filteredUsers = users.filter(u =>
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.email && u.email.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const handleDelete = async (uid: string) => {
        await deleteUser(uid);
        setUsers(u => u.filter(user => user.uid !== uid));
    };

    const generateDemoData = async () => {
        if (!confirm("Generate Demo Data? This will add dummy users and leads.")) return;
        setLoading(true);
        try {
            const { setDoc, doc, addDoc, collection } = await import('firebase/firestore');

            // 1. Create Dummy Agents
            const agents = ['Agent Alpha', 'Agent Bravo', 'Agent Charlie', 'Agent Delta', 'Agent Echo'];
            for (const name of agents) {
                const uid = `demo - agent - ${ Math.random().toString(36).substr(2, 9) } `;
                await setDoc(doc(db, "users", uid), {
                    uid,
                    name,
                    email: `${ name.toLowerCase().replace(' ', '.') } @demo.com`,
                    role: 'Agent',
                    createdAt: new Date().toISOString()
                });
            }

            // 2. Create Dummy Leads
            const stages = [LeadStage.NEW, LeadStage.TRAINING, LeadStage.ONBOARDING, LeadStage.COMPLETE];
            const areas = ['Downtown', 'North Hills', 'Westside', 'East End', 'Harbor'];

            for (let i = 0; i < 20; i++) {
                const stage = stages[Math.floor(Math.random() * stages.length)];
                const area = areas[Math.floor(Math.random() * areas.length)];
                const dummyLead: Omit<Lead, 'id'> = {
                    name: `Candidate ${ Math.floor(Math.random() * 1000) } `,
                    mobile: `9${ Math.floor(Math.random() * 1000000000) } `,
                    area,
                    branch: 'Main Branch',
                    vehicle: 'Bike',
                    workingMode: 'Bike',
                    assignedCaller: 'System',
                    callAttempts: Math.floor(Math.random() * 5),
                    lastCallDate: new Date().toISOString(),
                    nextFollowUp: null,
                    formattedAddress: `${ area }, City`, // Optional
                    history: [{
                        id: Date.now().toString(),
                        date: new Date().toISOString(),
                        type: 'creation',
                        outcome: 'System Generated'
                    }],
                    stage,
                    userId: currentUser?.uid, // Assign to current admin so they can see them? Or random? 
                    // Admin sees all, so meaningful userId not strictly required for admin view, 
                    // but for data isolation logic, let's assign to current user so they appear in "My Leads" too if they switch roles.
                    // Actually, let's leave userId undefined for some to test "Admin sees unassigned".
                    // But wait, our query filters by userId for agents. 
                    // Let's assign them to the first demo agent created above? No, simpler to assign to current user.
                    // Or keep 'userId' undefined so they are "Team Leads".
                } as any; // Cast to any to bypass strict type checks for optional fields if any

                if (stage === LeadStage.COMPLETE) {
                    dummyLead.joiningDate = new Date().toISOString();
                    dummyLead.totalAttendanceDays = Math.floor(Math.random() * 20);
                    dummyLead.attendanceLog = { [new Date().toISOString().split('T')[0]]: 'present' };
                }

                await addDoc(collection(db, "leads"), dummyLead);
            }

            alert("Demo Data Generated! Refresh to see changes.");
            // Refresh list
            window.location.reload();
        } catch (e) {
            console.error(e);
            alert("Failed to generate data.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="pb-24">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-4">
                    <button onClick={() => onNavigate('menu')} className="p-2 bg-white rounded-xl shadow-sm border border-slate-100"><ArrowLeft size={20} /></button>
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Access Control</h1>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Manage Agents</p>
                    </div>
                </div>
                <button
                    onClick={generateDemoData}
                    className="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg active:scale-95 transition-all"
                >
                    + Generate Demo Data
                </button>
            </div>

            <div className="bg-white rounded-[2rem] shadow-xl border border-slate-100 p-6">
                <div className="flex items-center space-x-3 bg-slate-50 p-4 rounded-2xl mb-6 border border-slate-100 focus-within:bg-white focus-within:border-indigo-100 transition-all">
                    <Search size={20} className="text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search agents..."
                        className="bg-transparent w-full font-bold text-sm outline-none text-slate-700 placeholder:text-slate-400"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                {loading ? (
                    <div className="text-center py-10 text-slate-400 font-bold text-xs uppercase animate-pulse">Loading Agents...</div>
                ) : (
                    <div className="space-y-4">
                        {filteredUsers.map(user => (
                            <div key={user.uid} className="flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-all">
                                <div className="flex items-center space-x-4">
                                    <div className={`w - 10 h - 10 rounded - xl flex items - center justify - center font - black text - white ${ user.role === 'Admin' ? 'bg-gradient-to-br from-rose-500 to-orange-500' : 'bg-slate-900' } `}>
                                        {user.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900 text-sm">{user.name}</h3>
                                        <p className="text-[11px] font-semibold text-slate-400">{user.email}</p>
                                        <div className="flex items-center mt-1">
                                            {user.role === 'Admin' ?
                                                <span className="bg-rose-100 text-rose-600 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider flex items-center"><ShieldAlert size={10} className="mr-1" /> Admin</span> :
                                                <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider flex items-center"><Shield size={10} className="mr-1" /> Agent</span>
                                            }
                                        </div>
                                    </div>
                                </div>

                                {user.uid !== currentUser?.uid && (
                                    <button 
                                        onClick={() => {
                                            const confirmMessage = "Are you sure you want to delete " + user.name + "? This cannot be undone.";
                                            if(window.confirm(confirmMessage)) {
                                                handleDelete(user.uid);
                                            }
                                        }} 
                                        className="p-3 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                                        title="Delete User"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                )}
                            </div>
                        ))}

                        {filteredUsers.length === 0 && (
                            <div className="text-center py-10">
                                <p className="text-slate-400 font-bold text-xs uppercase">No agents found</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
