
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FaceCapture } from '../components/FaceCapture';
import { Modal } from '../components/Modal';
import { 
  User, 
  Mail, 
  Shield, 
  Phone, 
  Camera, 
  Save, 
  LogOut, 
  Zap, 
  Award, 
  Clock,
  ChevronRight,
  Target
} from 'lucide-react';

export const ProfileDashboard = () => {
  const { currentUser, logout } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [profileData, setProfileData] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    username: currentUser?.username || '',
    profileImage: '' // New field for face image
  });

  const handleSave = () => {
    setIsEditing(false);
    alert("Command Profile Synchronized");
  };

  const handleFaceUpdate = (img: string) => {
    setProfileData({ ...profileData, profileImage: img });
    setIsCameraOpen(false);
    alert("Biometric Visual Updated");
  };

  return (
    <div className="space-y-8 page-enter pb-32 pt-4">
      {/* Profile Hero */}
      <div className="relative px-1">
        <div className="flex flex-col items-center text-center">
          <div className="relative group">
            <div className="w-24 h-24 bg-slate-900 rounded-[2.5rem] flex items-center justify-center text-white text-3xl font-black shadow-fab-3d animate-liquid border-4 border-white overflow-hidden">
              {profileData.profileImage ? (
                <img src={profileData.profileImage} className="w-full h-full object-cover scale-x-[-1]" />
              ) : (
                currentUser?.name.charAt(0)
              )}
            </div>
            <button 
              onClick={() => setIsCameraOpen(true)}
              className="absolute bottom-0 right-0 p-2 bg-aura-indigo text-white rounded-xl border-2 border-white shadow-sm active:scale-90 transition-all"
            >
              <Camera size={14} />
            </button>
          </div>
          
          <div className="mt-5 space-y-1">
            <h2 className="text-3xl font-black text-slate-900 tracking-tightest leading-none">
              {profileData.name}
            </h2>
            <div className="flex items-center justify-center space-x-2">
              <span className="label-text text-aura-indigo bg-indigo-50 px-3 py-1 rounded-full">{currentUser?.role || 'Elite Commander'}</span>
              <span className="w-1 h-1 bg-slate-200 rounded-full" />
              <span className="text-[11px] font-bold text-slate-400">ID: OPS-8821</span>
            </div>
          </div>
        </div>
      </div>

      {/* Identity Vault Form */}
      <div className="bg-white rounded-[2.5rem] p-8 shadow-premium border border-slate-50 space-y-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-black text-slate-900 tracking-tight">Identity Vault</h3>
          <button 
            onClick={() => isEditing ? handleSave() : setIsEditing(true)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isEditing ? 'bg-emerald-600 text-white shadow-emerald-100' : 'bg-slate-100 text-slate-600'}`}
          >
            {isEditing ? <><Save size={14}/> <span>Save Changes</span></> : <><Target size={14}/> <span>Edit Vault</span></>}
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="label-text ml-1">Full Identity</label>
            <div className={`flex items-center space-x-3 p-4 rounded-2xl border transition-all ${isEditing ? 'bg-white border-aura-indigo' : 'bg-slate-50 border-slate-50'}`}>
              <User size={18} className="text-slate-300" />
              <input 
                disabled={!isEditing}
                type="text" 
                className="bg-transparent font-bold text-sm w-full outline-none text-slate-700"
                value={profileData.name}
                onChange={(e) => setProfileData({...profileData, name: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="label-text ml-1">Command Email</label>
            <div className={`flex items-center space-x-3 p-4 rounded-2xl border transition-all ${isEditing ? 'bg-white border-aura-indigo' : 'bg-slate-50 border-slate-50'}`}>
              <Mail size={18} className="text-slate-300" />
              <input 
                disabled={!isEditing}
                type="email" 
                className="bg-transparent font-bold text-sm w-full outline-none text-slate-700"
                value={profileData.email}
                onChange={(e) => setProfileData({...profileData, email: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="label-text ml-1">Secure Username</label>
            <div className="flex items-center space-x-3 p-4 rounded-2xl border bg-slate-100 border-slate-100 opacity-70 cursor-not-allowed">
              <Shield size={18} className="text-slate-400" />
              <input 
                disabled
                type="text" 
                className="bg-transparent font-bold text-sm w-full outline-none text-slate-500"
                value={profileData.username}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tactical Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white p-6 rounded-3xl border border-slate-50 shadow-sm flex flex-col justify-between">
           <Zap size={20} className="text-amber-500 mb-4" />
           <div>
              <p className="label-text">Total Strikes</p>
              <p className="text-2xl font-black text-slate-900 leading-none">1,284</p>
           </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-50 shadow-sm flex flex-col justify-between">
           <Award size={20} className="text-emerald-500 mb-4" />
           <div>
              <p className="label-text">Yield Rate</p>
              <p className="text-2xl font-black text-slate-900 leading-none">94%</p>
           </div>
        </div>
      </div>

      {/* Operational Actions */}
      <div className="space-y-3">
        <button 
          onClick={logout}
          className="w-full flex items-center justify-between p-5 bg-rose-50 text-rose-600 rounded-[2rem] border border-rose-100 active:scale-95 transition-all shadow-sm group"
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white rounded-xl shadow-inner group-hover:bg-rose-600 group-hover:text-white transition-all">
              <LogOut size={16} />
            </div>
            <span className="font-black text-xs uppercase tracking-widest">Terminate Session</span>
          </div>
          <ChevronRight size={16} />
        </button>
      </div>

      <Modal isOpen={isCameraOpen} onClose={() => setIsCameraOpen(false)} title="Biometric Scan">
        <FaceCapture onCapture={handleFaceUpdate} onClose={() => setIsCameraOpen(false)} />
      </Modal>
    </div>
  );
};
