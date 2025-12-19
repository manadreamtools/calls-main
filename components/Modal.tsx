import React, { ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center px-4 py-4 md:p-8">
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-[4px] animate-in fade-in duration-300"
        onClick={onClose}
      ></div>
      <div className="relative bg-white rounded-t-[2.5rem] md:rounded-[3rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in slide-in-from-bottom-full md:slide-in-from-bottom-8 duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] border border-white/20 mb-safe md:mb-0">
        <div className="flex items-center justify-between px-8 py-7 border-b border-slate-50">
          <h3 className="text-xl font-black text-slate-900 tracking-tight">{title}</h3>
          <button 
            onClick={onClose}
            className="p-3 rounded-2xl bg-slate-50 text-slate-400 hover:text-indigo-600 transition-all active:scale-90"
          >
            <X size={20} strokeWidth={3} />
          </button>
        </div>
        <div className="p-8 max-h-[75vh] overflow-y-auto custom-scrollbar pb-16">
          {children}
        </div>
        {/* Mobile drag handle visually */}
        <div className="md:hidden absolute top-2 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-slate-100 rounded-full" />
      </div>
    </div>
  );
};