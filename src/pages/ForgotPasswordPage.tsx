import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, KeyRound, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [fallbackResetCode, setFallbackResetCode] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setSuccessMsg(data.message || 'Reset code dispatched.');
      if (data.fallbackResetCode) {
        setFallbackResetCode(data.fallbackResetCode);
      } else {
        setFallbackResetCode(null);
      }
    } catch (err) {
      setSuccessMsg('Request submitted.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-12 text-slate-800 dark:text-slate-100">
      <div className="bg-white dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200 dark:border-slate-800/90 shadow-xl shadow-slate-200/50 dark:shadow-cyan-950/20 rounded-3xl p-6 sm:p-8 space-y-6 transition-all">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mx-auto mb-2 border border-cyan-500/20">
            <KeyRound className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Reset Account Password</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Enter your college email to receive a password reset verification code.
          </p>
        </div>

        {successMsg ? (
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl space-y-3 text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
            <div className="text-sm font-bold text-emerald-800 dark:text-emerald-300">Request Processed!</div>
            <p className="text-xs text-slate-700 dark:text-slate-300">{successMsg}</p>
            {fallbackResetCode && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-left space-y-1">
                <div className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">⚠️ SMTP Delivery Notice</div>
                <div className="text-[11px] text-amber-900/80 dark:text-amber-200/80">Use this temporary reset code:</div>
                <div className="font-mono text-center text-cyan-400 dark:text-cyan-300 font-bold bg-slate-900 dark:bg-slate-950 p-2 rounded tracking-widest text-base border border-slate-700 dark:border-slate-800">
                  {fallbackResetCode}
                </div>
              </div>
            )}
            <Link
              to="/login"
              className="inline-block pt-2 text-xs text-cyan-600 dark:text-cyan-400 font-semibold hover:underline"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                College Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  placeholder="student@aids.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20 transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Dispatch Password Reset Code <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        <div className="text-center pt-2">
          <Link to="/login" className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
            ← Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};
