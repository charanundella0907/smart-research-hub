import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import {
  ShieldCheck,
  ArrowRight,
  GraduationCap,
  Sparkles,
  Quote,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const handleDemoStudentLogin = async () => {
    try {
      await login({ email: 'student@aids.edu', password: 'student123', role: 'student' });
      navigate('/student/dashboard');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDemoAdminLogin = async () => {
    try {
      await login({ email: 'admin@aids.edu', password: 'admin123', role: 'admin' });
      navigate('/admin/dashboard');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-12 py-6 text-slate-800 dark:text-slate-100">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-8 sm:p-12 md:p-16 text-center shadow-md transition-colors">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto space-y-6">
          {/* Header Brand Name */}
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 text-xs sm:text-sm font-bold tracking-wide">
              <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              Academic R&D Management Portal
            </div>

            <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Smart Research Hub
            </h1>
          </div>

          {/* Quote Tagline */}
          <div className="inline-flex items-center justify-center gap-2 px-6 py-2 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-sm text-cyan-700 dark:text-cyan-300 italic font-semibold text-sm sm:text-lg">
            <Quote className="w-4 h-4 shrink-0 text-cyan-500" />
            &quot;Where Ideas Become Innovation&quot;
          </div>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            An intelligent R&D project management ecosystem designed to streamline academic research, automate title verification, track milestone progress, and foster collaborative innovation between students and faculty advisors.
          </p>

          {/* Quick Actions & Demo Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            {!user ? (
              <>
                <Link
                  to="/signup"
                  className="px-6 py-3.5 rounded-2xl font-bold text-sm bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/25 transition-all flex items-center gap-2"
                >
                  Student Signup <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  onClick={handleDemoStudentLogin}
                  className="px-5 py-3.5 rounded-2xl font-semibold text-sm bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/80 border border-slate-300 dark:border-slate-700 text-cyan-700 dark:text-cyan-300 transition-all flex items-center gap-2 shadow-sm"
                >
                  <GraduationCap className="w-4 h-4 text-cyan-600 dark:text-cyan-400" /> Test as Student
                </button>

                <button
                  onClick={handleDemoAdminLogin}
                  className="px-5 py-3.5 rounded-2xl font-semibold text-sm bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/80 border border-slate-300 dark:border-slate-700 text-indigo-700 dark:text-indigo-300 transition-all flex items-center gap-2 shadow-sm"
                >
                  <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> Test as Admin
                </button>
              </>
            ) : (
              <Link
                to={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
                className="px-6 py-3.5 rounded-2xl font-bold text-sm bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-500/25 hover:scale-105 transition-all flex items-center gap-2"
              >
                Go to {user.role === 'admin' ? 'Admin' : 'Student'} Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="pt-8 pb-4 text-center border-t border-slate-200 dark:border-slate-800">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          © 2026 Smart Research Hub. All Rights Reserved.
        </p>
      </footer>
    </div>
  );
};

