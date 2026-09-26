import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { LogIn, User as UserIcon, Lock, Loader2, Eye, EyeOff, Users, TrendingUp, Clock, AlertCircle, Home } from "lucide-react";

const features = [
  { icon: Users, text: "Employee Management", tint: "#2563eb", bg: "#eff6ff" },
  { icon: Clock, text: "Attendance Tracker", tint: "#ea580c", bg: "#fff7ed" },
  { icon: TrendingUp, text: "Digital Salary Slips", tint: "#059669", bg: "#ecfdf5" },
  { icon: Home, text: "Home Decor Excellence", tint: "#9333ea", bg: "#faf5ff" },
];

const Brand = () => (
  <div className="flex items-baseline leading-none">
    <span className="text-xl font-black" style={{ color: "#2563eb" }}>P</span>
    <span className="text-xl font-black" style={{ color: "#f97316" }}>O</span>
    <span className="text-xl font-black" style={{ color: "#2563eb" }}>S</span>
    <span className="text-xl font-black" style={{ color: "#f59e0b" }}>S</span>
    <span className="text-xl font-black" style={{ color: "#2563eb" }}>H</span>
    <span className="text-lg font-black italic ml-1.5" style={{ color: "#9333ea", fontFamily: "'Georgia', serif" }}>Town</span>
  </div>
);

const BrandLockup = () => (
  <div className="flex items-center gap-3">
    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-md shadow-blue-200"
      style={{ background: "linear-gradient(135deg, #3b82f6, #6366f1)", border: "1px solid rgba(255,255,255,0.5)" }}>
      <span className="text-lg font-black" style={{ color: "#fde68a" }}>P</span>
    </div>
    <div>
      <Brand />
      <p className="text-[9px] font-bold uppercase tracking-[0.18em] mt-1 text-slate-400">Home Decor Mall</p>
    </div>
  </div>
);

const inputCls =
  "w-full h-11 pl-11 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 placeholder:font-normal hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 transition-all outline-none";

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

  return (
    <div className="min-h-screen flex bg-white">

      {/* ── Left Panel ── */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[54%] flex-col justify-between px-12 xl:px-16 py-10 relative overflow-hidden"
        style={{ background: "linear-gradient(155deg, #eef4ff 0%, #f3f1ff 50%, #fff5ee 100%)" }}>

        {/* Soft blobs + dot grid */}
        <div className="absolute -top-24 -right-20 w-[380px] h-[380px] rounded-full blur-3xl opacity-50 pointer-events-none"
          style={{ background: "radial-gradient(circle, #bfdbfe, transparent 70%)" }} />
        <div className="absolute -bottom-24 -left-16 w-[340px] h-[340px] rounded-full blur-3xl opacity-50 pointer-events-none"
          style={{ background: "radial-gradient(circle, #fed7aa, transparent 70%)" }} />
        <div className="absolute inset-0 pointer-events-none opacity-40"
          style={{ backgroundImage: "radial-gradient(#c7d2fe 1px, transparent 1px)", backgroundSize: "22px 22px" }} />

        {/* Top: Logo */}
        <div className="relative z-10">
          <div className="inline-flex pl-2.5 pr-5 py-2.5 rounded-2xl bg-white/80 backdrop-blur border border-white shadow-sm">
            <BrandLockup />
          </div>
        </div>

        {/* Center: Headline + features */}
        <div className="relative z-10 py-10 max-w-xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-blue-100 text-blue-600 text-[11px] font-semibold uppercase tracking-wider shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Employee Portal
          </span>
          <h2 className="mt-5 text-4xl xl:text-[44px] font-extrabold text-slate-900 leading-[1.15] tracking-tight">
            Smart HR{" "}
            <span className="bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(90deg, #f97316, #f59e0b)" }}>Solutions</span>
            <br />
            <span className="text-blue-600">for your team</span>
          </h2>
          <p className="mt-4 text-slate-500 text-[15px] leading-relaxed max-w-md">
            Manage attendance, leaves, salary slips and employee onboarding — all in one simple portal built for POSSH Town.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-3">
            {features.map(({ icon: Icon, text, tint, bg }) => (
              <div key={text} className="flex items-center gap-3 rounded-xl px-3.5 py-3 bg-white/80 backdrop-blur border border-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: bg, color: tint }}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-slate-700 text-[13px] font-semibold">{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <div className="relative z-10 flex items-center justify-between text-[11px] text-slate-400 font-medium">
          <span className="font-semibold uppercase tracking-widest">By Granite World</span>
          <span>© 2026 POSSH Town HR Portal</span>
        </div>
      </div>

      {/* ── Right Panel (login form) ── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 sm:px-12"
        style={{ background: "linear-gradient(180deg, #ffffff 0%, #f8faff 100%)" }}>

        <div className="w-full max-w-[380px]">
          {/* Mobile brand */}
          <div className="lg:hidden mb-8">
            <BrandLockup />
          </div>

          <div className="mb-7">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Welcome back</h2>
            <p className="mt-1.5 text-slate-500 text-sm">Sign in with your employee ID to continue.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="employeeId" className="block text-[13px] font-semibold text-slate-700">
                Employee ID <span className="text-red-400">*</span>
              </label>
              <div className="relative group">
                <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none" />
                <input
                  id="employeeId"
                  type="text"
                  autoComplete="username"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className={`${inputCls} pr-4`}
                  placeholder="e.g. PMMPL-7"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-[13px] font-semibold text-slate-700">
                Password <span className="text-red-400">*</span>
              </label>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputCls} pr-11`}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 px-3.5 py-3 bg-red-50 border border-red-100 rounded-xl">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <p className="text-red-600 text-[13px] font-medium leading-snug">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 !mt-6 text-white font-semibold text-sm rounded-xl transition-all flex items-center justify-center gap-2 hover:brightness-110 disabled:opacity-70 disabled:cursor-not-allowed active:scale-[0.99]"
              style={{ background: "linear-gradient(135deg, #2563eb, #4f46e5)", boxShadow: "0 6px 16px rgba(37,99,235,0.25)" }}
            >
              {isLoading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</>
              ) : (
                <><LogIn className="w-4 h-4" /> Sign in</>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-10 pt-5 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <Lock className="w-3 h-3" />
            <span>Secure access · POSSH Town by Granite World</span>
          </div>
        </div>
      </div>
    </div>
  );
};
