import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { PunchMissFms, LeaveFms, HolidayWorkingFms } from "../types";
import {
  Clock, Calendar, Briefcase, Users,
  Loader2, CheckCircle, AlertCircle,
  FileText, RefreshCw, MapPin, CreditCard, Bell, ChevronRight, Activity
} from "lucide-react";
import { cn } from "../lib/utils";
import { formatDistanceToNow } from "date-fns";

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

  const isAdmin = user?.role === "Admin" || user?.role === "HOD";

  const fetchData = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const empId = isAdmin ? undefined : user.employeeId;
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

  // Calculations for pending actions
  const pendingLeaves = leaveData.filter(d => d.status2 === "Pending").length;
  const pendingPunchMiss = punchMissData.filter(d => d.status === "Pending").length;
  const pendingOutside = outsideData.filter(d => d.status === "Pending").length;
  const pendingHoliday = holidayData.filter(d => d.status3 === "Pending").length;
  
  const totalPending = pendingLeaves + pendingPunchMiss + pendingOutside + pendingHoliday;

  // Unified Activity Feed
  const activityFeed = useMemo(() => {
    const allItems = [
      ...leaveData.map(d => ({ ...d, type: 'Leave', status: d.status2, icon: Calendar, color: 'text-blue-500', bg: 'bg-blue-100', desc: `Requested leave for ${d.noOfDays} day(s)` })),
      ...punchMissData.map(d => ({ ...d, type: 'Punch Miss', status: d.status, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-100', desc: `Missed punch on ${d.date}` })),
      ...outsideData.map(d => ({ ...d, type: 'Outside Duty', status: d.status, icon: MapPin, color: 'text-indigo-500', bg: 'bg-indigo-100', desc: `Duty at ${d.what || 'location'}` })),
      ...holidayData.map(d => ({ ...d, type: 'Work From Home', status: d.status3, icon: Briefcase, color: 'text-violet-500', bg: 'bg-violet-100', desc: `Requested WFH from ${d.workingDateFrom}` }))
    ];

    return allItems
      .filter(d => d.timestamp)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10);
  }, [leaveData, punchMissData, outsideData, holidayData]);

  // Stats Grid
  const stats = [
    { label: "Pending Approvals", value: totalPending, icon: AlertCircle, color: "bg-gradient-to-br from-amber-400 to-orange-500", highlight: totalPending > 0 },
    { label: "Leaves Today", value: leaveData.filter(d => d.status2 === "Work Done" && new Date(d.dateRequestedFrom).toDateString() === new Date().toDateString()).length, icon: Calendar, color: "bg-gradient-to-br from-blue-500 to-indigo-600" },
    { label: "Outside Duties", value: outsideData.filter(d => d.status === "Work Done").length, icon: MapPin, color: "bg-gradient-to-br from-indigo-500 to-purple-600" },
    { label: "Punch Misses", value: punchMissData.filter(d => d.status === "Pending").length, icon: Clock, color: "bg-gradient-to-br from-rose-400 to-red-500" },
  ];

  const StatusIndicator = ({ status }: { status: string }) => {
    const s = status || "Pending";
    return (
      <div className="flex items-center gap-1.5">
        <span className={cn(
          "w-2 h-2 rounded-full",
          s === "Work Done" ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" :
          s === "Rejected" ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" :
          "bg-amber-500 animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.5)]"
        )} />
        <span className={cn(
          "text-[10px] font-black uppercase tracking-wider",
          s === "Work Done" ? "text-emerald-700" :
          s === "Rejected" ? "text-red-700" :
          "text-amber-700"
        )}>
          {s === "Work Done" ? "Approved" : s}
        </span>
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto">
      
      {/* Action Center Banner */}
      {(totalPending > 0 && isAdmin) && (
        <div className="bg-gradient-to-r from-amber-500 to-orange-600 p-4 rounded-2xl shadow-lg shadow-orange-500/20 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in slide-in-from-top-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
              <Bell className="w-5 h-5 text-white animate-bounce" />
            </div>
            <div>
              <h3 className="font-bold">Action Required</h3>
              <p className="text-sm text-orange-50 font-medium">
                You have {totalPending} pending request{totalPending > 1 ? 's' : ''} across all modules waiting for your approval.
              </p>
            </div>
          </div>
          <button 
            onClick={() => onNavigate("hr-approvals")}
            className="px-5 py-2.5 bg-white text-orange-600 font-bold rounded-xl text-sm shadow-sm hover:bg-orange-50 transition-colors whitespace-nowrap active:scale-95"
          >
            Review Approvals
          </button>
        </div>
      )}

      {/* Welcome Header */}
      <div className="relative bg-white p-8 rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden group transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Dashboard Overview</h1>
            <p className="text-slate-500 font-medium flex items-center gap-2">
              Welcome back, <span className="font-bold text-slate-700">{user?.name}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
              <span className="font-bold text-blue-600 px-2.5 py-0.5 rounded-md bg-blue-50 text-xs uppercase tracking-wider">{user?.role}</span>
            </p>
          </div>
          <button onClick={fetchData} className="w-fit px-4 py-2.5 bg-slate-50 text-slate-600 rounded-xl hover:bg-slate-100 transition-all flex items-center gap-2 font-bold text-sm border border-slate-200 shadow-sm active:scale-95">
            <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
            Refresh Data
          </button>
        </div>
        
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-blue-50 to-indigo-50/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 group-hover:translate-x-1/4 transition-transform duration-1000 ease-out pointer-events-none" />
      </div>

      {/* Premium Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className={cn(
            "bg-white p-6 rounded-3xl border shadow-sm transition-all duration-300 hover:shadow-xl relative overflow-hidden group cursor-default",
            stat.highlight ? "border-amber-200" : "border-slate-100"
          )}>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <div className={cn("p-3.5 rounded-2xl text-white shadow-lg transition-transform group-hover:scale-110", stat.color)}>
                  <stat.icon className="w-6 h-6" />
                </div>
                {stat.highlight && (
                  <span className="flex h-3 w-3 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
                  </span>
                )}
              </div>
              <div>
                <p className="text-4xl font-black text-slate-900 tracking-tight">{stat.value}</p>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">{stat.label}</p>
              </div>
            </div>
            
            {/* Hover gradient effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-slate-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Unified Activity Feed */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col h-full">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <Activity className="w-5 h-5 text-slate-700" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">Recent Activity</h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">Live feed of all requests and updates</p>
                </div>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[500px] custom-scrollbar bg-slate-50/50">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center h-48 space-y-4">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                  <p className="text-sm font-medium text-slate-500">Loading activity feed...</p>
                </div>
              ) : activityFeed.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-center">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm">
                    <CheckCircle className="w-8 h-8 text-slate-300" />
                  </div>
                  <p className="text-slate-500 font-bold">You're all caught up!</p>
                  <p className="text-xs text-slate-400 font-medium mt-1">No recent activity to show.</p>
                </div>
              ) : (
                <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
                  {activityFeed.map((item, idx) => (
                    <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      
                      {/* Timeline Icon */}
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 transition-transform group-hover:scale-110">
                        <div className={cn("w-full h-full rounded-full flex items-center justify-center", item.bg)}>
                          <item.icon className={cn("w-4 h-4", item.color)} />
                        </div>
                      </div>
                      
                      {/* Card */}
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-4 rounded-2xl border border-slate-100 shadow-sm transition-all hover:shadow-md hover:border-slate-200">
                        <div className="flex items-center justify-between mb-2">
                          <span className={cn("px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-wider", item.bg, item.color)}>
                            {item.type}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400">
                            {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                          </span>
                        </div>
                        
                        <div className="mb-3">
                          <p className="text-sm font-bold text-slate-900">{item.nameOfEmployee}</p>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2">{item.desc}</p>
                        </div>
                        
                        <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                          <StatusIndicator status={item.status} />
                          <button onClick={() => onNavigate(item.type.toLowerCase().replace(' ', '-'))} className="text-[10px] font-bold text-blue-500 hover:text-blue-700 flex items-center group-hover:translate-x-1 transition-transform">
                            View Details <ChevronRight className="w-3 h-3 ml-0.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Links / Actions */}
        <div className="space-y-6">
          <div className="p-8 rounded-3xl text-white shadow-xl shadow-blue-500/20 flex flex-col items-center text-center relative overflow-hidden group"
            style={{ background: "linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)" }}>
            <div className="relative z-10 w-full">
              <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform duration-500 border border-white/20 shadow-inner">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-black mb-2 tracking-tight">Need Leave?</h3>
              <p className="text-blue-100 text-sm font-medium mb-8 leading-relaxed px-4">Apply for leave easily and track your approval status in real-time.</p>
              <button onClick={() => onNavigate("leave")} className="w-full py-3.5 bg-white text-blue-700 font-black rounded-xl shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:bg-blue-50 active:scale-95 transition-all text-sm uppercase tracking-wider">
                Apply Now
              </button>
            </div>
            
            {/* Dynamic background effects */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl mix-blend-overlay group-hover:scale-150 transition-transform duration-1000" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-400/20 rounded-full -ml-10 -mb-10 blur-2xl mix-blend-overlay group-hover:scale-150 transition-transform duration-700" />
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-1 h-4 bg-blue-500 rounded-full"></div>
              <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">Quick Actions</h4>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { id: "punch-miss",         label: "Punch Miss",    icon: Clock },
                { id: "outside-attendance", label: "Outside Duty",  icon: MapPin },
                { id: "attendance",         label: "My Attendance", icon: Users },
                ...(user?.role !== "Staf" ? [{ id: "salary", label: "Salary Slips", icon: CreditCard }] : []),
              ].map(link => (
                <button key={link.id} onClick={() => onNavigate(link.id)} className="flex flex-col items-center gap-3 p-5 bg-slate-50/80 rounded-2xl hover:bg-blue-50 hover:shadow-md group transition-all border border-transparent hover:border-blue-100 active:scale-95">
                  <div className="p-2.5 rounded-xl bg-white shadow-sm text-slate-400 group-hover:text-blue-600 group-hover:scale-110 transition-all">
                    <link.icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-600 group-hover:text-blue-700 text-center leading-tight">{link.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
