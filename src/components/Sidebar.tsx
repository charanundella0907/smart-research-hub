import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import {
  LayoutDashboard,
  FileCheck2,
  CalendarCheck2,
  User,
  Bell,
  BarChart3,
  Home,
  ShieldCheck,
  GraduationCap,
  Layers,
  Lock,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  badgeColor?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onCloseMobile }) => {
  const { user, projectTitle, submissions } = useAuth();

  const isApproved = projectTitle?.status === 'APPROVED';
  const completedWeeks = submissions
    ? (submissions.week1Completed ? 1 : 0) +
      (submissions.week2Completed ? 1 : 0) +
      (submissions.week3Completed ? 1 : 0) +
      (submissions.week4Completed ? 1 : 0)
    : 0;

  const studentNavItems: NavItem[] = [
    { label: 'Overview', path: '/', icon: Home },
    { label: 'Student Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
    { label: 'Submit Title', path: '/student/submit-title', icon: FileCheck2 },
    {
      label: 'Weekly Workflow',
      path: '/student/weekly-submissions',
      icon: CalendarCheck2,
      badge: isApproved ? `${completedWeeks}/4 Weeks` : 'Locked',
      badgeColor: isApproved ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-800 text-slate-500',
    },
    { label: 'Profile Page', path: '/profile', icon: User },
    { label: 'Notifications', path: '/notifications', icon: Bell },
  ];

  const adminNavItems: NavItem[] = [
    { label: 'Overview', path: '/', icon: Home },
    { label: 'Admin Dashboard', path: '/admin/dashboard', icon: ShieldCheck },
    { label: 'Weekly Reviews', path: '/admin/weekly-reviews', icon: Layers },
    { label: 'R&D Analytics Reports', path: '/admin/reports', icon: BarChart3 },
    { label: 'Notifications', path: '/notifications', icon: Bell },
  ];

  const items = user?.role === 'admin' ? adminNavItems : studentNavItems;

  return (
    <>
      {/* Mobile Overlay Backdrop */}
      {isOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-30 md:hidden transition-opacity"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-16 left-0 bottom-0 z-30 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-sm transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col justify-between p-4 text-slate-700 dark:text-slate-300`}
      >
        <div className="space-y-6">
          {/* User Role Card */}
          {user && (
            <div className="p-3.5 bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 flex items-center justify-center shrink-0">
                  {user.role === 'admin' ? (
                    <ShieldCheck className="w-5 h-5" />
                  ) : (
                    <GraduationCap className="w-5 h-5" />
                  )}
                </div>
                <div className="overflow-hidden">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{user.name}</div>
                  <div className="text-[10px] text-cyan-600 dark:text-cyan-400 font-semibold tracking-wider uppercase">
                    {user.role === 'admin' ? 'R&D Faculty Admin' : 'AI&DS Scholar'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Group */}
          <nav className="space-y-1.5">
            <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-3 mb-2">
              Navigation Menu
            </div>
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all ${
                      isActive
                        ? 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${item.badgeColor}`}
                    >
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Anti-Plagiarism Footer Badge */}
        <div className="p-3.5 bg-gradient-to-br from-slate-950 to-slate-900 border border-slate-800 rounded-2xl text-[11px] text-slate-400 space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold text-cyan-400">
            <Lock className="w-3.5 h-3.5" /> Plagiarism Shield Active
          </div>
          <p className="text-[10px] text-slate-500 leading-relaxed">
            Strict sequential verification prevents assignment & research copying across batches.
          </p>
        </div>
      </aside>
    </>
  );
};
