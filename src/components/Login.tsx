import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { LogIn, User as UserIcon, Lock, Loader2, Eye, EyeOff, Shield, Users, TrendingUp, Clock, AlertCircle } from "lucide-react";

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
    { icon: <Users className="w-4 h-4" />, text: "Profile Management" },
    { icon: <Clock className="w-4 h-4" />, text: "Attendance Tracker" },
    { icon: <TrendingUp className="w-4 h-4" />, text: "Digital Salary Slips" },
    { icon: <Shield className="w-4 h-4" />, text: "Secure Access" },
  ];

  return (
    <div className="min-h-screen flex bg-pink-50/30">

      {/* ── Left Panel (hidden on mobile) ── */}
      <div className="hidden lg:flex lg:w-[50%] bg-gradient-to-br from-pink-600 via-rose-500 to-pink-500 flex-col justify-between p-16 relative overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-[-80px] right-[-80px] w-[400px] h-[400px] bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-[-60px] left-[-60px] w-[300px] h-[300px] bg-white/10 rounded-full blur-3xl" />

        {/* Logo / Brand */}
        <div className="relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shrink-0 shadow-2xl shadow-pink-900/20">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-white font-black text-3xl leading-none tracking-tight">Hr Application PT</h1>
              <p className="text-pink-100 text-[10px] font-bold uppercase tracking-widest mt-1"></p>
            </div>
          </div>
        </div>

        {/* Center content */}
        <div className="relative z-10 flex-1 flex flex-col justify-center">
          <h2 className="text-5xl font-black text-white leading-tight mb-6">
            Simplified<br />
            <span className="text-pink-200">HR Solutions</span><br />
            For You
          </h2>
          <p className="text-pink-100 text-base font-medium leading-relaxed mb-12 max-w-sm">
            Everything you need for attendance, leave management, and digital salary records in one elegant portal.
          </p>

          {/* Feature pills */}
          <div className="grid grid-cols-2 gap-4">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-3 bg-white/10 backdrop-blur-md rounded-3xl px-5 py-4 border border-white/10 hover:bg-white/20 transition-all">
                <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center text-white shrink-0">
                  {f.icon}
                </div>
                <span className="text-white text-xs font-bold">{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-pink-200/60 text-[11px] font-bold">© 2026 Management System</p>
        </div>
      </div>

      {/* ── Right Panel (login form) ── */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 sm:p-12 bg-white">

        {/* Mobile brand */}
        <div className="lg:hidden flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-pink-600 rounded-2xl flex items-center justify-center shadow-lg shadow-pink-200">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <h2 className="font-black text-slate-900 text-xl">Hr Application PT</h2>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-10">
            <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Login</h2>
            <p className="text-slate-400 text-sm font-semibold">Enter your credentials to access your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 ml-1">Employee ID</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-pink-500 transition-colors">
                  <UserIcon className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-3xl text-sm font-bold text-slate-900 placeholder:text-slate-300 placeholder:font-normal focus:border-pink-500 focus:bg-white focus:ring-4 focus:ring-pink-50 transition-all outline-none"
                  placeholder="e.g. EMP-101"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 ml-1">Password</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-pink-500 transition-colors">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-14 py-4 bg-slate-50 border border-slate-200 rounded-3xl text-sm font-bold text-slate-900 placeholder:text-slate-300 placeholder:font-normal focus:border-pink-500 focus:bg-white focus:ring-4 focus:ring-pink-50 transition-all outline-none"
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
              <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl animate-in fade-in slide-in-from-top-2">
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <p className="text-red-600 text-xs font-bold leading-relaxed">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-pink-600 hover:bg-pink-700 active:scale-[0.98] text-white font-bold text-sm rounded-3xl shadow-xl shadow-pink-100 transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed mt-4"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign In
                </>
              )}
            </button>
          </form>

          <p className="text-center text-[10px] text-slate-300 font-bold mt-12 uppercase tracking-widest">
            Employee Portal Secure Access
          </p>
        </div>
      </div>
    </div>
  );
};
