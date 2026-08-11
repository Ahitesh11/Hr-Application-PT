import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { LogIn, User as UserIcon, Lock, Loader2, Eye, EyeOff, Users, TrendingUp, Clock, AlertCircle, Home } from "lucide-react";

export const Login = () => {
  const { login } = useAuth();
  const [employeeId, setEmployeeId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: { preventDefault(): void }) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      const user = await api.login(employeeId, password);
      if (user) {
        login(user);
      } else {
        setError("Invalid Employee ID or Password. Please try again.");
      }
    } catch (err) {
      setError("An error occurred during login. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    { icon: <Users className="w-4 h-4" />, text: "Employee Management" },
    { icon: <Clock className="w-4 h-4" />, text: "Attendance Tracker" },
    { icon: <TrendingUp className="w-4 h-4" />, text: "Digital Salary Slips" },
    { icon: <Home className="w-4 h-4" />, text: "Home Decor Excellence" },
  ];

  return (
    <div className="min-h-screen flex" style={{ background: "#f8fafc" }}>

      {/* ── Left Panel ── */}
      <div className="hidden lg:flex lg:w-[52%] flex-col justify-between p-14 relative overflow-hidden"
        style={{ background: "linear-gradient(145deg, #0f172a 0%, #1e1b4b 35%, #1e3a8a 70%, #1d4ed8 100%)" }}>

        {/* Decorative blobs */}
        <div className="absolute top-[-100px] right-[-80px] w-[420px] h-[420px] rounded-full blur-3xl opacity-20"
          style={{ background: "radial-gradient(circle, #ea580c, transparent)" }} />
        <div className="absolute bottom-[-80px] left-[-60px] w-[350px] h-[350px] rounded-full blur-3xl opacity-15"
          style={{ background: "radial-gradient(circle, #7c3aed, transparent)" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-3xl opacity-[0.06]"
          style={{ background: "radial-gradient(circle, #fbbf24, transparent)" }} />

        {/* Background grid pattern */}
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }} />

        {/* Top: Logo */}
        <div className="relative z-10">
          <div className="inline-flex items-center gap-3 px-4 py-3 rounded-2xl"
            style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shrink-0"
              style={{ background: "linear-gradient(135deg, #1d4ed8, #4f46e5)", border: "1px solid rgba(255,255,255,0.2)" }}>
              <span className="text-xl font-black" style={{ color: "#fbbf24" }}>P</span>
            </div>
            <div>
              <div className="flex items-baseline gap-0 leading-none">
                <span className="text-xl font-black" style={{ color: "#60a5fa" }}>P</span>
                <span className="text-xl font-black" style={{ color: "#f97316" }}>O</span>
                <span className="text-xl font-black" style={{ color: "#60a5fa" }}>S</span>
                <span className="text-xl font-black" style={{ color: "#fbbf24" }}>S</span>
                <span className="text-xl font-black" style={{ color: "#60a5fa" }}>H</span>
                <span className="text-lg font-black italic ml-1.5"
                  style={{ color: "#c084fc", fontFamily: "'Georgia', serif" }}>Town</span>
              </div>
              <p className="text-[9px] font-bold uppercase tracking-[0.18em]" style={{ color: "#fca5a5" }}>
                Home Decor Mall
              </p>
            </div>
          </div>
        </div>

        {/* Center: Main heading */}
        <div className="relative z-10 flex-1 flex flex-col justify-center py-12">
          <div className="mb-8">
            <p className="text-blue-300 text-xs font-bold uppercase tracking-widest mb-3">Employee Portal</p>
            <h2 className="text-5xl font-black text-white leading-tight mb-5">
              Smart HR<br />
              <span style={{ color: "#fbbf24" }}>Solutions</span><br />
              <span className="text-blue-300">For Your Team</span>
            </h2>
            <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-sm">
              Manage attendance, leaves, salary slips, and employee onboarding — all in one elegant portal built for POSSH Town.
            </p>
          </div>

          {/* Feature pills */}
          <div className="grid grid-cols-2 gap-3">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-3 rounded-2xl px-4 py-3.5 transition-all"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-white"
                  style={{ background: "rgba(234,88,12,0.25)", border: "1px solid rgba(234,88,12,0.3)" }}>
                  {f.icon}
                </div>
                <span className="text-slate-300 text-xs font-bold">{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <div className="relative z-10 space-y-1">
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">BY GRANITE WORLD</p>
          <p className="text-slate-600 text-[10px] font-semibold">© 2026 POSSH Town HR Portal. All rights reserved.</p>
        </div>
      </div>

      {/* ── Right Panel (login form) ── */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 sm:p-12 bg-white">

        {/* Mobile brand */}
        <div className="lg:hidden flex flex-col items-center gap-2 mb-10">
          <div className="flex items-baseline gap-0 leading-none">
            <span className="text-3xl font-black" style={{ color: "#1d4ed8" }}>P</span>
            <span className="text-3xl font-black" style={{ color: "#ea580c" }}>O</span>
            <span className="text-3xl font-black" style={{ color: "#1d4ed8" }}>S</span>
            <span className="text-3xl font-black" style={{ color: "#d97706" }}>S</span>
            <span className="text-3xl font-black" style={{ color: "#1d4ed8" }}>H</span>
            <span className="text-2xl font-black italic ml-1.5" style={{ color: "#7c3aed", fontFamily: "'Georgia', serif" }}>Town</span>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Home Decor Mall</p>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Welcome Back</h2>
            <p className="text-slate-400 text-sm font-semibold">Sign in to access your HR portal</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 ml-1 uppercase tracking-wider">Employee ID <span className="text-red-400">*</span></label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                  <UserIcon className="w-4.5 h-4.5" style={{ width: "1.1rem", height: "1.1rem" }} />
                </div>
                <input
                  type="text"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 placeholder:text-slate-300 placeholder:font-normal focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all outline-none"
                  placeholder="e.g. PMMPL-7"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 ml-1 uppercase tracking-wider">Password <span className="text-red-400">*</span></label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                  <Lock className="w-4.5 h-4.5" style={{ width: "1.1rem", height: "1.1rem" }} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-14 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 placeholder:text-slate-300 placeholder:font-normal focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all outline-none"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl">
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <p className="text-red-600 text-xs font-bold leading-relaxed">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 text-white font-black text-sm rounded-2xl transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed shadow-xl active:scale-[0.98]"
              style={{ background: "linear-gradient(135deg, #1e3a8a, #1d4ed8)", boxShadow: "0 8px 24px rgba(30,64,175,0.35)" }}
            >
              {isLoading ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Signing In...</>
              ) : (
                <><LogIn className="w-5 h-5" /> Sign In to Portal</>
              )}
            </button>
          </form>

          {/* Brand strip */}
          <div className="mt-10 pt-6 border-t border-slate-100 text-center space-y-1">
            <div className="flex items-baseline justify-center gap-0">
              <span className="text-sm font-black" style={{ color: "#1d4ed8" }}>P</span>
              <span className="text-sm font-black" style={{ color: "#ea580c" }}>O</span>
              <span className="text-sm font-black" style={{ color: "#1d4ed8" }}>S</span>
              <span className="text-sm font-black" style={{ color: "#d97706" }}>S</span>
              <span className="text-sm font-black" style={{ color: "#1d4ed8" }}>H</span>
              <span className="text-sm font-black italic ml-1" style={{ color: "#7c3aed", fontFamily: "'Georgia', serif" }}>Town</span>
              <span className="text-[10px] font-bold text-slate-400 ml-2 uppercase tracking-wider">· By Granite World</span>
            </div>
            <p className="text-[10px] text-slate-300 font-semibold uppercase tracking-widest">Employee Portal Secure Access</p>
          </div>
        </div>
      </div>
    </div>
  );
};
