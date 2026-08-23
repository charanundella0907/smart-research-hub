import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { Badge } from '../components/Badge.tsx';
import {
  ShieldCheck,
  Users,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Filter,
  Eye,
  Check,
  X,
  Loader2,
  BarChart3,
  Layers,
  ArrowRight,
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const { token } = useAuth();
  const [students, setStudents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sectionFilter, setSectionFilter] = useState('ALL');

  // Rejection modal state
  const [rejectingTitleId, setRejectingTitleId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // Selected student for detail view modal
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);

  const fetchStudents = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/students', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setStudents(data);
      }
    } catch (err) {
      console.error('Failed to load students list', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [token]);

  const handleApproveTitle = async (titleId: string) => {
    try {
      const res = await fetch('/api/admin/approve-title', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ titleId }),
      });
      if (res.ok) {
        fetchStudents();
      }
    } catch (err) {
      console.error('Approval failed', err);
    }
  };

  const handleRejectTitle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingTitleId || !rejectionReason) return;

    try {
      const res = await fetch('/api/admin/reject-title', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ titleId: rejectingTitleId, rejectionReason }),
      });
      if (res.ok) {
        setRejectingTitleId(null);
        setRejectionReason('');
        fetchStudents();
      }
    } catch (err) {
      console.error('Rejection failed', err);
    }
  };

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.rollNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.titleObj?.title || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSection = sectionFilter === 'ALL' || s.section === sectionFilter;

    return matchesSearch && matchesSection;
  });

  const pendingTitles = students.filter((s) => s.titleObj?.status === 'PENDING');
  const approvedTitles = students.filter((s) => s.titleObj?.status === 'APPROVED').length;

  return (
    <div className="space-y-8 py-4 text-slate-100">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white">R&D Admin Control Panel</h1>
            <p className="text-xs text-slate-400">
              Departmental project verification, anti-copying audit, & weekly progress tracking.
            </p>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-1">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Scholars</div>
          <div className="text-2xl font-extrabold text-white font-mono">{students.length}</div>
        </div>

        <div className="p-5 bg-amber-500/10 border border-amber-500/20 rounded-2xl space-y-1">
          <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">Pending Title Approvals</div>
          <div className="text-2xl font-extrabold text-amber-300 font-mono">{pendingTitles.length}</div>
        </div>

        <div className="p-5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl space-y-1">
          <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Verified & Approved</div>
          <div className="text-2xl font-extrabold text-emerald-300 font-mono">{approvedTitles}</div>
        </div>

        <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-1">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Plagiarism Shield Rate</div>
          <div className="text-2xl font-extrabold text-cyan-400 font-mono">100%</div>
        </div>
      </div>

      {/* Pending Approval Action Queue */}
      {pendingTitles.length > 0 && (
        <div className="p-6 bg-slate-900 border border-amber-500/30 rounded-3xl space-y-4 shadow-xl">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-400 animate-pulse" />
            <h3 className="text-base font-bold text-white">Pending Project Title Approvals</h3>
          </div>

          <div className="space-y-3">
            {pendingTitles.map((s) => (
              <div
                key={s.id}
                className="p-4 bg-slate-950 border border-slate-800 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-200 text-sm">{s.name}</span>
                    <span className="text-xs text-cyan-400 font-mono">({s.rollNumber} - {s.section})</span>
                  </div>
                  <div className="text-sm font-bold text-cyan-300">{s.titleObj?.title}</div>
                  <div className="text-xs text-slate-400">
                    Domain: <span className="text-slate-300 font-mono">{s.titleObj?.domain}</span> | Tech Stack:{' '}
                    <span className="text-slate-300">{s.titleObj?.techStack}</span>
                  </div>
                  <div className="mt-2 p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold text-amber-400 font-mono uppercase tracking-wider block">
                      User Project Description / Executive Summary:
                    </span>
                    <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
                      {s.titleObj?.summary || 'No description provided.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleApproveTitle(s.titleObj.id)}
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
                  >
                    <Check className="w-4 h-4" /> Approve Title
                  </button>

                  <button
                    onClick={() => setRejectingTitleId(s.titleObj.id)}
                    className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5"
                  >
                    <X className="w-4 h-4" /> Require Revision
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Students R&D Tracking Table */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <h3 className="text-lg font-bold text-white">All Students Project Progress</h3>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search name, roll, title..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* Section Filter */}
            <div className="relative">
              <select
                value={sectionFilter}
                onChange={(e) => setSectionFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
              >
                <option value="ALL">All Sections</option>
                <option value="AI&DS-A">AI&DS-A</option>
                <option value="AI&DS-B">AI&DS-B</option>
                <option value="AI&DS-C">AI&DS-C</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Roll & Section</th>
                <th className="py-3 px-4">Project Title</th>
                <th className="py-3 px-4">Verification</th>
                <th className="py-3 px-4">Weekly Progress</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No matching student records found.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-200">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={s.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                          alt={s.name}
                          className="w-8 h-8 rounded-lg object-cover ring-1 ring-slate-700 shrink-0"
                        />
                        <div>
                          <div>{s.name}</div>
                          <div className="text-[10px] text-slate-500">{s.email}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-cyan-400">
                      <div>{s.rollNumber}</div>
                      <div className="text-[10px] text-slate-500">{s.section}</div>
                    </td>

                    <td className="py-3.5 px-4 max-w-xs truncate">
                      {s.titleObj?.title ? (
                        <span className="text-slate-200 font-medium">{s.titleObj.title}</span>
                      ) : (
                        <span className="text-slate-500 italic">No Title Submitted</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <Badge status={s.titleObj?.status || 'NONE'} size="sm" />
                    </td>

                    <td className="py-3.5 px-4 font-mono font-bold text-cyan-300">
                      {s.completedWeeksCount} / 4 Weeks
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setSelectedStudent(s)}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" /> Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rejection Modal */}
      {rejectingTitleId && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white">Require Title Revision</h3>
            <p className="text-xs text-slate-400">
              Provide feedback explaining why this title proposal requires revision (e.g. duplicate topic, vague scope).
            </p>

            <form onSubmit={handleRejectTitle} className="space-y-4">
              <textarea
                rows={4}
                required
                placeholder="Reason for revision request..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-rose-500"
              />

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectingTitleId(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold rounded-xl"
                >
                  Send Revision Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Selected Student Detail Drawer */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <img
                  src={selectedStudent.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                  alt={selectedStudent.name}
                  className="w-12 h-12 rounded-xl object-cover ring-2 ring-cyan-500/30"
                />
                <div>
                  <h3 className="text-lg font-bold text-white">{selectedStudent.name}</h3>
                  <p className="text-xs text-slate-400 font-mono">
                    {selectedStudent.rollNumber} | {selectedStudent.section}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedStudent(null)}
                className="p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Title Section */}
            <div className="space-y-3 p-4 bg-slate-950 rounded-2xl border border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                  Project Title & User Proposal
                </span>
                <Badge status={selectedStudent.titleObj?.status || 'NONE'} size="sm" />
              </div>
              <h4 className="text-base font-bold text-cyan-300">
                {selectedStudent.titleObj?.title || 'No Title Submitted'}
              </h4>
              {selectedStudent.titleObj && (
                <div className="text-xs text-slate-400 font-mono space-y-0.5">
                  <div>Domain: <span className="text-slate-200">{selectedStudent.titleObj.domain}</span></div>
                  <div>Tech Stack: <span className="text-slate-200">{selectedStudent.titleObj.techStack}</span></div>
                </div>
              )}
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] font-bold text-amber-400 font-mono uppercase tracking-wider block">
                  User Executive Description:
                </span>
                <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
                  {selectedStudent.titleObj?.summary || 'No description provided.'}
                </p>
              </div>
            </div>

            {/* Weekly Submissions Detail */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-200">Weekly Milestones Summary</h4>

              {/* Week 1 */}
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-400 font-mono">
                    Week 1: Project Description
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      selectedStudent.submissions?.week1Completed
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {selectedStudent.submissions?.week1Completed ? 'Submitted' : 'Pending'}
                  </span>
                </div>
                {selectedStudent.submissions?.week1Data && (
                  <div className="text-xs text-slate-300 pt-1 space-y-1">
                    <div>
                      Word Count: <span className="font-bold text-cyan-300 font-mono">{selectedStudent.submissions.week1Data.wordCount} words</span>
                    </div>
                    <p className="text-slate-400 line-clamp-3">
                      {selectedStudent.submissions.week1Data.projectDescription}
                    </p>
                  </div>
                )}
              </div>

              {/* Week 2 */}
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-400 font-mono">
                    Week 2: Literature Review
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      selectedStudent.submissions?.week2Completed
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {selectedStudent.submissions?.week2Completed ? 'Submitted' : 'Pending'}
                  </span>
                </div>
                {selectedStudent.submissions?.week2Data && (
                  <div className="text-xs text-slate-300 pt-1 space-y-2">
                    <div className="text-slate-400">
                      4 Solution Approaches Analyzed. Chosen Approach Justification:{' '}
                      <span className="text-slate-200 font-medium">
                        {selectedStudent.submissions.week2Data.chosenApproachJustification}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Week 3 */}
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-400 font-mono">
                    Week 3: Testing Results
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      selectedStudent.submissions?.week3Completed
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {selectedStudent.submissions?.week3Completed ? 'Submitted' : 'Pending'}
                  </span>
                </div>
                {selectedStudent.submissions?.week3Data && (
                  <div className="text-xs text-slate-300 pt-1">
                    Passed:{' '}
                    <span className="font-mono text-emerald-400 font-bold">
                      {selectedStudent.submissions.week3Data.testCasesPassed} /{' '}
                      {selectedStudent.submissions.week3Data.testCasesTotal} Test Cases
                    </span>
                  </div>
                )}
              </div>

              {/* Week 4 */}
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-400 font-mono">
                    Week 4: Final Deliverables
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      selectedStudent.submissions?.week4Completed
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {selectedStudent.submissions?.week4Completed ? 'Submitted' : 'Pending'}
                  </span>
                </div>
                {selectedStudent.submissions?.week4Data && (
                  <div className="text-xs text-slate-300 pt-1">
                    GitHub Repo:{' '}
                    <a
                      href={selectedStudent.submissions.week4Data.githubRepoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-cyan-400 underline font-mono"
                    >
                      {selectedStudent.submissions.week4Data.githubRepoUrl}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
