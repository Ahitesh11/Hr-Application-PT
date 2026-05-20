import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard, Clock, Calendar, Briefcase, Users,
  CreditCard, LogOut, Menu, X, ChevronRight,
  UserPlus, MapPin, Shield
} from "lucide-react";
import { cn } from "../lib/utils";
import { format } from "date-fns";

interface DashboardLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

/* ── POSSH Town styled logo ── */
const PosshLogo = ({ collapsed }: { collapsed: boolean }) => (
  <div className="flex items-center gap-3 min-w-0">
    {/* Icon mark */}
    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-black/30 relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #1e3a8a 0%, #312e81 100%)", border: "1px solid rgba(255,255,255,0.15)" }}>
      <div className="absolute inset-0 opacity-20"
        style={{ backgroundImage: "radial-gradient(circle at 70% 30%, white 1px, transparent 1px)", backgroundSize: "8px 8px" }} />
      <span className="relative text-xl font-black leading-none" style={{ color: "#fbbf24", textShadow: "0 0 12px rgba(251,191,36,0.6)" }}>P</span>
    </div>
    {/* Brand text */}
    <div className={cn("transition-all duration-300 min-w-0 overflow-hidden", collapsed ? "md:w-0 md:opacity-0 lg:w-auto lg:opacity-100" : "")}>
      <div className="flex items-baseline gap-0 leading-none mb-0.5 whitespace-nowrap">
        <span className="text-[17px] font-black tracking-tight" style={{ color: "#60a5fa" }}>P</span>
        <span className="text-[17px] font-black tracking-tight" style={{ color: "#f97316" }}>O</span>
        <span className="text-[17px] font-black tracking-tight" style={{ color: "#60a5fa" }}>S</span>
        <span className="text-[17px] font-black tracking-tight" style={{ color: "#fbbf24" }}>S</span>
        <span className="text-[17px] font-black tracking-tight" style={{ color: "#60a5fa" }}>H</span>
        <span className="text-[16px] font-black italic ml-1.5"
          style={{ color: "#c084fc", fontFamily: "'Georgia', 'Times New Roman', serif" }}>Town</span>
      </div>
      <p className="text-[8.5px] font-bold uppercase tracking-[0.15em] whitespace-nowrap" style={{ color: "#fca5a5" }}>
        Home Decor Mall
      </p>
    </div>
  </div>
);

export const DashboardLayout = ({ children, activeTab, setActiveTab }: DashboardLayoutProps) => {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const menuItems = [
    { id: "dashboard",          label: "Dashboard",        icon: LayoutDashboard, roles: ["Staf","Admin","HOD"] },
    { id: "leave",              label: "Leave Requests",   icon: Calendar,        roles: ["Staf","Admin","HOD"] },
    { id: "outside-attendance", label: "Outside Duty",     icon: MapPin,          roles: ["Staf","Admin","HOD"] },
    { id: "punch-miss",         label: "Punch Miss",       icon: Clock,           roles: ["Staf","Admin","HOD"] },
    { id: "attendance",         label: "View Attendance",  icon: Users,           roles: ["Staf","Admin","HOD"] },
    { id: "salary",             label: "Salary Slips",     icon: CreditCard,      roles: ["Staf","Admin","HOD"] },
    { id: "holiday",            label: "Holiday Work",     icon: Briefcase,       roles: ["Staf","Admin","HOD"] },
    { id: "hr-approvals",       label: "All Approvals",    icon: Shield,          roles: ["Admin"] },
    { id: "joining",            label: "Employee Joining", icon: UserPlus,        roles: ["Admin"] },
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
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] md:hidden"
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
          background: "linear-gradient(180deg, #0f172a 0%, #1e1b4b 45%, #1e3a8a 100%)",
          borderRight: "1px solid rgba(255,255,255,0.06)",
          boxShadow: "4px 0 24px rgba(0,0,0,0.4)"
        }}>

        {/* Subtle background pattern */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.04]"
          style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }} />

        {/* Logo area */}
        <div className="px-4 py-5 flex items-center justify-between shrink-0 relative"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <PosshLogo collapsed={isCollapsed} />
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-1.5 rounded-lg transition-colors md:hidden ml-auto"
            style={{ background: "rgba(255,255,255,0.08)" }}>
            <X className="w-4 h-4 text-slate-300" />
          </button>
        </div>

        {/* Divider label */}
        <div className={cn(
          "px-4 pt-4 pb-1 transition-opacity",
          isCollapsed ? "md:opacity-0 lg:opacity-100" : ""
        )}>
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">Navigation</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto custom-scrollbar">
          {filteredMenuItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabChange(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all group relative overflow-hidden",
                  isActive ? "sidebar-item-active" : "hover:bg-white/5"
                )}
                style={isActive
                  ? { background: "linear-gradient(135deg, #ea580c 0%, #dc2626 100%)" }
                  : {}}
              >
                {isActive && (
                  <>
                    <div className="absolute inset-0 opacity-10"
                      style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px)", backgroundSize: "10px 10px" }} />
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-white/60" />
                  </>
                )}
                <item.icon className={cn(
                  "w-4.5 h-4.5 shrink-0 relative z-10 transition-colors",
                  isActive ? "text-white" : "text-slate-400 group-hover:text-blue-300"
                )} style={{ width: "1.1rem", height: "1.1rem" }} />
                <span className={cn(
                  "text-sm font-semibold relative z-10 transition-all whitespace-nowrap",
                  isActive ? "text-white" : "text-slate-400 group-hover:text-slate-200",
                  isCollapsed ? "md:opacity-0 md:w-0 lg:opacity-100 lg:w-auto" : ""
                )}>{item.label}</span>
                {isActive && (
                  <ChevronRight className={cn(
                    "w-4 h-4 ml-auto relative z-10 text-white/70",
                    isCollapsed ? "md:opacity-0 lg:opacity-100" : ""
                  )} />
                )}
              </button>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div className="p-3 shrink-0" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <div className={cn(
            "flex items-center gap-3 mb-2 px-2 py-2 rounded-xl",
            isCollapsed ? "md:justify-center lg:justify-start" : "",
          )} style={{ background: "rgba(255,255,255,0.05)" }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-white shrink-0 text-sm shadow-lg"
              style={{ background: "linear-gradient(135deg, #1d4ed8, #4f46e5)", border: "2px solid rgba(255,255,255,0.15)" }}>
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div className={cn("flex-1 min-w-0", isCollapsed ? "md:opacity-0 md:hidden lg:opacity-100 lg:block" : "")}>
              <p className="text-sm font-bold text-slate-200 truncate">{user?.name}</p>
              <p className="text-[9px] font-bold uppercase tracking-widest" style={{ color: "#fbbf24" }}>{user?.role}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className={cn(
              "w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all group",
              "text-slate-400 hover:text-red-300 hover:bg-red-500/10",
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
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
};
