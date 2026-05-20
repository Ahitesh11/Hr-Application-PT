import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { PunchMissFms, LeaveFms, HolidayWorkingFms } from "../types";
import {
  Clock, Calendar, Briefcase, Users, TrendingUp,
  Loader2, ArrowUpRight,
  FileText, RefreshCw, MapPin, CreditCard
} from "lucide-react";
import { cn } from "../lib/utils";

interface DashboardHomeProps {
  onNavigate: (tab: string) => void;
}

export const DashboardHome = ({ onNavigate }: DashboardHomeProps) => {
  const { user } = useAuth();
  const [punchMissData, setPunchMissData] = useState<PunchMissFms[]>([]);
  const [leaveData, setLeaveData] = useState<LeaveFms[]>([]);
  const [holidayData, setHolidayData] = useState<HolidayWorkingFms[]>([]);
  const [outsideData, setOutsideData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const empId = user.role === "Admin" ? undefined : user.employeeId;
      const [pm, lv, hw, oa] = await Promise.all([
        api.getPunchMiss(empId),
        api.getLeaves(empId),
        api.getHolidayWorking(empId),
        api.getOutsideAttendance(empId)
      ]);

      setPunchMissData((pm || []).filter(d => d.timestamp));
      setLeaveData((lv || []).filter(d => d.timestamp));
      setHolidayData((hw || []).filter(d => d.timestamp));
      setOutsideData((oa || []).filter(d => d.timestamp));
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [user]);

  const stats = [
    { label: "Approved Leaves",  value: leaveData.filter(d => d.status2 === "Work Done").length,    icon: Calendar,  color: "bg-blue-700" },
    { label: "Outside Duty",     value: outsideData.filter(d => d.status === "Work Done").length,    icon: MapPin,    color: "bg-indigo-600" },
    { label: "Punch Miss",       value: punchMissData.filter(d => d.status === "Work Done").length,  icon: Clock,     color: "bg-blue-500" },
    { label: "Holiday Work",     value: holidayData.filter(d => d.status3 === "Work Done").length,   icon: Briefcase, color: "bg-violet-600" },
  ];

  const StatusBadge = ({ status }: { status: string }) => {
    const s = status || "Pending";
    const cfg =
      s === "Work Done" ? { bg: "bg-blue-50", text: "text-blue-700", label: "Approved" } :
      s === "Rejected"  ? { bg: "bg-red-50",  text: "text-red-700",  label: "Rejected" } :
                          { bg: "bg-amber-50", text: "text-amber-700", label: "Pending" };
    return (
      <span className={cn("px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider", cfg.bg, cfg.text)}>
        {cfg.label}
      </span>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Welcome Header */}
      <div className="relative bg-white p-8 rounded-3xl border border-blue-100 shadow-sm overflow-hidden group transition-all hover:shadow-md">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-black text-slate-900">Welcome, {user?.name}!</h1>
            <p className="text-slate-500 font-medium">
              Check your attendance, leaves, and duty records. Your role: <span className="font-bold text-blue-600">{user?.role}</span>
            </p>
          </div>
          <button onClick={fetchData} className="w-fit p-3 bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-100 transition-all flex items-center gap-2 font-bold text-sm">
            <RefreshCw className={cn("w-5 h-5", isLoading && "animate-spin")} />
            Sync Data
          </button>
        </div>
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-blue-50/50 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-700" />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-lg transition-all group cursor-default">
            <div className="flex items-center justify-between mb-4">
              <div className={cn("p-3 rounded-2xl text-white shadow-lg shadow-blue-100 group-hover:scale-110 transition-transform", stat.color)}>
                <stat.icon className="w-6 h-6" />
              </div>
              <ArrowUpRight className="w-5 h-5 text-slate-300 group-hover:text-blue-400 transition-colors" />
            </div>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest mb-1">{stat.label}</p>
            <p className="text-3xl font-black text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
            <div className="p-6 border-b border-blue-50 bg-blue-50/20 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl shadow-lg shadow-blue-100" style={{ background: "linear-gradient(135deg, #1e3a8a, #1d4ed8)" }}>
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-black text-slate-900">Recent Leave Requests</h3>
              </div>
              <button onClick={() => onNavigate("leave")} className="text-xs font-bold text-blue-600 hover:underline">View All</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50/50">
                  <tr>
                    <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Employee</th>
                    <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Duration</th>
                    <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {isLoading ? (
                    <tr><td colSpan={3} className="px-6 py-10 text-center"><Loader2 className="w-6 h-6 animate-spin text-blue-500 mx-auto" /></td></tr>
                  ) : leaveData.slice(0, 5).map((item, idx) => (
                    <tr key={idx} className="hover:bg-blue-50/20 transition-colors">
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-slate-800">{item.nameOfEmployee}</p>
                        <p className="text-[10px] text-slate-400 font-bold">{item.employeeIdCode}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-xs font-bold text-slate-600">{item.dateRequestedFrom} → {item.dateRequestedTo}</p>
                        <p className="text-[10px] text-blue-500 font-bold">{item.noOfDays} Day(s)</p>
                      </td>
                      <td className="px-6 py-4 text-center"><StatusBadge status={item.status2} /></td>
                    </tr>
                  ))}
                  {!isLoading && leaveData.length === 0 && (
                    <tr><td colSpan={3} className="px-6 py-10 text-center text-slate-400 text-sm font-bold">No recent requests</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Quick Links / Actions */}
        <div className="space-y-6">
          <div className="p-8 rounded-3xl text-white shadow-xl shadow-blue-100 flex flex-col items-center text-center relative overflow-hidden group"
            style={{ background: "linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 50%, #4f46e5 100%)" }}>
            <div className="relative z-10">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform">
                <FileText className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black mb-2">Need Leave?</h3>
              <p className="text-blue-100 text-sm font-medium mb-6 leading-relaxed">Apply for leave easily and track your approval status in real-time.</p>
              <button onClick={() => onNavigate("leave")} className="w-full py-3 bg-white text-blue-700 font-bold rounded-xl shadow-lg shadow-blue-900/10 hover:bg-blue-50 active:scale-95 transition-all text-sm">
                Apply Now
              </button>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-2xl" />
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Quick Actions</h4>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: "punch-miss",         label: "Punch Miss",    icon: Clock },
                { id: "outside-attendance", label: "Outside Duty",  icon: MapPin },
                { id: "attendance",         label: "My Attendance", icon: Users },
                { id: "salary",             label: "Salary Slips",  icon: CreditCard },
              ].map(link => (
                <button key={link.id} onClick={() => onNavigate(link.id)} className="flex flex-col items-center gap-2 p-4 bg-slate-50 rounded-2xl hover:bg-blue-50 group transition-all border border-transparent hover:border-blue-100">
                  <link.icon className="w-5 h-5 text-slate-400 group-hover:text-blue-600 transition-colors" />
                  <span className="text-[10px] font-bold text-slate-500 group-hover:text-blue-700">{link.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
