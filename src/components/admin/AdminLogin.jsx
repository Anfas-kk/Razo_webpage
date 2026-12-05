import React, { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, ArrowLeft, ShieldCheck, Loader2 } from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';
import { apiRequest } from '../../utils/adminApi';

export default function AdminLogin({ onLoginSuccess, onBackToSite }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Please enter your admin email and password.');
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest('api/admin/login', {
        method: 'POST',
        body: { username: username.trim(), password },
      });
      if (data?.authenticated) {
        onLoginSuccess(data.admin);
      } else {
        setError('Authentication failed. Please try again.');
      }
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0315] text-[#F6F1E8] flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      {/* Subtle Luxury Ambient Glow */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#2D0D3F]/50 via-[#0D0315] to-[#08020D]" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[480px] h-[320px] rounded-full bg-[#E5C99B]/[0.04] blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-md">
        {/* Back to Public Site */}
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-xs font-sans uppercase tracking-[0.2em] text-[#E5C99B]/80 hover:text-[#E5C99B] transition-colors mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to RAZO Showcase</span>
        </button>

        <div className="bg-[#160822]/95 border border-[#E5C99B]/25 rounded-2xl p-7 sm:p-9 shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl">
          {/* Brand Header */}
          <div className="flex flex-col items-center text-center mb-8">
            <img
              src={assetUrl('/assets/razo_logo_transparent.webp')}
              alt="RAZO DIAMONDS"
              className="h-12 w-auto object-contain mb-4 drop-shadow-[0_2px_12px_rgba(229,201,155,0.2)]"
            />
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E5C99B]/10 border border-[#E5C99B]/25 text-[10px] uppercase tracking-[0.25em] text-[#E5C99B] font-semibold mb-3">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Atelier Admin Portal</span>
            </div>
            <h1 className="font-cinzel text-2xl sm:text-3xl text-[#F6F1E8] tracking-[0.06em]">
              Admin Sign In
            </h1>
            <p className="text-xs text-[#F6F1E8]/60 font-sans mt-1.5">
              Authorized access for RAZO Diamonds catalogue curation
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-400/30 text-xs text-rose-200 font-sans"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="razo-admin-email"
                className="block text-[11px] uppercase tracking-[0.18em] text-[#E5C99B]/90 font-semibold mb-2"
              >
                Admin Email / Username
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#F24444] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="razo-admin-email"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin@razodiamonds.in"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#0D0315] border border-[#E5C99B]/25 focus:border-[#E5C99B] text-sm text-[#F6F1E8] placeholder-[#F6F1E8]/35 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="razo-admin-password"
                className="block text-[11px] uppercase tracking-[0.18em] text-[#E5C99B]/90 font-semibold mb-2"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#10B981] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="razo-admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#0D0315] border border-[#E5C99B]/25 focus:border-[#E5C99B] text-sm text-[#F6F1E8] placeholder-[#F6F1E8]/35 focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#F24444]/50 hover:text-[#F24444] p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              // className="w-full py-3.5 rounded-xl bg-[#228B22]  hover:bg-[#008000] disabled:opacity-60 text-white border border-emerald-400/30 text-xs font-bold uppercase tracking-[0.2em] transition-all shadow-[0_8px_25px_rgba(16,185,129,0.28)] flex items-center justify-center gap-2 cursor-pointer"
              className="w-full py-3.5 rounded-xl bg-[#E5C99B]/10  hover:bg-[#008000] disabled:opacity-60 text-[#E5C99B] hover:text-white border border-[#E5C99B]/25 text-xs font-bold uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Access...</span>
                </>
              ) : (
                <span>Sign In to Dashboard</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
