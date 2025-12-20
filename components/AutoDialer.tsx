import React, { useEffect, useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Play, Pause, Phone, FastForward, X } from 'lucide-react';
import { Lead } from '../types';

export const AutoDialer = () => {
    const {
        autoDialMode,
        setAutoDialMode,
        dialQueue,
        setDialQueue,
        startCall,
        activeCallLead,
        isCallOutcomeModalOpen
    } = useApp();

    const [counter, setCounter] = useState(3);
    const [isPaused, setIsPaused] = useState(false);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // Stop everything if mode is turned off
    if (!autoDialMode) return null;

    const currentLead = dialQueue[0];

    // Effect: Handle transitions
    useEffect(() => {
        // If we are in a call or the outcome modal is open, stop the countdown
        if (activeCallLead || isCallOutcomeModalOpen || isPaused) {
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
            setCounter(3); // Reset counter for next time
            return;
        }

        // If queue is empty, exit mode
        if (dialQueue.length === 0) {
            setAutoDialMode(false);
            return;
        }

        // Countdown logic
        timerRef.current = setInterval(() => {
            setCounter((prev) => {
                if (prev <= 1) {
                    // Trigger Call
                    clearInterval(timerRef.current!);
                    handleStartCall();
                    return 3;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [activeCallLead, isCallOutcomeModalOpen, isPaused, dialQueue]);

    const handleStartCall = () => {
        if (dialQueue.length > 0) {
            const nextLead = dialQueue[0];
            startCall(nextLead);
            // Remove from queue immediately so next time we have a new lead
            setDialQueue(dialQueue.slice(1));
        }
    };

    const skipLead = () => {
        if (dialQueue.length > 0) {
            setDialQueue(dialQueue.slice(1));
            setCounter(3); // Reset timer
        }
    };

    return (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-slate-900 text-white rounded-full shadow-2xl p-2 z-50 flex items-center space-x-3 pr-6 animate-in slide-in-from-bottom-10 fade-in duration-300">
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center relative">
                {activeCallLead ? (
                    <Phone size={18} className="animate-pulse text-emerald-400" />
                ) : (
                    <span className="font-black text-xl text-emerald-400">{counter}</span>
                )}
                {!activeCallLead && (
                    <svg className="absolute top-0 left-0 w-full h-full -rotate-90">
                        <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="2" className="text-white/10" />
                        <circle
                            cx="20"
                            cy="20"
                            r="18"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="text-emerald-500 transition-all duration-1000 ease-linear"
                            strokeDasharray="113"
                            strokeDashoffset={113 - (113 * counter) / 3}
                        />
                    </svg>
                )}
            </div>

            <div className="flex flex-col">
                <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">
                    {activeCallLead ? 'Call in Progress' : 'Next Up'}
                </span>
                <span className="text-[12px] font-bold max-w-[100px] truncate">
                    {activeCallLead ? activeCallLead.name : (currentLead?.name || 'Complete')}
                </span>
            </div>

            <div className="h-8 w-[1px] bg-white/10 mx-2" />

            {activeCallLead ? (
                <button onClick={() => setAutoDialMode(false)} className="bg-rose-500/20 text-rose-400 p-2 rounded-full hover:bg-rose-500 hover:text-white transition-all">
                    <X size={16} />
                </button>
            ) : (
                <>
                    <button
                        onClick={() => setIsPaused(!isPaused)}
                        className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all active:scale-90"
                    >
                        {isPaused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
                    </button>
                    <button
                        onClick={skipLead}
                        className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all active:scale-90"
                    >
                        <FastForward size={16} fill="currentColor" />
                    </button>
                </>
            )}
        </div>
    );
};
