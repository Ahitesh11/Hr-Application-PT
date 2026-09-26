import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard, Clock, Calendar, Briefcase, Users,
  CreditCard, LogOut, Menu, X,
  UserPlus, MapPin, Shield, History
} from "lucide-react";
import { cn } from "../lib/utils";
import { format } from "date-fns";
import { useSidebarCounts } from "../hooks/useSidebarCounts";

interface DashboardLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

/* ── POSSH Town styled logo ── */
const PosshLogo = ({ collapsed }: { collapsed: boolean }) => (
  <div className="flex items-center gap-3 min-w-0">
    {/* Icon mark */}
    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-md shadow-blue-200 relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)", border: "1px solid rgba(255,255,255,0.4)" }}>
      <div className="absolute inset-0 opacity-20"
        style={{ backgroundImage: "radial-gradient(circle at 70% 30%, white 1px, transparent 1px)", backgroundSize: "8px 8px" }} />
      <span className="relative text-xl font-black leading-none" style={{ color: "#fde68a" }}>P</span>
    </div>
    {/* Brand text */}
    <div className={cn("transition-all duration-300 min-w-0 overflow-hidden", collapsed ? "md:w-0 md:opacity-0 lg:w-auto lg:opacity-100" : "")}>
      <div className="flex items-baseline gap-0 leading-none mb-0.5 whitespace-nowrap">
        <span className="text-[17px] font-black tracking-tight" style={{ color: "#2563eb" }}>P</span>
        <span className="text-[17px] font-black tracking-tight" style={{ color: "#f97316" }}>O</span>
        <span className="text-[17px] font-black tracking-tight" style={{ color: "#2563eb" }}>S</span>
        <span className="text-[17px] font-black tracking-tight" style={{ color: "#f59e0b" }}>S</span>
        <span className="text-[17px] font-black tracking-tight" style={{ color: "#2563eb" }}>H</span>
        <span className="text-[16px] font-black italic ml-1.5"
          style={{ color: "#9333ea", fontFamily: "'Georgia', 'Times New Roman', serif" }}>Town</span>
      </div>
      <p className="text-[8.5px] font-bold uppercase tracking-[0.15em] whitespace-nowrap" style={{ color: "#fca5a5" }}>

      </p>
    </div>
  </div>
);

export const DashboardLayout = ({ children, activeTab, setActiveTab }: DashboardLayoutProps) => {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const counts = useSidebarCounts(user, activeTab);

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["Staf", "Admin", "HOD"] },
    { id: "leave", label: "Leave Requests", icon: Calendar, roles: ["Staf", "Admin", "HOD"] },
    { id: "outside-attendance", label: "Outside Duty", icon: MapPin, roles: ["Staf", "Admin", "HOD"] },
    { id: "punch-miss", label: "Punch Miss", icon: Clock, roles: ["Staf", "Admin", "HOD"] },
    { id: "attendance", label: "View Attendance", icon: Users, roles: ["Staf", "Admin", "HOD"] },
    { id: "salary", label: "Salary Slips", icon: CreditCard, roles: ["Admin", "HOD"] },
    { id: "holiday", label: "Work From Home", icon: Briefcase, roles: ["Staf", "Admin", "HOD"] }, // ✅ changed
    { id: "history", label: "History", icon: History, roles: ["Staf", "Admin", "HOD"] },
    { id: "hr-approvals", label: "All Approvals", icon: Shield, roles: ["Admin"] },
    { id: "joining", label: "Employee Joining", icon: UserPlus, roles: ["Admin"] },
  ];

  const filteredMenuItems = menuItems.filter(item => item.roles.includes(user?.role || "Staf"));

  const handleTabChange = (id: string) => {
    setActiveTab(id);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const isCollapsed = !isSidebarOpen;

  return (
    <div className="h-screen flex overflow-hidden relative"
      style={{ background: "linear-gradient(135deg, #eff6ff 0%, #f5f3ff 50%, #f0f9ff 100%)" }}>

      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-[60] md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside className={cn(
        "flex flex-col z-[70] h-full fixed md:relative transition-all duration-300",
        isSidebarOpen
          ? "w-64 translate-x-0"
          : "w-64 -translate-x-full md:translate-x-0 md:w-20 lg:w-64"
      )}
        style={{
          background: "linear-gradient(180deg, #ffffff 0%, #f8faff 55%, #eef4ff 100%)",
          borderRight: "1px solid #e2e8f0",
          boxShadow: "2px 0 16px rgba(15,23,42,0.05)"
        }}>


        {/* Logo area */}
        <div className="px-4 py-5 flex items-center justify-between shrink-0 relative"
          style={{ borderBottom: "1px solid #eef2f7" }}>
          <PosshLogo collapsed={isCollapsed} />
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-1.5 rounded-lg transition-colors md:hidden ml-auto"
            style={{ background: "#f1f5f9" }}>
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        {/* Divider label */}
        <div className={cn(
          "px-4 pt-4 pb-1 transition-opacity",
          isCollapsed ? "md:opacity-0 lg:opacity-100" : ""
        )}>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto custom-scrollbar">
          {filteredMenuItems.map((item) => {
            const isActive = activeTab === item.id;
            const pending = counts[item.id] || 0;
            return (
              <button
                key={item.id}
                title={pending ? `${item.label} — ${pending} pending` : item.label}
                onClick={() => handleTabChange(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all group relative overflow-hidden",
                  isActive ? "sidebar-item-active" : "hover:bg-blue-50/70"
                )}
                style={isActive
                  ? { background: "linear-gradient(135deg, #fff4ec 0%, #ffe9dc 100%)" }
                  : {}}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-orange-500" />
                )}
                <span className="relative shrink-0 z-10">
                  <item.icon className={cn(
                    "transition-colors",
                    isActive ? "text-orange-600" : "text-slate-400 group-hover:text-blue-600"
                  )} style={{ width: "1.1rem", height: "1.1rem" }} />
                  {/* Collapsed (icon-only) sidebar: pending dot on the icon */}
                  {pending > 0 && (
                    <span className={cn(
                      "absolute -top-1 -right-1 w-2 h-2 rounded-full bg-orange-500 ring-2 ring-white hidden",
                      isCollapsed && "md:block lg:hidden"
                    )} />
                  )}
                </span>
                <span className={cn(
                  "text-sm font-semibold relative z-10 transition-all whitespace-nowrap",
                  isActive ? "text-orange-700" : "text-slate-600 group-hover:text-slate-900",
                  isCollapsed ? "md:opacity-0 md:w-0 lg:opacity-100 lg:w-auto" : ""
                )}>{item.label}</span>

                {/* Pending count */}
                {pending > 0 && (
                  <span className={cn(
                    "ml-auto min-w-[20px] h-5 px-1.5 inline-flex items-center justify-center rounded-full text-[10.5px] font-bold bg-orange-500 text-white shadow-sm shadow-orange-200 relative z-10",
                    isCollapsed ? "md:hidden lg:inline-flex" : ""
                  )}>
                    {pending > 99 ? "99+" : pending}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div className="p-3 shrink-0" style={{ borderTop: "1px solid #eef2f7" }}>
          <div className={cn(
            "flex items-center gap-3 mb-2 px-2 py-2 rounded-xl",
            isCollapsed ? "md:justify-center lg:justify-start" : "",
          )} style={{ background: "#f1f5f9", border: "1px solid #e2e8f0" }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-white shrink-0 text-sm shadow-sm"
              style={{ background: "linear-gradient(135deg, #3b82f6, #6366f1)", border: "2px solid #ffffff" }}>
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div className={cn("flex-1 min-w-0", isCollapsed ? "md:opacity-0 md:hidden lg:opacity-100 lg:block" : "")}>
              <p className="text-sm font-bold text-slate-800 truncate">{user?.name}</p>
              <p className="text-[9px] font-bold uppercase tracking-widest" style={{ color: "#d97706" }}>{user?.role}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className={cn(
              "w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all group",
              "text-slate-500 hover:text-red-600 hover:bg-red-50",
              isCollapsed ? "md:justify-center lg:justify-start" : ""
            )}
          >
            <LogOut className="w-4 h-4 shrink-0 group-hover:scale-110 transition-transform" />
            <span className={cn(
              "text-sm font-semibold",
              isCollapsed ? "md:opacity-0 md:hidden lg:opacity-100 lg:block" : ""
            )}>Logout</span>
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">

        {/* Header */}
        <header className="h-16 flex items-center justify-between px-6 md:px-8 shrink-0 sticky top-0 z-50"
          style={{
            background: "rgba(255,255,255,0.88)",
            backdropFilter: "blur(20px)",
            borderBottom: "1px solid rgba(30,64,175,0.1)",
            boxShadow: "0 1px 12px rgba(30,64,175,0.06)"
          }}>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 rounded-xl transition-colors md:hidden hover:bg-blue-50"
            >
              <Menu className="w-5 h-5 text-blue-600" />
            </button>
            <div>
              <h2 className="text-base font-black text-slate-800">
                {menuItems.find(i => i.id === activeTab)?.label || "Dashboard"}
              </h2>
              <p className="text-[10px] text-slate-400 font-semibold hidden sm:block">
                Welcome back, {user?.name?.split(" ")[0]}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold text-blue-600"
              style={{ background: "linear-gradient(135deg, #eff6ff, #eef2ff)", border: "1px solid #bfdbfe" }}>
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              {format(new Date(), "EEE, MMM d yyyy")}
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="app-main flex-1 overflow-y-auto custom-scrollbar p-5 md:p-6 lg:p-7">
          {children}
        </div>
      </main>
    </div>
  );
};