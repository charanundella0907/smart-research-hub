import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import { FileCheck2, Send, AlertTriangle, CheckCircle2, Loader2, Sparkles, Code, BookOpen } from 'lucide-react';

export const SubmitTitlePage: React.FC = () => {
  const { projectTitle, token, setProjectTitle } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: projectTitle?.title || '',
    domain: projectTitle?.domain || 'Computer Vision',
    techStack: projectTitle?.techStack || '',
    summary: projectTitle?.summary || '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const summaryWordCount = formData.summary
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (summaryWordCount < 150) {
      setError(`Project description must be at least 150 words. Current count: ${summaryWordCount} words.`);
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/student/project-title', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Submission failed');
      }

      setProjectTitle(data.projectTitle);
      navigate('/student/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to submit title');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-6 text-slate-800 dark:text-slate-100">
      <div className="p-6 bg-white dark:bg-slate-900 border border-indigo-500/30 dark:border-indigo-500/20 rounded-3xl shadow-xl shadow-indigo-500/5 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-500/20 shrink-0">
            <FileCheck2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Submit Research Project Title</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your title will be cross-checked against database records for duplicates before R&D faculty review.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-700 dark:text-rose-400 text-xs font-medium flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 text-rose-500 mt-0.5" />
            <div>
              <div className="font-bold text-rose-800 dark:text-rose-300 mb-0.5">Submission Error</div>
              <div>{error}</div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Project Title Proposal *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Autonomous Plant Disease Detection using Vision Transformers"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-600 font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Primary Research Domain *
              </label>
              <select
                value={formData.domain}
                onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-600 font-medium"
              >
                <option value="Computer Vision">Computer Vision</option>
                <option value="Natural Language Processing">Natural Language Processing</option>
                <option value="Deep Learning / Healthcare">Deep Learning / Healthcare</option>
                <option value="Generative AI & LLMs">Generative AI & LLMs</option>
                <option value="Reinforcement Learning">Reinforcement Learning</option>
                <option value="IoT & Edge AI">IoT & Edge AI</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Tech Stack / Frameworks *
              </label>
              <input
                type="text"
                required
                placeholder="PyTorch, OpenCV, Raspberry Pi, FastAPI"
                value={formData.techStack}
                onChange={(e) => setFormData({ ...formData, techStack: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-600 font-medium"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Project Description & Executive Summary (Minimum 150 words) *
              </label>
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                  summaryWordCount >= 150
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                }`}
              >
                {summaryWordCount} / 150 Words
              </span>
            </div>
            <textarea
              rows={7}
              required
              placeholder="Provide a comprehensive project description (minimum 150 words) detailing the target problem, proposed methodology, machine learning / AI architecture, dataset specifications, hardware/software stack, and expected real-world impact..."
              value={formData.summary}
              onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-600 font-medium"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl font-extrabold text-xs bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Verifying Duplication Status...
              </>
            ) : (
              <>
                Submit Title for R&D Faculty Approval <Send className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
