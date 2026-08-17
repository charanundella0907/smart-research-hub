import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { BarChart3, ShieldCheck, CheckCircle2, AlertTriangle, Layers, Award, Download, Loader2 } from 'lucide-react';
import { SystemReport } from '../types.ts';
import { jsPDF } from 'jspdf';

export const ReportsPage: React.FC = () => {
  const { token } = useAuth();
  const [report, setReport] = useState<SystemReport | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await fetch('/api/admin/reports', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setReport(data);
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchReports();
  }, [token]);

  const handleExportPDF = () => {
    if (!report) return;
    setIsExporting(true);

    try {
      const doc = new jsPDF();

      // Dark Navy Header
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, 210, 36, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text('Department R&D Analytics Report', 14, 18);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184);
      doc.text('Smart Research Hub - Department of AI & Data Science', 14, 27);
      doc.text(`Generated: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 130, 27);

      // Section 1: Executive Summary
      let y = 48;
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.text('1. Key Metrics & Title Approvals', 14, y);
      y += 8;

      // Box 1: Total Scholars
      doc.setFillColor(241, 245, 249);
      doc.roundedRect(14, y, 42, 22, 3, 3, 'F');
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      doc.text('TOTAL SCHOLARS', 18, y + 7);
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(String(report.totalStudents), 18, y + 17);

      // Box 2: Approved Titles
      doc.setFillColor(236, 253, 245);
      doc.roundedRect(60, y, 42, 22, 3, 3, 'F');
      doc.setFontSize(7);
      doc.setTextColor(16, 185, 129);
      doc.text('APPROVED TITLES', 64, y + 7);
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(6, 95, 70);
      doc.text(String(report.approvedTitles), 64, y + 17);

      // Box 3: Duplicate Blocked
      doc.setFillColor(236, 254, 255);
      doc.roundedRect(106, y, 42, 22, 3, 3, 'F');
      doc.setFontSize(7);
      doc.setTextColor(6, 182, 212);
      doc.text('DUPLICATE BLOCKED', 110, y + 7);
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(21, 94, 117);
      doc.text(String(report.duplicateTitlesBlocked), 110, y + 17);

      // Box 4: Final Deliverables
      doc.setFillColor(238, 242, 255);
      doc.roundedRect(152, y, 44, 22, 3, 3, 'F');
      doc.setFontSize(7);
      doc.setTextColor(99, 102, 241);
      doc.text('FINAL DELIVERABLES', 156, y + 7);
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(55, 48, 163);
      doc.text(String(report.week4Done), 156, y + 17);

      y += 32;

      // Section 2: Milestone Completion Funnel
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('2. Research Milestone Completion Funnel (6-Week Timeline)', 14, y);
      y += 10;

      const total = report.totalStudents || 1;
      const milestones = [
        { label: 'Week 1: Project Description (7 Days)', done: report.week1Done },
        { label: 'Weeks 2 & 3: Literature Review (14 Days)', done: report.week2Done },
        { label: 'Weeks 4 & 5: Implementation & Testing (14 Days)', done: report.week3Done },
        { label: 'Week 6: Final Deliverables & GitHub (7 Days)', done: report.week4Done },
      ];

      milestones.forEach((m) => {
        const rate = Math.round((m.done / total) * 100);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(30, 41, 59);
        doc.text(m.label, 14, y);
        doc.text(`${m.done} / ${report.totalStudents} (${rate}%)`, 160, y);
        y += 4;

        // Bar background
        doc.setFillColor(226, 232, 240);
        doc.rect(14, y, 180, 5, 'F');
        // Bar fill
        if (rate > 0) {
          doc.setFillColor(14, 116, 144);
          doc.rect(14, y, Math.max(2, (180 * rate) / 100), 5, 'F');
        }
        y += 12;
      });

      // Section 3: Section Breakdown & Security
      y += 6;
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('3. Section Distribution & Integrity Shield Status', 14, y);
      y += 10;

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);

      if (report.sectionBreakdown) {
        Object.entries(report.sectionBreakdown).forEach(([sec, count]) => {
          doc.text(`• Section ${sec}: ${count} Enrolled AI&DS Scholars`, 20, y);
          y += 6;
        });
      }

      y += 6;
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(16, 185, 129);
      doc.text('✓ Anti-Plagiarism Shield: Active across all title proposals & research submissions.', 14, y);

      // Footer
      doc.setFontSize(8);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(148, 163, 184);
      doc.text('Smart Research Hub • Department R&D Analytics Report • Confidential Faculty Document', 14, 285);

      doc.save('Department_RD_Analytics_Report.pdf');
    } catch (err) {
      console.error('Error generating PDF report:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-8 py-4 text-slate-100">
      <div className="flex items-center justify-between flex-wrap gap-4 p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center border border-cyan-500/20">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white">Department R&D Analytics Report</h1>
            <p className="text-xs text-slate-400">
              Plagiarism prevention impact metrics, weekly progress completion, and section stats.
            </p>
          </div>
        </div>

        <button
          onClick={handleExportPDF}
          disabled={isExporting || !report}
          className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl border border-red-500/30 flex items-center gap-2 shadow-lg shadow-red-500/20 transition-colors disabled:opacity-50"
        >
          {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Export Analytics PDF
        </button>
      </div>

      {report && (
        <>
          {/* Key Metric Highlights */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Scholars</div>
              <div className="text-3xl font-extrabold text-white font-mono">{report.totalStudents}</div>
            </div>

            <div className="p-5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl space-y-1">
              <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Approved Titles</div>
              <div className="text-3xl font-extrabold text-emerald-300 font-mono">{report.approvedTitles}</div>
            </div>

            <div className="p-5 bg-cyan-500/10 border border-cyan-500/20 rounded-2xl space-y-1">
              <div className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Duplicate Titles Blocked</div>
              <div className="text-3xl font-extrabold text-cyan-300 font-mono">{report.duplicateTitlesBlocked}</div>
            </div>

            <div className="p-5 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl space-y-1">
              <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Final Deliverables</div>
              <div className="text-3xl font-extrabold text-indigo-300 font-mono">{report.week4Done}</div>
            </div>
          </div>

          {/* Weekly Funnel Progress Bar Chart */}
          <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-6 shadow-xl">
            <h3 className="text-lg font-bold text-white">2-Month (6-Week) Completion Funnel</h3>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-cyan-400">Week 1: Project Description (7 Days)</span>
                  <span className="font-mono">{report.week1Done} / {report.totalStudents} Students</span>
                </div>
                <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan-500 transition-all duration-500"
                    style={{ width: `${(report.week1Done / (report.totalStudents || 1)) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-blue-400">Weeks 2 & 3: Literature Review (14 Days)</span>
                  <span className="font-mono">{report.week2Done} / {report.totalStudents} Students</span>
                </div>
                <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 transition-all duration-500"
                    style={{ width: `${(report.week2Done / (report.totalStudents || 1)) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-indigo-400">Weeks 4 & 5: Implementation & Testing Results (14 Days)</span>
                  <span className="font-mono">{report.week3Done} / {report.totalStudents} Students</span>
                </div>
                <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-500"
                    style={{ width: `${(report.week3Done / (report.totalStudents || 1)) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-emerald-400">Week 6: Final Deliverables & GitHub Repo (7 Days)</span>
                  <span className="font-mono">{report.week4Done} / {report.totalStudents} Students</span>
                </div>
                <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${(report.week4Done / (report.totalStudents || 1)) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

