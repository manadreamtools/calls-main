import React, { useState, useEffect } from 'react';
import { useOrg } from '../context/OrganizationContext';
import { useApp } from '../context/AppContext';
import { Users, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

export const JoinOrganization = () => {
    // Native URL Params
    const queryParams = new URLSearchParams(window.location.search);
    const code = queryParams.get('code');

    const { joinOrganizationByCode } = useOrg();
    const { currentUser, isAuthenticated } = useApp();

    const [status, setStatus] = useState<'validating' | 'success' | 'error'>('validating');
    const [errorMsg, setErrorMsg] = useState('');

    const navigate = (path: string) => {
        window.location.href = path;
    };

    useEffect(() => {
        if (!code) {
            setStatus('error');
            setErrorMsg("No invite code found.");
            return;
        }

        if (!isAuthenticated) {
            // Wait for user to login, showing instructions
            return;
        }

        const join = async () => {
            try {
                setStatus('validating');
                await joinOrganizationByCode(code);
                setStatus('success');
                setTimeout(() => navigate('/'), 2000);
            } catch (err: any) {
                console.error(err);
                setStatus('error');
                setErrorMsg(err.message || "Invalid or expired invite code.");
            }
        };

        join();
    }, [code, isAuthenticated]);

    if (!code) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#fdfdff] p-6">
                <div className="text-center">
                    <div className="w-16 h-16 bg-rose-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <AlertCircle className="text-rose-600" size={32} />
                    </div>
                    <h1 className="text-xl font-bold text-slate-900 mb-2">Invalid Invite Link</h1>
                    <p className="text-slate-500 mb-6">This link appears to be broken or missing a code.</p>
                    <button onClick={() => navigate('/')} className="text-indigo-600 font-bold hover:underline">Go Home</button>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-[#fdfdff] p-6">
                <div className="w-full max-w-md bg-white p-8 rounded-[2.5rem] shadow-2xl border border-slate-100 text-center">
                    <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-200">
                        <Users className="text-white" size={32} />
                    </div>
                    <h1 className="text-2xl font-black text-slate-900 mb-2">You've been invited!</h1>
                    <p className="text-slate-500 font-medium mb-8">Please log in to join the workspace.</p>

                    <button
                        onClick={() => navigate('/login?redirect=' + encodeURIComponent(`/join?code=${code}`))}
                        className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm uppercase tracking-wider hover:bg-black active:scale-95 transition-all shadow-xl flex items-center justify-center gap-2"
                    >
                        Log In to Accept <ArrowRight size={18} />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#fdfdff] p-6">
            <div className="w-full max-w-md bg-white p-8 rounded-[2.5rem] shadow-2xl border border-slate-100 text-center">
                {status === 'validating' && (
                    <>
                        <div className="animate-spin w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-6"></div>
                        <h2 className="text-xl font-bold text-slate-900">Validating Invite...</h2>
                    </>
                )}

                {status === 'success' && (
                    <>
                        <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <CheckCircle2 className="text-green-600" size={32} />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 mb-2">Welcome!</h2>
                        <p className="text-slate-500">You have successfully joined the workspace.</p>
                        <p className="text-xs font-bold text-slate-400 mt-4 uppercase tracking-wider">Redirecting...</p>
                    </>
                )}

                {status === 'error' && (
                    <>
                        <div className="w-16 h-16 bg-rose-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <AlertCircle className="text-rose-600" size={32} />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 mb-2">Unable to Join</h2>
                        <p className="text-slate-500 mb-6">{errorMsg}</p>
                        <button
                            onClick={() => navigate('/')}
                            className="bg-slate-100 text-slate-600 px-6 py-3 rounded-xl font-bold text-sm hover:bg-slate-200 transition-colors"
                        >
                            Return Home
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};
