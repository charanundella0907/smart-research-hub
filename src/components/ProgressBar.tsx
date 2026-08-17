import React from 'react';
import { CheckCircle, Lock, Circle } from 'lucide-react';

interface ProgressBarProps {
  completedWeeksCount: number; // 0, 1, 2, 3, 4
  currentWeek: number; // 1, 2, 3, 4
  submissions?: any;
  onSelectWeek?: (weekNum: number) => void;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  completedWeeksCount,
  currentWeek,
  submissions,
  onSelectWeek,
}) => {
  const weeks = [
    { num: 1, title: 'Week 1', time: '7 Days', label: 'Project Description' },
    { num: 2, title: 'Weeks 2 & 3', time: '14 Days', label: 'Literature Review' },
    { num: 3, title: 'Weeks 4 & 5', time: '14 Days', label: 'Implementation & Testing' },
    { num: 4, title: 'Week 6', time: '7 Days', label: 'Final Submission' },
  ];

  const isWeekUnlockedByAdmin = (num: number) => {
    if (!submissions) return false;
    if (num === 1 && submissions.week1UnlockedByAdmin) return true;
    if (num === 2 && submissions.week2UnlockedByAdmin) return true;
    if (num === 3 && submissions.week3UnlockedByAdmin) return true;
    if (num === 4 && submissions.week4UnlockedByAdmin) return true;
    if (submissions.unlockRequests?.some((r: any) => r.week === num && r.status === 'APPROVED')) return true;
    return false;
  };

  const percent = (completedWeeksCount / 4) * 100;

  return (
    <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm text-slate-800 dark:text-slate-100 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          2-Month (6-Week) Research Workflow Progress
        </span>
        <span className="text-sm font-bold text-red-600 dark:text-red-400 font-mono">
          {completedWeeksCount} / 4 Milestones Completed ({percent}%)
        </span>
      </div>

      {/* Progress Track Line */}
      <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-6">
        <div
          className="h-full bg-gradient-to-r from-red-600 via-rose-500 to-red-500 transition-all duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* Week Step Indicators */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {weeks.map((w) => {
          const isCompleted = completedWeeksCount >= w.num;
          const isCurrent = currentWeek === w.num;
          // Week N is locked if N > 1 and Week N-1 is not completed AND not unlocked by Admin
          const isLocked = w.num > 1 && completedWeeksCount < w.num - 1 && !isWeekUnlockedByAdmin(w.num);

          return (
            <button
              key={w.num}
              disabled={isLocked}
              onClick={() => !isLocked && onSelectWeek?.(w.num)}
              className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all duration-200 ${
                isLocked
                  ? 'bg-slate-100/60 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                  : isCurrent
                  ? 'bg-red-500/10 border-red-500 text-red-600 dark:text-red-300 ring-2 ring-red-500/20 font-semibold'
                  : isCompleted
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20'
                  : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
              }`}
            >
              <div className="shrink-0">
                {isCompleted ? (
                  <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                ) : isLocked ? (
                  <Lock className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                ) : isCurrent ? (
                  <Circle className="w-5 h-5 text-red-600 dark:text-red-400 fill-red-500/20" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-400" />
                )}
              </div>

              <div className="overflow-hidden">
                <div className="text-xs font-bold uppercase tracking-wider font-mono flex items-center gap-1">
                  <span>{w.title}</span>
                  <span className="text-[10px] text-slate-400 font-normal">({w.time})</span>
                </div>
                <div className="text-xs text-slate-400 truncate">{w.label}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
