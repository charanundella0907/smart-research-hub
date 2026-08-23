import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { FileUpload } from '../components/FileUpload.tsx';
import { User, Hash, Layers, Phone, Mail, Save, CheckCircle2, Loader2, Sun, Moon, Palette } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, profile, token, refreshUserData } = useAuth();
  const { theme, setTheme } = useTheme();

  const [formData, setFormData] = useState({
    name: profile?.name || user?.name || '',
    rollNumber: profile?.rollNumber || '',
    section: profile?.section || 'AI&DS-A',
    phone: profile?.phone || '',
    photoUrl: profile?.photoUrl || user?.avatarUrl || '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/student/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        await refreshUserData();
        setSuccessMsg('Profile updated successfully!');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-6 space-y-6 text-slate-800 dark:text-slate-100">
      <div className="p-6 bg-white dark:bg-slate-900 border border-purple-500/30 dark:border-purple-500/20 rounded-3xl space-y-6 shadow-xl shadow-purple-500/5">
        <div className="flex items-center gap-4">
          <img
            src={formData.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
            alt="Profile Avatar"
            className="w-16 h-16 rounded-2xl object-cover ring-2 ring-purple-600 shrink-0"
          />
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{formData.name || 'User Profile'}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">{user?.email}</p>
          </div>
        </div>

        {successMsg && (
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-purple-600 font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Roll Number</label>
              <input
                type="text"
                required
                value={formData.rollNumber}
                onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-purple-600 font-mono font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Section</label>
              <select
                value={formData.section}
                onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-purple-600 font-medium"
              >
                <option value="AI&DS-A">AI&DS-A</option>
                <option value="AI&DS-B">AI&DS-B</option>
                <option value="AI&DS-C">AI&DS-C</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Contact Phone</label>
            <input
              type="text"
              placeholder="+91 9876543210"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-purple-600 font-mono font-medium"
            />
          </div>

          <FileUpload
            label="Upload Profile Photo"
            accept="image/*"
            currentUrl={formData.photoUrl}
            onUploadComplete={(url) => setFormData((prev) => ({ ...prev, photoUrl: url }))}
          />

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl font-extrabold text-xs bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-600/25 transition-all flex items-center justify-center gap-2"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Profile Changes
          </button>
        </form>
      </div>

      {/* Theme Settings Box */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Appearance & Theme Settings</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Choose your preferred visual theme for the Smart Research Hub</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`p-4 rounded-2xl border text-xs font-bold flex flex-col items-center gap-2 transition-all ${
              theme === 'light'
                ? 'bg-purple-50 dark:bg-purple-950/40 border-purple-600 text-purple-700 dark:text-purple-300 ring-2 ring-purple-600/30'
                : 'bg-slate-50 dark:bg-slate-850 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Sun className={`w-6 h-6 ${theme === 'light' ? 'text-amber-500' : 'text-slate-400'}`} />
            <span>Light Mode</span>
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`p-4 rounded-2xl border text-xs font-bold flex flex-col items-center gap-2 transition-all ${
              theme === 'dark'
                ? 'bg-purple-950/40 border-purple-500 text-purple-300 ring-2 ring-purple-500/30'
                : 'bg-slate-50 dark:bg-slate-850 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Moon className={`w-6 h-6 ${theme === 'dark' ? 'text-purple-400' : 'text-slate-400'}`} />
            <span>Dark Mode</span>
          </button>
        </div>
      </div>
    </div>
  );
};
