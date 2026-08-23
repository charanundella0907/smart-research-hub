import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { Layers, Search, CheckCircle2, FileText, ExternalLink, Eye, Github } from 'lucide-react';

export const AdminWeeklyReviewsPage: React.FC = () => {
  const { token } = useAuth();
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Admin Unlock Requests
  const [unlockRequests, setUnlockRequests] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchStudentsAndRequests = async () => {
    try {
      const [resStud, resReq] = await Promise.all([
        fetch('/api/admin/students', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/unlock-requests', { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (resStud.ok) {
        const data = await resStud.json();
        setStudents(data);
        if (data.length > 0 && !selectedStudent) setSelectedStudent(data[0]);
      }

      if (resReq.ok) {
        const reqData = await resReq.json();
        setUnlockRequests(reqData);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStudentsAndRequests();
  }, [token]);

  const handleUnlockAction = async (requestId: string, action: 'APPROVE' | 'REJECT') => {
    setIsProcessing(true);
    try {
      const res = await fetch('/api/admin/unlock-week', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          requestId,
          action,
          adminNote: action === 'APPROVE' ? 'Granted extension by R&D Admin' : 'Request declined. Deadline strictly enforced.',
        }),
      });

      if (res.ok) {
        await fetchStudentsAndRequests();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.rollNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 py-4 text-slate-100">
      <div className="flex items-center gap-3 p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl">
        <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center border border-cyan-500/20">
          <Layers className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-white">Weekly Research Audit Portal</h1>
          <p className="text-xs text-slate-400">
            Inspect individual student submissions across Weeks 1 to 4 with full plagiarism verification.
          </p>
        </div>
      </div>

      {/* Admin Unlock Requests Queue */}
      {unlockRequests.length > 0 && (
        <div className="p-6 bg-slate-900 border border-amber-500/30 rounded-3xl space-y-4 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h2 className="text-sm font-bold text-amber-400 font-mono uppercase tracking-wider flex items-center gap-2">
              Pending Unlock Requests ({unlockRequests.filter((r) => r.status === 'PENDING').length})
            </h2>
            <span className="text-xs text-slate-400">Faculty Override Management</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {unlockRequests.map((req) => (
              <div key={req.id} className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-slate-200">
                    {req.studentName} <span className="text-slate-400 font-mono">({req.rollNumber})</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                      req.status === 'APPROVED'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : req.status === 'REJECTED'
                        ? 'bg-rose-500/20 text-rose-400'
                        : 'bg-amber-500/20 text-amber-400'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>

                <div className="text-slate-300">
                  <span className="font-semibold text-cyan-400">Target:</span> {req.weekLabel}
                </div>
                <div className="p-2.5 bg-slate-900 rounded-xl text-slate-400 italic">
                  "{req.reason}"
                </div>

                {req.status === 'PENDING' && (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      disabled={isProcessing}
                      onClick={() => handleUnlockAction(req.id, 'APPROVE')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                    >
                      Approve & Extension
                    </button>
                    <button
                      disabled={isProcessing}
                      onClick={() => handleUnlockAction(req.id, 'REJECT')}
                      className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Student Selector List */}
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-3xl space-y-3 h-fit">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search student..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {filtered.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedStudent(s)}
                className={`w-full p-3 rounded-2xl border text-left transition-all ${
                  selectedStudent?.id === s.id
                    ? 'bg-cyan-500/10 border-cyan-500 text-cyan-300'
                    : 'bg-slate-950 border-slate-800/80 text-slate-300 hover:bg-slate-800/50'
                }`}
              >
                <div className="font-bold text-xs text-slate-200">{s.name}</div>
                <div className="text-[10px] text-slate-400 font-mono">
                  {s.rollNumber} | {s.section}
                </div>
                <div className="text-[10px] text-cyan-400 font-mono mt-1 font-semibold">
                  Progress: {s.completedWeeksCount} / 4 Weeks
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Detailed Submission Viewer */}
        <div className="lg:col-span-2 p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-6 shadow-xl">
          {selectedStudent ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div>
                  <h2 className="text-lg font-bold text-white">{selectedStudent.name}</h2>
                  <p className="text-xs text-slate-400 font-mono">
                    Roll: {selectedStudent.rollNumber} | Section: {selectedStudent.section}
                  </p>
                </div>
                <span className="px-3 py-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 rounded-full text-xs font-bold font-mono">
                  {selectedStudent.completedWeeksCount} / 4 Weeks Completed
                </span>
              </div>

              {/* Title Summary & User Description */}
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                  Project Title & Proposal
                </div>
                <div className="text-sm font-bold text-cyan-300">
                  {selectedStudent.titleObj?.title || 'No Title Submitted'}
                </div>
                {selectedStudent.titleObj && (
                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-[10px] font-bold text-amber-400 font-mono uppercase tracking-wider block">
                      User Executive Description:
                    </span>
                    <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
                      {selectedStudent.titleObj.summary || 'No description provided.'}
                    </p>
                  </div>
                )}
              </div>

              {/* Week 1 Audit */}
              <div className="p-5 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-cyan-400 font-mono">Week 1: Project Description</h4>
                  <span className="text-xs text-slate-400 font-mono">
                    Word Count: {selectedStudent.submissions?.week1Data?.wordCount || 0} words
                  </span>
                </div>
                {selectedStudent.submissions?.week1Data ? (
                  <p className="text-xs text-slate-300 leading-relaxed pt-1">
                    {selectedStudent.submissions.week1Data.projectDescription}
                  </p>
                ) : (
                  <p className="text-xs text-slate-500 italic">Not submitted yet.</p>
                )}
              </div>

              {/* Week 2 Audit */}
              <div className="p-5 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
                <h4 className="text-sm font-bold text-blue-400 font-mono">
                  Week 2: Literature Review (4 Solutions)
                </h4>
                {selectedStudent.submissions?.week2Data ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedStudent.submissions.week2Data.approaches.map((app: any, idx: number) => (
                        <div key={idx} className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1 text-xs">
                          <div className="font-bold text-cyan-300">#{idx + 1}: {app.title}</div>
                          <div className="text-slate-400 leading-tight">{app.methodology}</div>
                        </div>
                      ))}
                    </div>
                    <div className="text-xs text-slate-300 pt-1">
                      <span className="font-bold text-cyan-400">Chosen Justification:</span>{' '}
                      {selectedStudent.submissions.week2Data.chosenApproachJustification}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">Not submitted yet.</p>
                )}
              </div>

              {/* Week 3 Audit */}
              <div className="p-5 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
                <h4 className="text-sm font-bold text-indigo-400 font-mono">Week 3: Testing Results</h4>
                {selectedStudent.submissions?.week3Data ? (
                  <div className="space-y-2 text-xs text-slate-300">
                    <div>
                      Test Cases Passed:{' '}
                      <span className="font-bold text-emerald-400 font-mono">
                        {selectedStudent.submissions.week3Data.testCasesPassed} /{' '}
                        {selectedStudent.submissions.week3Data.testCasesTotal}
                      </span>
                    </div>
                    <p>{selectedStudent.submissions.week3Data.testingResults}</p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">Not submitted yet.</p>
                )}
              </div>

              {/* Week 4 Audit */}
              <div className="p-5 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
                <h4 className="text-sm font-bold text-emerald-400 font-mono">Week 4: Final Deliverables</h4>
                {selectedStudent.submissions?.week4Data ? (
                  <div className="space-y-2 text-xs text-slate-300">
                    <div className="flex items-center gap-2">
                      <Github className="w-4 h-4 text-slate-400" />
                      <a
                        href={selectedStudent.submissions.week4Data.githubRepoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-cyan-400 underline font-mono"
                      >
                        {selectedStudent.submissions.week4Data.githubRepoUrl}
                      </a>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">Not submitted yet.</p>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500 text-xs">Select a student from the list to view weekly audit.</div>
          )}
        </div>
      </div>
    </div>
  );
};
