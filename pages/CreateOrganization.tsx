import React, { useState } from 'react';
import { useOrg } from '../context/OrganizationContext';
import { Building2, ArrowRight } from 'lucide-react';

export const CreateOrganization = () => {
    const { createOrganization, orgLoading } = useOrg();
    const [orgName, setOrgName] = useState('');
    const [loading, setLoading] = useState(false);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!orgName.trim()) return;
        setLoading(true);
        await createOrganization(orgName);
        setLoading(false);
    };

    if (orgLoading) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="animate-pulse font-bold text-slate-400">Loading Workspace...</div>
        </div>
    );

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#fdfdff]">
            <div className="w-full max-w-md bg-white p-8 rounded-[2.5rem] shadow-2xl border border-slate-100">
                <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-indigo-200">
                    <Building2 className="text-white" size={32} />
                </div>

                <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Create Workspace</h1>
                <p className="text-slate-500 font-medium mb-8">Set up your company's space to manage leads and agents.</p>

                <form onSubmit={handleCreate} className="space-y-6">
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Company Name</label>
                        <input
                            type="text"
                            required
                            placeholder="e.g. Acme Corp"
                            className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-900 focus:bg-white focus:border-indigo-500 transition-all outline-none"
                            value={orgName}
                            onChange={e => setOrgName(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm uppercase tracking-wider hover:bg-black active:scale-95 transition-all shadow-xl flex items-center justify-center gap-2"
                    >
                        {loading ? 'Creating...' : <>Get Started <ArrowRight size={18} /></>}
                    </button>
                </form>
            </div>
        </div>
    );
};
