import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { FileUpload } from '../components/FileUpload.tsx';
import {
  Lock,
  CheckCircle2,
  AlertTriangle,
  Send,
  Loader2,
  FileText,
  Code,
  Github,
  Plus,
  Trash2,
  Sparkles,
  Layers,
} from 'lucide-react';

export const WeeklySubmissionsPage: React.FC = () => {
  const { user, token, projectTitle, submissions, setSubmissions } = useAuth();
  const [activeTab, setActiveTab] = useState<number>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Admin Unlock Request state
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [unlockWeek, setUnlockWeek] = useState<number>(1);
  const [unlockReason, setUnlockReason] = useState('');
  const [isSubmittingUnlock, setIsSubmittingUnlock] = useState(false);

  const isApproved = projectTitle?.status === 'APPROVED';

  const [simulateExpired, setSimulateExpired] = useState(false);

  const isWeek1ExpiredReal =
    submissions?.week1Deadline &&
    new Date().getTime() > new Date(submissions.week1Deadline).getTime() &&
    !submissions?.week1UnlockedByAdmin &&
    !submissions?.week1Completed;

  const isWeek1Locked =
    (isWeek1ExpiredReal || simulateExpired) &&
    !submissions?.week1Completed &&
    !submissions?.week1UnlockedByAdmin;

  const isWeek1FormLocked =
    (Boolean(submissions?.week1Completed) && !submissions?.week1UnlockedByAdmin) || isWeek1Locked;

  const isWeek2FormLocked =
    Boolean(submissions?.week2Completed) && !submissions?.week2UnlockedByAdmin;

  const isWeek3FormLocked =
    Boolean(submissions?.week3Completed) && !submissions?.week3UnlockedByAdmin;

  const isWeek4FormLocked =
    Boolean(submissions?.week4Completed) && !submissions?.week4UnlockedByAdmin;

  // Week 1 Form State
  const [week1Form, setWeek1Form] = useState({
    projectDescription: submissions?.week1Data?.projectDescription || '',
    objectives: submissions?.week1Data?.objectives || '',
    problemStatement: submissions?.week1Data?.problemStatement || '',
  });

  // Week 2 Form State (4 Objective Solutions)
  const [week2Approaches, setWeek2Approaches] = useState(
    submissions?.week2Data?.approaches || [
      { title: '', methodology: '', pros: '', cons: '' },
      { title: '', methodology: '', pros: '', cons: '' },
      { title: '', methodology: '', pros: '', cons: '' },
      { title: '', methodology: '', pros: '', cons: '' },
    ]
  );
  const [week2Comparative, setWeek2Comparative] = useState(
    submissions?.week2Data?.comparativeAnalysis || ''
  );
  const [week2Justification, setWeek2Justification] = useState(
    submissions?.week2Data?.chosenApproachJustification || ''
  );

  // Week 3 Form State
  const [week3Form, setWeek3Form] = useState({
    implementationResults: submissions?.week3Data?.implementationResults || '',
    testingResults: submissions?.week3Data?.testingResults || '',
    testCasesPassed: submissions?.week3Data?.testCasesPassed || 0,
    testCasesTotal: submissions?.week3Data?.testCasesTotal || 0,
    pdfFileUrl: submissions?.week3Data?.pdfFileUrl || '',
    pdfFileName: submissions?.week3Data?.pdfFileName || '',
    resultImageUrls: submissions?.week3Data?.resultImageUrls || [],
  });

  // Week 4 Form State
  const [week4Form, setWeek4Form] = useState({
    githubRepoUrl: submissions?.week4Data?.githubRepoUrl || '',
    prototypeScreenshotUrl: submissions?.week4Data?.prototypeScreenshotUrl || '',
    finalResultScreenshotUrl: submissions?.week4Data?.finalResultScreenshotUrl || '',
    finalReportPdfUrl: submissions?.week4Data?.finalReportPdfUrl || '',
    finalReportFileName: submissions?.week4Data?.finalReportFileName || '',
    keyFindings: submissions?.week4Data?.keyFindings || '',
  });

  const completedWeeksCount = submissions
    ? (submissions.week1Completed ? 1 : 0) +
      (submissions.week2Completed ? 1 : 0) +
      (submissions.week3Completed ? 1 : 0) +
      (submissions.week4Completed ? 1 : 0)
    : 0;

  useEffect(() => {
    // Default active tab to current unlocked week
    if (completedWeeksCount === 0) setActiveTab(1);
    else if (completedWeeksCount < 4) setActiveTab(completedWeeksCount + 1);
    else setActiveTab(4);
  }, [completedWeeksCount]);

  // Sync state whenever submissions object updates or loads from API
  useEffect(() => {
    if (submissions) {
      if (submissions.week1Data) {
        setWeek1Form({
          projectDescription: submissions.week1Data.projectDescription || '',
          objectives: submissions.week1Data.objectives || '',
          problemStatement: submissions.week1Data.problemStatement || '',
        });
      }
      if (submissions.week2Data) {
        if (submissions.week2Data.approaches) {
          setWeek2Approaches(submissions.week2Data.approaches);
        }
        setWeek2Comparative(submissions.week2Data.comparativeAnalysis || '');
        setWeek2Justification(submissions.week2Data.chosenApproachJustification || '');
      }
      if (submissions.week3Data) {
        setWeek3Form({
          implementationResults: submissions.week3Data.implementationResults || '',
          testingResults: submissions.week3Data.testingResults || '',
          testCasesPassed: submissions.week3Data.testCasesPassed || 0,
          testCasesTotal: submissions.week3Data.testCasesTotal || 0,
          pdfFileUrl: submissions.week3Data.pdfFileUrl || '',
          pdfFileName: submissions.week3Data.pdfFileName || '',
          resultImageUrls: submissions.week3Data.resultImageUrls || [],
        });
      }
      if (submissions.week4Data) {
        setWeek4Form({
          githubRepoUrl: submissions.week4Data.githubRepoUrl || '',
          prototypeScreenshotUrl: submissions.week4Data.prototypeScreenshotUrl || '',
          finalResultScreenshotUrl: submissions.week4Data.finalResultScreenshotUrl || '',
          finalReportPdfUrl: submissions.week4Data.finalReportPdfUrl || '',
          finalReportFileName: submissions.week4Data.finalReportFileName || '',
          keyFindings: submissions.week4Data.keyFindings || '',
        });
      }
    }
  }, [submissions]);

  // Live Word Count Calculator for Week 1
  const week1WordCount = week1Form.projectDescription
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const handleRequestUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unlockReason.trim()) return;

    setIsSubmittingUnlock(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/student/request-unlock', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          week: unlockWeek,
          reason: unlockReason,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit unlock request.');

      setSubmissions(data.submissions);
      setSuccessMsg(`Unlock request for Stage ${unlockWeek} submitted to Admin successfully! Pending approval.`);
      setShowUnlockModal(false);
      setUnlockReason('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmittingUnlock(false);
    }
  };

  // Submit Handlers
  const handleWeek1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (week1WordCount < 150) {
      setError(`Project Description must be at least 150 words. Current count: ${week1WordCount} words.`);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/submissions/week1', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(week1Form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Week 1 submission failed');

      setSubmissions(data.submissions);
      setSuccessMsg('Week 1 submitted successfully! Week 2 is now UNLOCKED.');
      setActiveTab(2);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleWeek2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    setIsLoading(true);
    try {
      const res = await fetch('/api/submissions/week2', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          approaches: week2Approaches,
          comparativeAnalysis: week2Comparative,
          chosenApproachJustification: week2Justification,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Week 2 submission failed');

      setSubmissions(data.submissions);
      setSuccessMsg('Week 2 Literature Review submitted! Week 3 is now UNLOCKED.');
      setActiveTab(3);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleWeek3Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    setIsLoading(true);
    try {
      const res = await fetch('/api/submissions/week3', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(week3Form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Week 3 submission failed');

      setSubmissions(data.submissions);
      setSuccessMsg('Week 3 Implementation & Testing submitted! Week 4 is now UNLOCKED.');
      setActiveTab(4);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleWeek4Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    setIsLoading(true);
    try {
      const res = await fetch('/api/submissions/week4', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(week4Form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Week 4 submission failed');

      setSubmissions(data.submissions);
      setSuccessMsg('Week 4 Final Deliverables submitted! All 4 research milestones complete.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isApproved) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center text-slate-800 dark:text-slate-100 space-y-4">
        <div className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl space-y-4">
          <Lock className="w-12 h-12 text-amber-500 mx-auto animate-bounce" />
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Weekly Workflow Locked</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            You must have an APPROVED project title from R&D faculty before submitting weekly research progress.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-6 space-y-8 text-slate-800 dark:text-slate-100">
      {/* Title Bar */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">2-Month (6-Week) R&D Submissions</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Project Title: <span className="text-red-600 dark:text-red-400 font-semibold">{projectTitle?.title}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSimulateExpired(!simulateExpired)}
            className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1.5 ${
              simulateExpired
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
            title="Toggle to preview how Week 1 locks when the 7-day deadline expires"
          >
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            {simulateExpired ? 'Simulating 7-Day Lock (ON)' : 'Preview 7-Day Lock'}
          </button>

          <button
            onClick={() => {
              setUnlockWeek(activeTab);
              setShowUnlockModal(true);
            }}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 dark:bg-slate-800 text-slate-100 border border-slate-700 hover:bg-slate-700 flex items-center gap-2 shadow-sm"
          >
            <Lock className="w-4 h-4 text-amber-400" /> Request Admin Unlock
          </button>
        </div>
      </div>

      {/* Progress Bar Header */}
      <ProgressBar
        completedWeeksCount={completedWeeksCount}
        currentWeek={activeTab}
        submissions={submissions}
        onSelectWeek={(w) => setActiveTab(w)}
      />

      {/* Unlock Request Modal */}
      {showUnlockModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-base">
                <Lock className="w-5 h-5 text-amber-500" /> Request Past Week Admin Unlock
              </div>
              <button
                onClick={() => setShowUnlockModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRequestUnlockSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Select Target Milestone Stage *
                </label>
                <select
                  value={unlockWeek}
                  onChange={(e) => setUnlockWeek(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500 font-medium"
                >
                  <option value={1}>Week 1: Project Description (7 Days)</option>
                  <option value={2}>Weeks 2 & 3: Literature Review (14 Days)</option>
                  <option value={3}>Weeks 4 & 5: Implementation & Testing (14 Days)</option>
                  <option value={4}>Week 6: Final Deliverables (7 Days)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Reason for Unlock Request *
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Explain why you need past stage access or extended deadline permission..."
                  value={unlockReason}
                  onChange={(e) => setUnlockReason(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUnlockModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingUnlock}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white flex items-center gap-2 shadow-lg shadow-red-500/20"
                >
                  {isSubmittingUnlock ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      Submit Request <Send className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notifications / Alerts */}
      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 text-rose-500" />
          <div>{error}</div>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-800 dark:text-emerald-300 text-xs font-medium flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>{successMsg}</div>
        </div>
      )}

      {/* Existing Unlock Requests Status Banner if any */}
      {submissions?.unlockRequests && submissions.unlockRequests.length > 0 && (
        <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-2">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-400" /> Admin Unlock Requests History
          </div>
          <div className="space-y-1.5">
            {submissions.unlockRequests.map((req) => (
              <div
                key={req.id}
                className="flex items-center justify-between text-xs bg-slate-950 p-2.5 rounded-xl border border-slate-800"
              >
                <div>
                  <span className="font-semibold text-slate-200">{req.weekLabel}:</span>{' '}
                  <span className="text-slate-400">"{req.reason}"</span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                    req.status === 'APPROVED'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : req.status === 'REJECTED'
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}
                >
                  {req.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* WEEK 1 PANEL */}
      {activeTab === 1 && (
        <div className="p-6 bg-white dark:bg-slate-900 border border-red-500/30 dark:border-red-500/20 rounded-3xl space-y-6 shadow-xl shadow-red-500/5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Week 1: Project Description
                {isWeek1Locked && (
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase font-mono bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                    <Lock className="w-3 h-3" /> 7-Day Expired & Locked
                  </span>
                )}
                {submissions?.week1Completed && !submissions?.week1UnlockedByAdmin && (
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Submitted & Locked
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                7 Days deadline from Title Approval. Minimum 150 words detailed project proposal.
              </p>
            </div>
            {submissions?.week1Completed ? (
              <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-bold border border-emerald-500/20 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Completed & Saved
              </span>
            ) : isWeek1Locked ? (
              <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-bold border border-amber-500/30 flex items-center gap-1.5">
                <Lock className="w-4 h-4" /> Locked (Deadline Expired)
              </span>
            ) : null}
          </div>

          {/* COMPLETED SUBMISSION LOCKED BANNER */}
          {submissions?.week1Completed && !submissions?.week1UnlockedByAdmin && (
            <div className="p-5 bg-emerald-500/10 border-2 border-emerald-500/30 rounded-2xl flex items-center justify-between flex-wrap gap-4 shadow-lg">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-emerald-300 flex items-center gap-2">
                    Week 1 Submission Locked & Recorded
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold uppercase">
                      READ-ONLY
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Your proposal is submitted and locked. You can view your saved content below. To make changes, request an Admin Unlock.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUnlockWeek(1);
                  setShowUnlockModal(true);
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 flex items-center gap-1.5 shrink-0 shadow-sm"
              >
                <Lock className="w-3.5 h-3.5" /> Request Unlock to Edit
              </button>
            </div>
          )}

          {/* 7-DAY EXPIRATION LOCK ALERT BANNER */}
          {isWeek1Locked && (
            <div className="p-5 bg-amber-500/10 border-2 border-amber-500/40 rounded-2xl space-y-3 shadow-lg">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                  <Lock className="w-5 h-5 text-amber-400 animate-pulse" /> Week 1 Deadline (7 Days) Expired — Form Locked
                </div>
                <span className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold font-mono uppercase border border-amber-500/30">
                  ADMIN UNLOCK REQUIRED
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                The mandatory 7-day submission window following Title Approval has elapsed without a validated proposal submission.
                The submission form below is locked to enforce strict academic timeline discipline. To request an extended deadline or stage access, submit an Admin Unlock Request.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setUnlockWeek(1);
                    setShowUnlockModal(true);
                  }}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
                >
                  <Lock className="w-4 h-4" /> Request Week 1 Admin Unlock & Extension
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleWeek1Submit} className="space-y-5">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Project Description (Min 150 Words) *
                </label>
                <span
                  className={`text-xs font-mono font-bold ${
                    week1WordCount >= 150 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  Word Count: {week1WordCount} / 150
                </span>
              </div>
              <textarea
                rows={7}
                required
                disabled={isWeek1FormLocked}
                placeholder="Detail the overarching background, target domain, motivation, hardware constraints, and deep learning framework setup..."
                value={week1Form.projectDescription}
                onChange={(e) => setWeek1Form({ ...week1Form, projectDescription: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-3.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500 disabled:bg-slate-900/60 disabled:text-slate-200 disabled:cursor-not-allowed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Problem Statement *
                </label>
                <textarea
                  rows={4}
                  required
                  disabled={isWeek1FormLocked}
                  placeholder="Summarize the core technical bottleneck being solved..."
                  value={week1Form.problemStatement}
                  onChange={(e) => setWeek1Form({ ...week1Form, problemStatement: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500 disabled:bg-slate-900/60 disabled:text-slate-200 disabled:cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Core Objectives *
                </label>
                <textarea
                  rows={4}
                  required
                  disabled={isWeek1FormLocked}
                  placeholder="1. Model selection&#10;2. Edge optimization&#10;3. Interface build..."
                  value={week1Form.objectives}
                  onChange={(e) => setWeek1Form({ ...week1Form, objectives: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500 disabled:bg-slate-900/60 disabled:text-slate-200 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || isWeek1FormLocked}
              className={`w-full py-3.5 rounded-xl font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2 ${
                isWeek1FormLocked
                  ? 'bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-700 shadow-none'
                  : 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 text-white shadow-red-500/20'
              }`}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : submissions?.week1Completed && !submissions?.week1UnlockedByAdmin ? (
                <>
                  <Lock className="w-4 h-4 text-emerald-400" /> Week 1 Submitted & Locked (Read-Only)
                </>
              ) : isWeek1Locked ? (
                <>
                  <Lock className="w-4 h-4 text-amber-500" /> Week 1 Form Locked (7-Day Deadline Expired)
                </>
              ) : (
                <>
                  Validate Word Count & Submit Week 1 <Send className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* WEEK 2 PANEL */}
      {activeTab === 2 && (
        <div className="p-6 bg-white dark:bg-slate-900 border border-red-500/30 dark:border-red-500/20 rounded-3xl space-y-6 shadow-xl shadow-red-500/5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Weeks 2 & 3: Literature Review
                {submissions?.week2Completed && !submissions?.week2UnlockedByAdmin && (
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Submitted & Locked
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                14 Days deadline. Document four distinct objective solutions to evaluate design choices.
              </p>
            </div>
            {submissions?.week2Completed && (
              <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-bold border border-emerald-500/20 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Completed & Saved
              </span>
            )}
          </div>

          {/* COMPLETED SUBMISSION LOCKED BANNER */}
          {submissions?.week2Completed && !submissions?.week2UnlockedByAdmin && (
            <div className="p-5 bg-emerald-500/10 border-2 border-emerald-500/30 rounded-2xl flex items-center justify-between flex-wrap gap-4 shadow-lg">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-emerald-300 flex items-center gap-2">
                    Weeks 2 & 3 Literature Review Locked & Recorded
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold uppercase">
                      READ-ONLY
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Your 4 objective solutions and comparative analysis are submitted and locked. You can view your saved content below. To make changes, request an Admin Unlock.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUnlockWeek(2);
                  setShowUnlockModal(true);
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 flex items-center gap-1.5 shrink-0 shadow-sm"
              >
                <Lock className="w-3.5 h-3.5" /> Request Unlock to Edit
              </button>
            </div>
          )}

          <form onSubmit={handleWeek2Submit} className="space-y-6">
            <div className="space-y-4">
              {week2Approaches.map((app, idx) => (
                <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3">
                  <div className="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-wider font-mono">
                    Objective Solution {idx + 1}
                  </div>

                  <div>
                    <input
                      type="text"
                      required
                      disabled={isWeek2FormLocked}
                      placeholder="Title (e.g. YOLOv8 Object Detection Pipeline)"
                      value={app.title}
                      onChange={(e) => {
                        const updated = [...week2Approaches];
                        updated[idx].title = e.target.value;
                        setWeek2Approaches(updated);
                      }}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500 disabled:bg-slate-900/60 disabled:text-slate-200 disabled:cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <textarea
                      rows={2}
                      required
                      disabled={isWeek2FormLocked}
                      placeholder="Methodology summary..."
                      value={app.methodology}
                      onChange={(e) => {
                        const updated = [...week2Approaches];
                        updated[idx].methodology = e.target.value;
                        setWeek2Approaches(updated);
                      }}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500 disabled:bg-slate-900/60 disabled:text-slate-200 disabled:cursor-not-allowed"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      disabled={isWeek2FormLocked}
                      placeholder="Key Advantages (Pros)"
                      value={app.pros}
                      onChange={(e) => {
                        const updated = [...week2Approaches];
                        updated[idx].pros = e.target.value;
                        setWeek2Approaches(updated);
                      }}
                      className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500 disabled:bg-slate-900/60 disabled:text-slate-200 disabled:cursor-not-allowed"
                    />
                    <input
                      type="text"
                      required
                      disabled={isWeek2FormLocked}
                      placeholder="Limitations (Cons)"
                      value={app.cons}
                      onChange={(e) => {
                        const updated = [...week2Approaches];
                        updated[idx].cons = e.target.value;
                        setWeek2Approaches(updated);
                      }}
                      className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500 disabled:bg-slate-900/60 disabled:text-slate-200 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Comparative Analysis Across Objective Solutions *
                </label>
                <textarea
                  rows={3}
                  required
                  disabled={isWeek2FormLocked}
                  placeholder="Compare accuracy, latency, and memory footprint across all 4 objective solutions..."
                  value={week2Comparative}
                  onChange={(e) => setWeek2Comparative(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500 disabled:bg-slate-900/60 disabled:text-slate-200 disabled:cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Justification for Chosen Objective Solution *
                </label>
                <textarea
                  rows={3}
                  required
                  disabled={isWeek2FormLocked}
                  placeholder="Explain why your chosen objective solution outperforms others for this research project..."
                  value={week2Justification}
                  onChange={(e) => setWeek2Justification(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500 disabled:bg-slate-900/60 disabled:text-slate-200 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || isWeek2FormLocked}
              className={`w-full py-3.5 rounded-xl font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2 ${
                isWeek2FormLocked
                  ? 'bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-700 shadow-none'
                  : 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 text-white shadow-red-500/20'
              }`}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isWeek2FormLocked ? (
                <>
                  <Lock className="w-4 h-4 text-emerald-400" /> Weeks 2 & 3 Submitted & Locked (Read-Only)
                </>
              ) : (
                <>
                  Submit Weeks 2 & 3 Literature Review <Send className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* WEEK 3 PANEL */}
      {activeTab === 3 && (
        <div className="p-6 bg-white dark:bg-slate-900 border border-red-500/30 dark:border-red-500/20 rounded-3xl space-y-6 shadow-xl shadow-red-500/5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Weeks 4 & 5: Implementation & Testing Results
                {submissions?.week3Completed && !submissions?.week3UnlockedByAdmin && (
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Submitted & Locked
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                14 Days deadline. Upload test suite metrics, output graphs, and testing PDF documents.
              </p>
            </div>
            {submissions?.week3Completed && (
              <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-bold border border-emerald-500/20 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Completed & Saved
              </span>
            )}
          </div>

          {/* COMPLETED SUBMISSION LOCKED BANNER */}
          {submissions?.week3Completed && !submissions?.week3UnlockedByAdmin && (
            <div className="p-5 bg-emerald-500/10 border-2 border-emerald-500/30 rounded-2xl flex items-center justify-between flex-wrap gap-4 shadow-lg">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-emerald-300 flex items-center gap-2">
                    Weeks 4 & 5 Implementation Results Locked & Recorded
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold uppercase">
                      READ-ONLY
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Your implementation logs and test metrics are submitted and locked. You can view your saved data below. To make changes, request an Admin Unlock.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUnlockWeek(3);
                  setShowUnlockModal(true);
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 flex items-center gap-1.5 shrink-0 shadow-sm"
              >
                <Lock className="w-3.5 h-3.5" /> Request Unlock to Edit
              </button>
            </div>
          )}

          <form onSubmit={handleWeek3Submit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Implementation Details & Model Architecture *
              </label>
              <textarea
                rows={3}
                required
                disabled={isWeek3FormLocked}
                placeholder="Detail hyperparameter tuning, optimizer selection, batch sizes, and hardware setup..."
                value={week3Form.implementationResults}
                onChange={(e) => setWeek3Form({ ...week3Form, implementationResults: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500 disabled:bg-slate-900/60 disabled:text-slate-200 disabled:cursor-not-allowed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Test Cases Passed
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  disabled={isWeek3FormLocked}
                  value={week3Form.testCasesPassed}
                  onChange={(e) =>
                    setWeek3Form({ ...week3Form, testCasesPassed: parseInt(e.target.value) || 0 })
                  }
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500 disabled:bg-slate-900/60 disabled:text-slate-200 disabled:cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Total Test Cases Evaluated
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  disabled={isWeek3FormLocked}
                  value={week3Form.testCasesTotal}
                  onChange={(e) =>
                    setWeek3Form({ ...week3Form, testCasesTotal: parseInt(e.target.value) || 0 })
                  }
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500 disabled:bg-slate-900/60 disabled:text-slate-200 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Testing Results Summary & Performance Metrics *
              </label>
              <textarea
                rows={3}
                required
                disabled={isWeek3FormLocked}
                placeholder="Specify Precision, Recall, F1-Score, Loss Curves, and inference speeds..."
                value={week3Form.testingResults}
                onChange={(e) => setWeek3Form({ ...week3Form, testingResults: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500 disabled:bg-slate-900/60 disabled:text-slate-200 disabled:cursor-not-allowed"
              />
            </div>

            {/* Upload PDF & Result Image */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FileUpload
                label="Result Image Screenshot"
                accept="image/*"
                disabled={isWeek3FormLocked}
                currentUrl={week3Form.resultImageUrls[0]}
                onUploadComplete={(url) =>
                  setWeek3Form((prev) => ({ ...prev, resultImageUrls: [url] }))
                }
              />

              <FileUpload
                label="Intermediate PDF Testing Report"
                accept="application/pdf"
                disabled={isWeek3FormLocked}
                currentUrl={week3Form.pdfFileUrl}
                currentFileName={week3Form.pdfFileName}
                onUploadComplete={(url, name) =>
                  setWeek3Form((prev) => ({ ...prev, pdfFileUrl: url, pdfFileName: name }))
                }
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || isWeek3FormLocked}
              className={`w-full py-3.5 rounded-xl font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2 ${
                isWeek3FormLocked
                  ? 'bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-700 shadow-none'
                  : 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 text-white shadow-red-500/20'
              }`}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isWeek3FormLocked ? (
                <>
                  <Lock className="w-4 h-4 text-emerald-400" /> Weeks 4 & 5 Submitted & Locked (Read-Only)
                </>
              ) : (
                <>
                  Submit Weeks 4 & 5 Implementation Results <Send className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* WEEK 4 PANEL */}
      {activeTab === 4 && (
        <div className="p-6 bg-white dark:bg-slate-900 border border-red-500/30 dark:border-red-500/20 rounded-3xl space-y-6 shadow-xl shadow-red-500/5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Week 6: Final Deliverables
                {submissions?.week4Completed && !submissions?.week4UnlockedByAdmin && (
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Submitted & Locked
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                7 Days deadline. Submit verified GitHub repository link, prototype screenshots, and final report PDF.
              </p>
            </div>
            {submissions?.week4Completed && (
              <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-bold border border-emerald-500/20 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Completed & Saved
              </span>
            )}
          </div>

          {/* COMPLETED SUBMISSION LOCKED BANNER */}
          {submissions?.week4Completed && !submissions?.week4UnlockedByAdmin && (
            <div className="p-5 bg-emerald-500/10 border-2 border-emerald-500/30 rounded-2xl flex items-center justify-between flex-wrap gap-4 shadow-lg">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-emerald-300 flex items-center gap-2">
                    Week 6 Final Deliverables Locked & Recorded
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold uppercase">
                      READ-ONLY
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Your final repository and deliverables are submitted and locked. You can review your saved links and files below. To make changes, request an Admin Unlock.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUnlockWeek(4);
                  setShowUnlockModal(true);
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 flex items-center gap-1.5 shrink-0 shadow-sm"
              >
                <Lock className="w-3.5 h-3.5" /> Request Unlock to Edit
              </button>
            </div>
          )}

          <form onSubmit={handleWeek4Submit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                GitHub Repository URL *
              </label>
              <div className="relative">
                <Github className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-3" />
                <input
                  type="url"
                  required
                  disabled={isWeek4FormLocked}
                  placeholder="https://github.com/username/project-repo"
                  value={week4Form.githubRepoUrl}
                  onChange={(e) => setWeek4Form({ ...week4Form, githubRepoUrl: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500 font-mono disabled:bg-slate-900/60 disabled:text-slate-200 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FileUpload
                label="Prototype Screenshot *"
                accept="image/*"
                disabled={isWeek4FormLocked}
                currentUrl={week4Form.prototypeScreenshotUrl}
                onUploadComplete={(url) =>
                  setWeek4Form((prev) => ({ ...prev, prototypeScreenshotUrl: url }))
                }
              />

              <FileUpload
                label="Final Result Screenshot *"
                accept="image/*"
                disabled={isWeek4FormLocked}
                currentUrl={week4Form.finalResultScreenshotUrl}
                onUploadComplete={(url) =>
                  setWeek4Form((prev) => ({ ...prev, finalResultScreenshotUrl: url }))
                }
              />
            </div>

            <FileUpload
              label="Final Report PDF Document *"
              accept="application/pdf"
              disabled={isWeek4FormLocked}
              currentUrl={week4Form.finalReportPdfUrl}
              currentFileName={week4Form.finalReportFileName}
              onUploadComplete={(url, name) =>
                setWeek4Form((prev) => ({
                  ...prev,
                  finalReportPdfUrl: url,
                  finalReportFileName: name,
                }))
              }
            />

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Key Findings & Conclusions
              </label>
              <textarea
                rows={3}
                disabled={isWeek4FormLocked}
                placeholder="Summarize key findings, novel contributions, and future work..."
                value={week4Form.keyFindings}
                onChange={(e) => setWeek4Form({ ...week4Form, keyFindings: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500 disabled:bg-slate-900/60 disabled:text-slate-200 disabled:cursor-not-allowed"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || isWeek4FormLocked}
              className={`w-full py-3.5 rounded-xl font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2 ${
                isWeek4FormLocked
                  ? 'bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-700 shadow-none'
                  : 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 text-white shadow-red-500/20'
              }`}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isWeek4FormLocked ? (
                <>
                  <Lock className="w-4 h-4 text-emerald-400" /> Week 6 Final Deliverables Submitted & Locked (Read-Only)
                </>
              ) : (
                <>
                  Submit Final Project Deliverables <CheckCircle2 className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
