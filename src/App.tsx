import React, { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Login } from "./components/Login";
import { DashboardLayout } from "./components/DashboardLayout";
import { DashboardHome } from "./components/DashboardHome";
import { PunchMissModule } from "./components/PunchMissModule";
import { LeaveModule } from "./components/LeaveModule";
import { HolidayWorkingModule } from "./components/HolidayWorkingModule";
import { AttendanceModule } from "./components/AttendanceModule";
import { SalaryModule } from "./components/SalaryModule";
import { OutsideAttendanceModule } from "./components/OutsideAttendanceModule";
import { JoiningModule } from "./components/JoiningModule";
import { ApprovalModule } from "./components/ApprovalModule";
import { HistoryModule } from "./components/HistoryModule";
import { Loader2 } from "lucide-react";

const AppContent: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "linear-gradient(135deg, #eff6ff 0%, #f5f3ff 100%)" }}>
        <div className="flex flex-col items-center gap-5">
          <div className="flex items-baseline gap-0 leading-none">
            <span className="text-4xl font-black" style={{ color: "#1d4ed8" }}>P</span>
            <span className="text-4xl font-black" style={{ color: "#ea580c" }}>O</span>
            <span className="text-4xl font-black" style={{ color: "#1d4ed8" }}>S</span>
            <span className="text-4xl font-black" style={{ color: "#d97706" }}>S</span>
            <span className="text-4xl font-black" style={{ color: "#1d4ed8" }}>H</span>
            <span className="text-3xl font-black italic ml-2" style={{ color: "#7c3aed", fontFamily: "'Georgia', serif" }}>Town</span>
          </div>
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Initializing HR Portal...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardHome onNavigate={setActiveTab} />;
      case "punch-miss":
        return <PunchMissModule />;
      case "leave":
        return <LeaveModule />;
      case "holiday":
        return <HolidayWorkingModule />;
      case "hr-approvals":
        return <ApprovalModule />;
      case "attendance":
        return <AttendanceModule />;
      case "salary":
        return <SalaryModule />;
      case "outside-attendance":
        return <OutsideAttendanceModule />;
      case "joining":
        return <JoiningModule />;
      case "history":
        return <HistoryModule />;

      default:
        return <DashboardHome onNavigate={setActiveTab} />;
    }
  };

  return (
    <DashboardLayout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </DashboardLayout>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
