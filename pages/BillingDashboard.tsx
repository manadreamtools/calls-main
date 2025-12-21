import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useOrg } from '../context/OrganizationContext';
import { ArrowLeft, Check, Crown, Users, Database } from 'lucide-react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';

export const BillingDashboard = ({ onNavigate }: { onNavigate: (view: string) => void }) => {
    const { currentUser } = useApp();
    const { currentOrg } = useOrg();
    const [stats, setStats] = useState({ agentCount: 0, leadCount: 0 });

    useEffect(() => {
        const fetchStats = async () => {
            if (!currentOrg) return;

            // Count agents
            const usersQuery = query(
                collection(db, "users"),
                where("organizationId", "==", currentOrg.id)
            );
            const usersSnap = await getDocs(usersQuery);
            const agentCount = usersSnap.size;

            // Count leads
            const leadsQuery = query(
                collection(db, "leads"),
                where("organizationId", "==", currentOrg.id)
            );
            const leadsSnap = await getDocs(leadsQuery);
            const leadCount = leadsSnap.size;

            setStats({ agentCount, leadCount });
        };

        fetchStats();
    }, [currentOrg]);

    if (!currentOrg) {
        return <div className="p-6">Loading...</div>;
    }

    const isPro = currentOrg.subscriptionPlan === 'pro';
    const isNearAgentLimit = stats.agentCount >= 4 && !isPro;
    const isNearLeadLimit = stats.leadCount >= 80 && !isPro;

    return (
        <div className="h-full flex flex-col bg-[#fdfdff]">
            <div className="flex-none p-6 border-b border-slate-100 bg-white/80 backdrop-blur-xl">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Billing & Plans</h1>
                        <p className="text-slate-500 font-medium mt-1 text-sm">Manage your subscription</p>
                    </div>
                    <button
                        onClick={() => onNavigate('menu')}
                        className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center hover:bg-slate-100 active:scale-95 transition-all"
                    >
                        <ArrowLeft size={20} className="text-slate-600" />
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Current Plan Card */}
                <div className={`p-6 rounded-3xl border-2 ${isPro ? 'bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200' : 'bg-white border-slate-200'} shadow-lg`}>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            {isPro ? (
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg">
                                    <Crown className="text-white" size={24} />
                                </div>
                            ) : (
                                <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
                                    <Users className="text-slate-600" size={24} />
                                </div>
                            )}
                            <div>
                                <h2 className="text-xl font-black text-slate-900">{isPro ? 'Pro Plan' : 'Free Plan'}</h2>
                                <p className="text-sm font-semibold text-slate-500">{isPro ? 'Unlimited everything' : 'Basic features'}</p>
                            </div>
                        </div>
                        {isPro && (
                            <div className="px-4 py-2 bg-white/50 rounded-xl">
                                <p className="text-xs font-black text-indigo-600 uppercase tracking-wider">Active</p>
                            </div>
                        )}
                    </div>

                    {/* Usage Stats */}
                    <div className="grid grid-cols-2 gap-4 mt-6">
                        <div className="bg-white/50 p-4 rounded-2xl">
                            <div className="flex items-center gap-2 mb-2">
                                <Users size={16} className="text-slate-600" />
                                <p className="text-xs font-bold text-slate-600 uppercase tracking-wide">Agents</p>
                            </div>
                            <p className="text-2xl font-black text-slate-900">
                                {stats.agentCount}
                                {!isPro && <span className="text-sm font-semibold text-slate-400"> / 5</span>}
                            </p>
                            {isNearAgentLimit && (
                                <p className="text-xs font-semibold text-orange-600 mt-1">⚠️ Near limit</p>
                            )}
                        </div>
                        <div className="bg-white/50 p-4 rounded-2xl">
                            <div className="flex items-center gap-2 mb-2">
                                <Database size={16} className="text-slate-600" />
                                <p className="text-xs font-bold text-slate-600 uppercase tracking-wide">Leads</p>
                            </div>
                            <p className="text-2xl font-black text-slate-900">
                                {stats.leadCount}
                                {!isPro && <span className="text-sm font-semibold text-slate-400"> / 100</span>}
                            </p>
                            {isNearLeadLimit && (
                                <p className="text-xs font-semibold text-orange-600 mt-1">⚠️ Near limit</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Upgrade Section (Only show if Free) */}
                {!isPro && (
                    <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-8 rounded-3xl shadow-2xl text-white">
                        <div className="flex items-center gap-3 mb-4">
                            <Crown size={32} className="text-yellow-300" />
                            <h3 className="text-2xl font-black">Upgrade to Pro</h3>
                        </div>
                        <p className="text-indigo-100 font-medium mb-6">Unlock unlimited agents, leads, and advanced features</p>

                        <div className="space-y-3 mb-8">
                            <div className="flex items-center gap-3">
                                <Check size={20} className="text-green-400" />
                                <span className="font-semibold">Unlimited Agents</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Check size={20} className="text-green-400" />
                                <span className="font-semibold">Unlimited Leads</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Check size={20} className="text-green-400" />
                                <span className="font-semibold">Priority Support</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Check size={20} className="text-green-400" />
                                <span className="font-semibold">Advanced Analytics</span>
                            </div>
                        </div>

                        <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl mb-6">
                            <div className="flex items-baseline gap-2">
                                <span className="text-5xl font-black">$49</span>
                                <span className="text-lg font-semibold text-indigo-200">/month</span>
                            </div>
                        </div>

                        <button
                            onClick={() => {
                                // Placeholder: Replace with actual Stripe Payment Link
                                alert("Contact admin@manadream.com to upgrade to Pro!\n\nOnce payment is complete, we'll activate your Pro plan.");
                            }}
                            className="w-full py-4 bg-white text-indigo-600 rounded-2xl font-black text-lg uppercase tracking-wider hover:bg-indigo-50 active:scale-95 transition-all shadow-xl"
                        >
                            Upgrade Now
                        </button>
                        <p className="text-xs text-indigo-200 text-center mt-3 font-medium">Cancel anytime • Secure payment via Stripe</p>
                    </div>
                )}

                {/* Pro Plan Active Message */}
                {isPro && (
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-2xl border-2 border-green-200">
                        <div className="flex items-center gap-3 mb-2">
                            <Check className="text-green-600" size={24} />
                            <h3 className="text-lg font-black text-slate-900">Pro Plan Active</h3>
                        </div>
                        <p className="text-sm font-medium text-slate-600">You have unlimited access to all features. Thank you for your support!</p>
                    </div>
                )}
            </div>
        </div>
    );
};
