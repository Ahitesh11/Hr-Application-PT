import React, { useState } from "react";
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

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const menuItems = [
    { id: "dashboard",          label: "Dashboard",       icon: LayoutDashboard, roles: ["Staf","Admin","HOD"] },
    { id: "leave",              label: "Leave Requests",  icon: Calendar,        roles: ["Staf","Admin","HOD"] },
    { id: "outside-attendance", label: "Outside Duty",    icon: MapPin,          roles: ["Staf","Admin","HOD"] },
    { id: "punch-miss",         label: "Punch Miss",      icon: Clock,           roles: ["Staf","Admin","HOD"] },
    { id: "attendance",         label: "View Attendance", icon: Users,           roles: ["Staf","Admin","HOD"] },
    { id: "salary",             label: "Salary Slips",    icon: CreditCard,      roles: ["Staf","Admin","HOD"] },
    { id: "holiday",            label: "Holiday Work",    icon: Briefcase,       roles: ["Staf","Admin","HOD"] },
    { id: "hr-approvals",       label: "All Approvals",   icon: Shield,          roles: ["Admin"] },
    { id: "joining",            label: "Employee Joining",icon: UserPlus,        roles: ["Admin"] },
  ];

  const filteredMenuItems = menuItems.filter(item => item.roles.includes(user?.role || "Staf"));

  const handleTabChange = (id: string) => {
    setActiveTab(id);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  return (
    <div className="h-screen flex overflow-hidden relative" style={{ background: "linear-gradient(135deg, #fdf2f8 0%, #fff7f7 50%, #f0fdf4 100%)" }}>

      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[60] md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside className={cn(
        "flex flex-col z-[70] h-full fixed md:relative transition-all duration-300 shadow-2xl shadow-pink-100",
        isSidebarOpen
          ? "w-64 translate-x-0"
          : "w-64 -translate-x-full md:translate-x-0 md:w-20 lg:w-64"
      )} style={{ background: "linear-gradient(180deg, #fff 0%, #fff7f8 100%)", borderRight: "1px solid #fce7f3" }}>

        {/* Logo */}
        <div className="p-5 flex items-center gap-3 shrink-0 border-b border-pink-50">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg shadow-pink-200 shrink-0"
            style={{ background: "linear-gradient(135deg, #be185d, #e11d48)" }}>
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div className={cn("transition-opacity", !isSidebarOpen && "md:opacity-0 lg:opacity-100")}>
            <p className="font-black text-lg text-slate-800 leading-tight">HR Application PT</p>
            <p className="text-[10px] font-bold text-pink-500 uppercase tracking-widest"></p>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors md:hidden ml-auto"
          >
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scrollbar">
          {filteredMenuItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabChange(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl transition-all group relative overflow-hidden",
                  isActive
                    ? "text-white shadow-lg shadow-pink-200"
                    : "text-slate-500 hover:bg-pink-50/80 hover:text-pink-600"
                )}
                style={isActive ? { background: "linear-gradient(135deg, #be185d, #e11d48)" } : {}}
              >
                {isActive && (
                  <div className="absolute inset-0 opacity-20"
                    style={{ backgroundImage: "radial-gradient(circle at 80% 20%, white 1px, transparent 1px)", backgroundSize: "12px 12px" }} />
                )}
                <item.icon className={cn("w-5 h-5 shrink-0 relative z-10 transition-colors", isActive ? "text-white" : "text-slate-400 group-hover:text-pink-500")} />
                <span className={cn("text-sm font-bold relative z-10 transition-opacity", !isSidebarOpen && "md:opacity-0 lg:opacity-100")}>{item.label}</span>
                {isActive && (
                  <ChevronRight className={cn("w-4 h-4 ml-auto relative z-10 transition-opacity", !isSidebarOpen && "md:opacity-0 lg:opacity-100")} />
                )}
              </button>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div className="p-4 border-t border-pink-50 shrink-0">
          <div className={cn("flex items-center gap-3 mb-3", !isSidebarOpen && "md:justify-center lg:justify-start")}>
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center font-black text-white shadow-md shadow-pink-200 shrink-0 text-sm"
              style={{ background: "linear-gradient(135deg, #db2777, #f43f5e)" }}>
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div className={cn("flex-1 min-w-0 transition-opacity", !isSidebarOpen && "md:opacity-0 lg:opacity-100")}>
              <p className="text-sm font-black text-slate-800 truncate">{user?.name}</p>
              <p className="text-[10px] font-bold text-pink-500 uppercase tracking-widest">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className={cn(
              "w-full flex items-center gap-3 px-3.5 py-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all",
              !isSidebarOpen && "md:justify-center lg:justify-start"
            )}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span className={cn("text-sm font-bold transition-opacity", !isSidebarOpen && "md:opacity-0 lg:opacity-100")}>Logout</span>
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">

        {/* Header */}
        <header className="h-16 flex items-center justify-between px-6 md:px-8 shrink-0 sticky top-0 z-50"
          style={{ background: "rgba(255,255,255,0.85)", backdropFilter: "blur(16px)", borderBottom: "1px solid #fce7f3" }}>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 hover:bg-pink-50 rounded-xl transition-colors md:hidden"
            >
              <Menu className="w-5 h-5 text-pink-600" />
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
            <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold text-slate-500"
              style={{ background: "linear-gradient(135deg, #fff1f2, #fdf2f8)", border: "1px solid #fbcfe8" }}>
              <Calendar className="w-3.5 h-3.5 text-pink-400" />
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
