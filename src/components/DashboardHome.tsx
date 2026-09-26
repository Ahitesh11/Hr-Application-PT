import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { PunchMissFms, LeaveFms, HolidayWorkingFms } from "../types";
import {
  Clock, Calendar, Briefcase, Users,
  CheckCircle, AlertCircle,
  FileText, RefreshCw, MapPin, CreditCard, Bell, ChevronRight, Activity,
  Sunrise, Sun, Moon, Search, X, TrendingUp, History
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
  const [activityFilter, setActivityFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [searchTerm, setSearchTerm] = useState("");

  const isAdmin = user?.role === "Admin" || user?.role === "HOD";

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: "Good Morning", icon: Sunrise };
    if (hour < 17) return { text: "Good Afternoon", icon: Sun };
    return { text: "Good Evening", icon: Moon };
  }, []);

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
  
  // Admin: count exactly what the All Approvals page lists, so the dashboard, sidebar and approvals page agree
  const approvalsPending =
    leaveData.filter(d => !d.actual2).length +
    punchMissData.filter(d => d.planned && !d.actual).length +
    holidayData.filter(d => !d.actual2).length +
    outsideData.filter(d => d.status === "Pending").length;

  const totalPending = user?.role === "Admin"
    ? approvalsPending
    : pendingLeaves + pendingPunchMiss + pendingOutside + pendingHoliday;

  // Unified Activity Feed (full, unsliced)
  const allActivityItems = useMemo(() => {
    const allItems = [
      ...leaveData.map(d => ({ ...d, type: 'Leave', status: d.status2, icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-50', desc: `Requested leave for ${d.noOfDays} day(s)` })),
      ...punchMissData.map(d => ({ ...d, type: 'Punch Miss', status: d.status, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', desc: `Missed punch on ${d.date}` })),
      ...outsideData.map(d => ({ ...d, type: 'Outside Duty', status: d.status, icon: MapPin, color: 'text-indigo-600', bg: 'bg-indigo-50', desc: `Duty at ${d.what || 'location'}` })),
      ...holidayData.map(d => ({ ...d, type: 'Work From Home', status: d.status3, icon: Briefcase, color: 'text-violet-600', bg: 'bg-violet-50', desc: `Requested WFH from ${d.workingDateFrom}` }))
    ];

    return allItems
      .filter(d => d.timestamp)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [leaveData, punchMissData, outsideData, holidayData]);

  const activityCounts = useMemo(() => ({
    all: allActivityItems.length,
    pending: allActivityItems.filter(d => (d.status || "Pending") === "Pending").length,
    approved: allActivityItems.filter(d => d.status === "Work Done").length,
    rejected: allActivityItems.filter(d => d.status === "Rejected").length,
  }), [allActivityItems]);

  const activityFeed = useMemo(() => {
    return allActivityItems
      .filter(d => {
        if (activityFilter === "pending") return (d.status || "Pending") === "Pending";
        if (activityFilter === "approved") return d.status === "Work Done";
        if (activityFilter === "rejected") return d.status === "Rejected";
        return true;
      })
      .filter(d => d.nameOfEmployee?.toLowerCase().includes(searchTerm.trim().toLowerCase()))
      .slice(0, 12);
  }, [allActivityItems, activityFilter, searchTerm]);

  // Last 7 days activity trend
  const weeklyTrend = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      d.setHours(0, 0, 0, 0);
      return d;
    });
    const counts = days.map(day => {
      const next = new Date(day);
      next.setDate(next.getDate() + 1);
      const count = allActivityItems.filter(item => {
        const t = new Date(item.timestamp).getTime();
        return t >= day.getTime() && t < next.getTime();
      }).length;
      return { label: day.toLocaleDateString(undefined, { weekday: 'short' }), date: day, count };
    });
    const max = Math.max(1, ...counts.map(c => c.count));
    return { counts, max, total: counts.reduce((s, c) => s + c.count, 0) };
  }, [allActivityItems]);

  // Stats Grid (tints match the login page palette)
  const stats = [
    { label: "Pending Approvals", value: totalPending, icon: AlertCircle, tint: "#ea580c", bg: "#fff7ed", highlight: totalPending > 0, link: isAdmin ? "hr-approvals" : "leave" },
    { label: "Leaves Today", value: leaveData.filter(d => d.status2 === "Work Done" && new Date(d.dateRequestedFrom).toDateString() === new Date().toDateString()).length, icon: Calendar, tint: "#2563eb", bg: "#eff6ff", link: "leave" },
    { label: "Outside Duties", value: outsideData.filter(d => d.status === "Work Done").length, icon: MapPin, tint: "#9333ea", bg: "#faf5ff", link: "outside-attendance" },
    { label: "Punch Misses", value: punchMissData.filter(d => d.status === "Pending").length, icon: Clock, tint: "#e11d48", bg: "#fff1f2", link: "punch-miss" },
  ];

  // Activity type -> sidebar tab id
  const typeToTab: Record<string, string> = {
    "Leave": "leave",
    "Punch Miss": "punch-miss",
    "Outside Duty": "outside-attendance",
    "Work From Home": "holiday",
  };

  const statusBreakdown = [
    { label: "Approved", value: activityCounts.approved, color: "#10b981" },
    { label: "Pending", value: activityCounts.pending, color: "#f59e0b" },
    { label: "Rejected", value: activityCounts.rejected, color: "#f43f5e" },
  ];

  const StatusIndicator = ({ status }: { status: string }) => {
    const s = status || "Pending";
    return (
      <span className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap",
        s === "Work Done" ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
        s === "Rejected" ? "bg-rose-50 text-rose-700 border-rose-100" :
        "bg-amber-50 text-amber-700 border-amber-100"
      )}>
        <span className={cn(
          "w-1.5 h-1.5 rounded-full",
          s === "Work Done" ? "bg-emerald-500" : s === "Rejected" ? "bg-rose-500" : "bg-amber-500"
        )} />
        {s === "Work Done" ? "Approved" : s}
      </span>
    );
  };

  const cardCls = "bg-white rounded-2xl border border-[#e8edf7] shadow-[0_1px_3px_rgba(15,23,42,0.04)]";

  return (
    <div className="space-y-5 max-w-7xl mx-auto">

      {/* ── Welcome hero (login palette) ── */}
      <div className="relative rounded-2xl overflow-hidden border border-[#e6ebf7]"
        style={{ background: "linear-gradient(120deg, #eef4ff 0%, #f3f1ff 55%, #fff5ee 100%)" }}>
        <div className="absolute inset-0 pointer-events-none opacity-40"
          style={{ backgroundImage: "radial-gradient(#c7d2fe 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
        <div className="absolute -top-20 -right-10 w-72 h-72 rounded-full blur-3xl opacity-50 pointer-events-none"
          style={{ background: "radial-gradient(circle, #fed7aa, transparent 70%)" }} />

        <div className="relative px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/90 border border-white shadow-sm flex items-center justify-center shrink-0">
              <greeting.icon className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                {greeting.text}, <span className="text-blue-600">{user?.name?.split(" ")[0]}</span>
              </h1>
              <p className="mt-1 text-sm text-slate-500 flex items-center gap-2 flex-wrap">
                Here's what's happening in your workspace today
                <span className="px-2 py-0.5 rounded-full bg-white border border-blue-100 text-blue-600 text-[10px] font-semibold uppercase tracking-wider">{user?.role}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {totalPending > 0 && isAdmin && (
              <button onClick={() => onNavigate("hr-approvals")}
                className="h-10 px-4 inline-flex items-center gap-2 rounded-xl bg-white border border-orange-200 text-orange-600 text-sm font-semibold shadow-sm hover:bg-orange-50 transition-colors">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500" />
                </span>
                {totalPending} pending · Review
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
            <button onClick={fetchData}
              className="h-10 px-4 inline-flex items-center gap-2 rounded-xl bg-white/90 border border-white text-slate-600 text-sm font-semibold shadow-sm hover:bg-white transition-colors">
              <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className={cn(cardCls, "p-4 animate-pulse flex items-center gap-4")}>
              <div className="w-11 h-11 rounded-xl bg-slate-100" />
              <div className="space-y-2">
                <div className="h-3 w-24 bg-slate-100 rounded" />
                <div className="h-6 w-10 bg-slate-100 rounded" />
              </div>
            </div>
          ))
        ) : stats.map((stat) => (
          <button key={stat.label} onClick={() => onNavigate(stat.link)}
            className={cn(
              cardCls,
              "p-4 text-left flex items-center gap-4 group hover:shadow-md hover:-translate-y-0.5 transition-all",
              stat.highlight && "ring-1 ring-orange-200"
            )}>
            <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
              style={{ background: stat.bg, color: stat.tint }}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium text-slate-500 truncate">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-900 leading-tight">{stat.value}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 group-hover:translate-x-0.5 transition-all" />
          </button>
        ))}
      </div>

      {/* ── Weekly trend + status breakdown ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className={cn(cardCls, "p-5 lg:col-span-2")}>
          <div className="flex items-center justify-between mb-5 gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "#eff6ff", color: "#2563eb" }}>
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-[15px] font-bold text-slate-900">Weekly Activity</h3>
                <p className="text-xs text-slate-500">Requests submitted in the last 7 days</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-slate-900 leading-none">{weeklyTrend.total}</p>
              <p className="text-[11px] text-slate-400 mt-1">this week</p>
            </div>
          </div>
          {isLoading ? (
            <div className="h-32 bg-slate-50 rounded-xl animate-pulse" />
          ) : (
            <div className="flex items-end justify-between gap-2 md:gap-4 h-32">
              {weeklyTrend.counts.map((d, idx) => {
                const isToday = idx === weeklyTrend.counts.length - 1;
                const heightPct = Math.max(5, (d.count / weeklyTrend.max) * 100);
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group/bar relative">
                    <span className="text-[11px] font-semibold text-slate-600">{d.count > 0 ? d.count : ""}</span>
                    <div
                      className="w-full max-w-[44px] rounded-lg transition-all duration-500"
                      style={{
                        height: `${heightPct}%`,
                        background: isToday ? "linear-gradient(180deg, #6366f1, #2563eb)" : "linear-gradient(180deg, #dbe6ff, #c7d7fe)",
                      }}
                      title={`${d.label}: ${d.count} request${d.count === 1 ? "" : "s"}`}
                    />
                    <span className={cn("text-[11px] font-medium", isToday ? "text-blue-600 font-semibold" : "text-slate-400")}>
                      {d.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className={cn(cardCls, "p-5")}>
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "#ecfdf5", color: "#059669" }}>
              <CheckCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-[15px] font-bold text-slate-900">Request Status</h3>
              <p className="text-xs text-slate-500">{activityCounts.all} requests in total</p>
            </div>
          </div>
          {/* Stacked bar */}
          <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden flex">
            {statusBreakdown.map(s => (
              <div key={s.label} style={{ width: `${activityCounts.all ? (s.value / activityCounts.all) * 100 : 0}%`, background: s.color }} />
            ))}
          </div>
          <div className="mt-5 space-y-3">
            {statusBreakdown.map(s => (
              <div key={s.label} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
                  {s.label}
                </span>
                <span className="font-semibold text-slate-900">
                  {s.value}
                  <span className="ml-1.5 text-xs font-normal text-slate-400">
                    {activityCounts.all ? Math.round((s.value / activityCounts.all) * 100) : 0}%
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Activity feed + side cards ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        <div className={cn(cardCls, "lg:col-span-2 overflow-hidden flex flex-col")}>
          <div className="px-5 py-4 border-b border-slate-100 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "#f4f2ff", color: "#6366f1" }}>
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-slate-900">Recent Activity</h3>
                  <p className="text-xs text-slate-500">Latest requests across all modules</p>
                </div>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search employee..."
                  className="pl-9 pr-8 bg-slate-50 border border-slate-200 focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-400 focus:bg-white w-48 sm:w-60 transition-all"
                />
                {searchTerm && (
                  <button onClick={() => setSearchTerm("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {([
                { key: "all", label: "All", count: activityCounts.all },
                { key: "pending", label: "Pending", count: activityCounts.pending },
                { key: "approved", label: "Approved", count: activityCounts.approved },
                { key: "rejected", label: "Rejected", count: activityCounts.rejected },
              ] as const).map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActivityFilter(tab.key)}
                  className={cn(
                    "ui-chip inline-flex items-center gap-1.5 transition-all whitespace-nowrap border",
                    activityFilter === tab.key
                      ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                      : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                  )}
                >
                  {tab.label}
                  <span className={cn(
                    "px-1.5 rounded-md text-[10px]",
                    activityFilter === tab.key ? "bg-white/20" : "bg-slate-100 text-slate-500"
                  )}>{tab.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto overflow-y-auto max-h-[480px] custom-scrollbar">
            <table className="w-full text-left min-w-[640px]">
              <thead className="sticky top-0 z-10 ui-thead">
                <tr>
                  <th>Type</th>
                  <th>Employee</th>
                  <th>Details</th>
                  <th>When</th>
                  <th className="text-center">Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <tr key={idx} className="animate-pulse">
                      <td><div className="h-5 w-20 bg-slate-100 rounded-md" /></td>
                      <td><div className="h-3 w-24 bg-slate-100 rounded" /></td>
                      <td><div className="h-3 w-32 bg-slate-100 rounded" /></td>
                      <td><div className="h-3 w-16 bg-slate-100 rounded" /></td>
                      <td><div className="h-3 w-14 bg-slate-100 rounded mx-auto" /></td>
                      <td></td>
                    </tr>
                  ))
                ) : activityFeed.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center">
                      <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mb-3 mx-auto">
                        {searchTerm || activityFilter !== "all"
                          ? <Search className="w-6 h-6 text-slate-300" />
                          : <CheckCircle className="w-6 h-6 text-slate-300" />}
                      </div>
                      <p className="text-slate-600 font-semibold">
                        {searchTerm || activityFilter !== "all" ? "No matching activity" : "You're all caught up!"}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {searchTerm || activityFilter !== "all" ? "Try a different search or filter." : "No recent activity to show."}
                      </p>
                    </td>
                  </tr>
                ) : (
                  activityFeed.map((item, idx) => (
                    <tr key={idx} className="group">
                      <td>
                        <span className={cn("inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap", item.bg, item.color)}>
                          <item.icon className="w-3 h-3" />
                          {item.type}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[11px] font-bold shrink-0"
                            style={{ background: "linear-gradient(135deg, #3b82f6, #6366f1)" }}>
                            {(item.nameOfEmployee || "?").charAt(0).toUpperCase()}
                          </div>
                          <p className="font-semibold text-slate-800 whitespace-nowrap">{item.nameOfEmployee}</p>
                        </div>
                      </td>
                      <td className="text-slate-500 max-w-[170px] truncate" title={item.desc}>{item.desc}</td>
                      <td className="text-xs text-slate-400 whitespace-nowrap">
                        {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                      </td>
                      <td className="text-center"><StatusIndicator status={item.status} /></td>
                      <td className="text-right">
                        <button onClick={() => onNavigate(typeToTab[item.type] || "dashboard")}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center group-hover:translate-x-0.5 transition-transform">
                          View <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Side column */}
        <div className="space-y-4">
          {/* Need leave — login button palette */}
          <div className="relative p-5 rounded-2xl text-white overflow-hidden shadow-[0_6px_16px_rgba(37,99,235,0.25)]"
            style={{ background: "linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)" }}>
            <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
            <div className="relative flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold">Need leave?</h3>
                <p className="text-blue-100 text-[13px] mt-0.5 leading-snug">Apply in seconds and track approval in real time.</p>
              </div>
            </div>
            <button onClick={() => onNavigate("leave")}
              className="relative mt-4 w-full h-10 bg-white text-blue-700 font-semibold rounded-xl hover:bg-blue-50 active:scale-[0.99] transition-all text-sm inline-flex items-center justify-center gap-1.5">
              Apply now <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Quick actions */}
          <div className={cn(cardCls, "p-5")}>
            <h4 className="text-[15px] font-bold text-slate-900 mb-4">Quick Actions</h4>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: "punch-miss",         label: "Punch Miss",    icon: Clock,      tint: "#ea580c", bg: "#fff7ed" },
                { id: "outside-attendance", label: "Outside Duty",  icon: MapPin,     tint: "#9333ea", bg: "#faf5ff" },
                { id: "attendance",         label: "Attendance",    icon: Users,      tint: "#2563eb", bg: "#eff6ff" },
                { id: "history",            label: "History",       icon: History,    tint: "#059669", bg: "#ecfdf5" },
                ...(user?.role !== "Staf" ? [{ id: "salary", label: "Salary Slips", icon: CreditCard, tint: "#e11d48", bg: "#fff1f2" }] : []),
              ].map(link => (
                <button key={link.id} onClick={() => onNavigate(link.id)}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-100 bg-white hover:border-blue-100 hover:bg-[#f7f9ff] hover:shadow-sm transition-all text-left group">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform"
                    style={{ background: link.bg, color: link.tint }}>
                    <link.icon className="w-4 h-4" />
                  </div>
                  <span className="text-[13px] font-semibold text-slate-700 leading-tight">{link.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
