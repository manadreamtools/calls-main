import React, { useState } from 'react';
import { Modal } from './Modal';
import { Lead } from '../types';
import { Phone, MapPin, Briefcase, Calendar, ChevronRight, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface DrillDownModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    data: Lead[];
}

export const DrillDownModal: React.FC<DrillDownModalProps> = ({ isOpen, onClose, title, data }) => {
    const { startCall } = useApp();
    const [searchTerm, setSearchTerm] = useState('');

    const filteredData = data.filter(lead =>
        lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.mobile.includes(searchTerm) ||
        lead.branch?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title}>
            <div className="space-y-4">
                {/* Search Bar */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                        type="text"
                        placeholder="Search within this segment..."
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-medium outline-none focus:bg-white focus:border-aura-indigo/30 transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                {/* List */}
                <div className="max-h-[60vh] overflow-y-auto custom-scrollbar space-y-2.5 pb-2">
                    {filteredData.length > 0 ? (
                        filteredData.map((lead) => (
                            <div key={lead.id} className="bg-white border border-slate-100 p-4 rounded-2xl flex items-center justify-between hover:shadow-md transition-all group">
                                <div className="min-w-0 flex-1 mr-4">
                                    <div className="flex items-center space-x-2 mb-1">
                                        <h4 className="font-bold text-slate-900 text-sm truncate">{lead.name}</h4>
                                        <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wide border ${getStageColor(lead.stage)}`}>
                                            {lead.stage}
                                        </span>
                                    </div>

                                    <div className="flex items-center space-x-4 text-[10px] text-slate-500 font-medium">
                                        <div className="flex items-center space-x-1">
                                            <Briefcase size={10} />
                                            <span>{lead.workingMode}</span>
                                        </div>
                                        {lead.branch && (
                                            <div className="flex items-center space-x-1">
                                                <MapPin size={10} />
                                                <span>{lead.branch}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <button
                                    onClick={() => startCall(lead)}
                                    className="w-9 h-9 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center active:scale-90 transition-all hover:bg-emerald-100"
                                >
                                    <Phone size={16} strokeWidth={2.5} />
                                </button>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-10 text-slate-400 text-xs font-medium">
                            No results found for "{searchTerm}"
                        </div>
                    )}
                </div>

                <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <span>Total Record Count</span>
                    <span>{filteredData.length}</span>
                </div>
            </div>
        </Modal>
    );
};

// Helper for stage colors
const getStageColor = (stage: string) => {
    switch (stage) {
        case 'New': return 'bg-indigo-50 text-indigo-700 border-indigo-100';
        case 'Training': return 'bg-amber-50 text-amber-700 border-amber-100';
        case 'Complete': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
        case 'Expired': return 'bg-rose-50 text-rose-700 border-rose-100';
        default: return 'bg-slate-50 text-slate-700 border-slate-100';
    }
};
