
import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Trash2, User, Search, Shield, ShieldAlert, ArrowLeft } from 'lucide-react';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from '../firebase';

interface UserData {
    uid: string;
    name: string;
    email: string | null;
    role: 'Admin' | 'Agent';
    createdAt?: string;
}

export const AdminDashboard = ({ onNavigate }: { onNavigate: (view: string) => void }) => {
    const { currentUser, deleteUser } = useApp();
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchUsers = async () => {
            if (currentUser?.role !== 'Admin') return;
            try {
                const q = query(collection(db, "users"));
                const snapshot = await getDocs(q);
                const fetchedUsers: UserData[] = [];
                snapshot.forEach(doc => {
                    fetchedUsers.push(doc.data() as UserData);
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

    return (
        <div className="pb-24">
            <div className="flex items-center space-x-4 mb-8">
                <button onClick={() => onNavigate('menu')} className="p-2 bg-white rounded-xl shadow-sm border border-slate-100"><ArrowLeft size={20} /></button>
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Access Control</h1>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Manage Agents</p>
                </div>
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
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-white ${user.role === 'Admin' ? 'bg-gradient-to-br from-rose-500 to-orange-500' : 'bg-slate-900'}`}>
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

                                {user.role !== 'Admin' && (
                                    <button onClick={() => handleDelete(user.uid)} className="p-3 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors">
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
