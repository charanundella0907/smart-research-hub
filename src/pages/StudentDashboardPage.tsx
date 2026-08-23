import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import { Badge } from '../components/Badge.tsx';
import { CountdownTimer } from '../components/CountdownTimer.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import {
  GraduationCap,
  FileCheck2,
  CalendarCheck2,
  ArrowRight,
  Bell,
  Sparkles,
  Lock,
  Layers,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';

export const StudentDashboardPage: React.FC = () => {
  const { user, profile, projectTitle, submissions } = useAuth();

  const isApproved = projectTitle?.status === 'APPROVED';
  const completedWeeksCount = submissions
    ? (submissions.week1Completed ? 1 : 0) +
      (submissions.week2Completed ? 1 : 0) +
      (submissions.week3Completed ? 1 : 0) +
      (submissions.week4Completed ? 1 : 0)
    : 0;

  return (
    <div className="space-y-8 py-4 text-slate-800 dark:text-slate-100">
      {/* Student Welcome Header */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src={profile?.photoUrl || user?.avatarUrl || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'}
            alt={user?.name}
            className="w-16 h-16 rounded-2xl object-cover ring-2 ring-indigo-500/40 shrink-0"
          />
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Welcome back, {user?.name}!
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-mono">
              <span>Roll: <span className="text-indigo-600 dark:text-indigo-400 font-semibold">{profile?.rollNumber || '21AD045'}</span></span>
              <span>•</span>
              <span>Section: <span className="text-indigo-600 dark:text-indigo-400 font-semibold">{profile?.section || 'AI&DS-A'}</span></span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/student/submit-title"
            className="px-4 py-2.5 rounded-xl font-bold text-xs bg-indigo-50 hover:bg-indigo-100 dark:bg-slate-800 dark:hover:bg-slate-700/80 border border-indigo-200 dark:border-slate-700 text-indigo-700 dark:text-indigo-300 transition-all flex items-center gap-2"
          >
            <FileCheck2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            {projectTitle ? 'Edit / Resubmit Title' : 'Submit Project Title'}
          </Link>
        </div>
      </div>

      {/* Submit Overview / Title Verification Status */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-indigo-500/30 dark:border-indigo-500/20 shadow-xl shadow-indigo-500/5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider font-mono flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            Submit Overview & Verification Status
          </div>
          <Badge status={projectTitle?.status || 'NONE'} size="lg" />
        </div>

        {projectTitle ? (
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{projectTitle.title}</h3>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 font-mono font-semibold">
                {projectTitle.domain}
              </span>
              <span className="text-slate-500 dark:text-slate-400">Tech Stack: {projectTitle.techStack}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-1">{projectTitle.summary}</p>

            {projectTitle.status === 'REJECTED' && (
              <div className="mt-3 p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-700 dark:text-rose-300 text-xs">
                <span className="font-bold">Faculty Revision Note:</span> {projectTitle.rejectionReason}
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl text-center space-y-2 border border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              You have not submitted a project title yet. Title verification is required before unlocking weekly research milestones.
            </p>
            <Link
              to="/student/submit-title"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-all shadow-md shadow-indigo-600/20"
            >
              Submit Project Title Now <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>

      {/* 2-Month (6-Week) Countdown Timer (Shown when Approved) */}
      {isApproved && projectTitle?.countdownDeadline && (
        <CountdownTimer
          deadlineIso={projectTitle.countdownDeadline}
          title="2-Month (6-Week) Project Submission Deadline"
          badgeLabel="42-Day Total Timeline"
        />
      )}

      {/* Progress Bar & Weekly Navigation */}
      <div className="space-y-4">
        <ProgressBar completedWeeksCount={completedWeeksCount} currentWeek={completedWeeksCount + 1} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* RED THEME WEEKLY WORKFLOW CARD */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-red-500/30 dark:border-red-500/20 shadow-xl shadow-red-500/5 space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center border border-red-500/20">
                <CalendarCheck2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">2-Month (6-Week) Research Workflows</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Complete Week 1 Description (7d), Weeks 2&3 Literature Review (14d), Weeks 4&5 Implementation (14d), and Week 6 Final Deliverables (7d).
              </p>
            </div>

            <Link
              to="/student/weekly-submissions"
              className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                isApproved
                  ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg shadow-red-500/20 hover:from-red-500 hover:to-rose-500'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed border border-slate-200 dark:border-slate-700'
              }`}
            >
              {isApproved ? (
                <>
                  Enter Weekly Workflow Portal <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" /> Title Approval Required
                </>
              )}
            </Link>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Plagiarism Prevention Status</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Sequential validation active. Word counts, GitHub repository links, and solution approach comparisons are strictly logged.
              </p>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-emerald-700 dark:text-emerald-400 font-mono flex items-center justify-between">
              <span>Security Protocols:</span>
              <span className="font-bold">VERIFIED ACTIVE</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
