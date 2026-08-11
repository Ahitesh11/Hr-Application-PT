import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { LeaveFms, PunchMissFms, HolidayWorkingFms, OutsideAttendance } from "../types";
import {
  History as HistoryIcon, Search, Calendar, Clock, MapPin, Briefcase,
  CheckCircle, X, Loader2, RefreshCw
} from "lucide-react";
import { cn } from "../lib/utils";
import { format } from "date-fns";

const StatusBadge = ({ status }: { status: string }) => {
  const s = status || "Pending";
  if (s === "Work Done") return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 whitespace-nowrap">
      <CheckCircle className="w-3 h-3" /> Approved
    </span>
  );
  if (s === "Rejected") return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-red-50 text-red-500 border border-red-100 whitespace-nowrap">
      <X className="w-3 h-3" /> Rejected
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-600 border border-amber-100 whitespace-nowrap">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse inline-block" /> Pending
    </span>
  );
};

type ModuleKey = "leave" | "punch-miss" | "outside-duty" | "wfh";
type StatusFilter = "all" | "pending" | "approved" | "rejected";

const sortByTimestampDesc = <T extends { timestamp: string }>(rows: T[]) =>
  [...rows].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

export const HistoryModule = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "Admin" || user?.role === "HOD";

  const [activeModule, setActiveModule] = useState<ModuleKey>("leave");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const [leaveData, setLeaveData] = useState<LeaveFms[]>([]);
  const [punchMissData, setPunchMissData] = useState<PunchMissFms[]>([]);
  const [holidayData, setHolidayData] = useState<HolidayWorkingFms[]>([]);
  const [outsideData, setOutsideData] = useState<OutsideAttendance[]>([]);

  const fetchAll = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const empId = isAdmin ? undefined : user.employeeId;
      const [lv, pm, hw, oa] = await Promise.all([
        api.getLeaves(empId),
        api.getPunchMiss(empId),
        api.getHolidayWorking(empId),
        api.getOutsideAttendance(empId)
      ]);
      setLeaveData(sortByTimestampDesc((lv || []).filter(d => d.timestamp)));
      setPunchMissData(sortByTimestampDesc((pm || []).filter(d => d.timestamp)));
      setHolidayData(sortByTimestampDesc((hw || []).filter(d => d.timestamp)));
      setOutsideData(sortByTimestampDesc((oa || []).filter(d => d.timestamp)));
    } catch (error) {
      console.error("Error fetching history data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, [user]);

  const matchesStatus = (status: string) => {
    const s = status || "Pending";
    if (statusFilter === "all") return true;
    if (statusFilter === "pending") return s === "Pending";
    if (statusFilter === "approved") return s === "Work Done";
    return s === "Rejected";
  };
  const matchesSearch = (...fields: (string | undefined)[]) =>
    !searchTerm.trim() || fields.some(f => f?.toLowerCase().includes(searchTerm.trim().toLowerCase()));

  const filteredLeave = useMemo(() =>
    leaveData.filter(d => matchesStatus(d.status2) && matchesSearch(d.nameOfEmployee, d.employeeIdCode, d.leaveNo)),
    [leaveData, statusFilter, searchTerm]);
  const filteredPunchMiss = useMemo(() =>
    punchMissData.filter(d => matchesStatus(d.status) && matchesSearch(d.name, d.employeeId, d.pmNo)),
    [punchMissData, statusFilter, searchTerm]);
  const filteredHoliday = useMemo(() =>
    holidayData.filter(d => matchesStatus(d.status3) && matchesSearch(d.name, d.employeeId, d.holidayWorkingNo)),
    [holidayData, statusFilter, searchTerm]);
  const filteredOutside = useMemo(() =>
    outsideData.filter(d => matchesStatus(d.status) && matchesSearch(d.nameOfEmployee, d.uniqueNo, d.what)),
    [outsideData, statusFilter, searchTerm]);

  const moduleTabs = [
    { key: "leave" as const, label: "Leave", icon: Calendar, count: leaveData.length },
    { key: "punch-miss" as const, label: "Punch Miss", icon: Clock, count: punchMissData.length },
    { key: "outside-duty" as const, label: "Outside Duty", icon: MapPin, count: outsideData.length },
    { key: "wfh" as const, label: "Work From Home", icon: Briefcase, count: holidayData.length },
  ];

  const totalRecords = leaveData.length + punchMissData.length + holidayData.length + outsideData.length;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto">

      {/* Header */}
      <div className="relative bg-white p-8 rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3.5 rounded-2xl text-white shadow-lg bg-gradient-to-br from-slate-700 to-slate-900">
              <HistoryIcon className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">Request History</h1>
              <p className="text-slate-500 font-medium mt-1">
                {totalRecords} record{totalRecords === 1 ? "" : "s"} across all modules{isAdmin ? " · All employees" : ""}
              </p>
            </div>
          </div>
          <button onClick={fetchAll} className="w-fit px-4 py-2.5 bg-slate-50 text-slate-600 rounded-xl hover:bg-slate-100 transition-all flex items-center gap-2 font-bold text-sm border border-slate-200 shadow-sm active:scale-95">
            <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
            Refresh
          </button>
        </div>
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-br from-slate-50 to-blue-50/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
      </div>

      {/* Module Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {moduleTabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveModule(tab.key)}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all border",
              activeModule === tab.key ? "bg-slate-900 text-white border-slate-900 shadow-md" : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
            <span className={cn("px-1.5 py-0.5 rounded-md text-[10px]", activeModule === tab.key ? "bg-white/20" : "bg-slate-100 text-slate-400")}>{tab.count}</span>
          </button>
        ))}
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
        {/* Toolbar */}
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search by employee, ID or ref no..."
              className="w-full pl-10 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 text-sm font-semibold transition-all"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {([
              { key: "all", label: "All" },
              { key: "pending", label: "Pending" },
              { key: "approved", label: "Approved" },
              { key: "rejected", label: "Rejected" },
            ] as const).map(f => (
              <button
                key={f.key}
                onClick={() => setStatusFilter(f.key)}
                className={cn(
                  "px-3.5 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all whitespace-nowrap",
                  statusFilter === f.key ? "bg-slate-900 text-white shadow-sm" : "bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-200"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto overflow-y-auto custom-scrollbar" style={{ maxHeight: "600px" }}>

          {/* Leave */}
          {activeModule === "leave" && (
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead className="sticky top-0 z-10" style={{ background: "linear-gradient(135deg, #eff6ff, #eef2ff)", borderBottom: "2px solid #bfdbfe" }}>
                <tr>
                  {["Date/Time", "Leave No", "Employee", "Reason", "Duration", "Medical", "Status"].map(h => (
                    <th key={h} className="px-5 py-4 text-xs font-bold text-slate-500 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr><td colSpan={7} className="px-5 py-16 text-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" /><p className="text-slate-500 font-medium">Loading leave history...</p></td></tr>
                ) : filteredLeave.length === 0 ? (
                  <tr><td colSpan={7} className="px-5 py-16 text-center text-slate-400 font-medium">No leave records found</td></tr>
                ) : filteredLeave.map((item, idx) => (
                  <tr key={idx} className="transition-colors hover:bg-blue-50/30 align-middle">
                    <td className="px-5 py-4 text-xs text-slate-500 whitespace-nowrap">{item.timestamp ? format(new Date(item.timestamp), "dd/MM/yy HH:mm") : "-"}</td>
                    <td className="px-5 py-4 text-sm font-bold text-slate-800 whitespace-nowrap">{item.leaveNo}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white text-sm font-bold shrink-0 shadow-sm shadow-blue-100">{(item.nameOfEmployee || "?").charAt(0).toUpperCase()}</div>
                        <div><p className="text-sm font-bold text-slate-800 whitespace-nowrap">{item.nameOfEmployee}</p><p className="text-[11px] text-slate-400 font-semibold">{item.employeeIdCode}</p></div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600 max-w-[200px] truncate" title={item.reasonForRequestedLeave}>{item.reasonForRequestedLeave}</td>
                    <td className="px-5 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="text-xs font-bold text-slate-700 whitespace-nowrap">{item.dateRequestedFrom} <span className="text-slate-400 mx-1">→</span> {item.dateRequestedTo}</div>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600 w-fit">{item.noOfDays} Day(s)</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      {item.medicalCertificate ? (
                        <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center cursor-pointer hover:scale-110 transition-transform shadow-sm" onClick={() => window.open(item.medicalCertificate, "_blank")}>
                          <img src={item.medicalCertificate} alt="Cert" className="w-full h-full object-cover" />
                        </div>
                      ) : <span className="text-[10px] text-slate-300 italic">None</span>}
                    </td>
                    <td className="px-5 py-4"><StatusBadge status={item.status2} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Punch Miss */}
          {activeModule === "punch-miss" && (
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead className="sticky top-0 z-10" style={{ background: "linear-gradient(135deg, #eff6ff, #eef2ff)", borderBottom: "2px solid #bfdbfe" }}>
                <tr>
                  {["PM No", "In/Out", "Date", "Employee", "Reason", "Time", "Photo", "Status"].map(h => (
                    <th key={h} className="px-6 py-4 text-xs font-bold text-slate-500 whitespace-nowrap text-center">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {isLoading ? (
                  <tr><td colSpan={8} className="px-6 py-16 text-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" /><p className="text-slate-500 font-medium">Loading punch miss history...</p></td></tr>
                ) : filteredPunchMiss.length === 0 ? (
                  <tr><td colSpan={8} className="px-6 py-16 text-center text-slate-300 font-bold">No punch miss records found</td></tr>
                ) : filteredPunchMiss.map((item, idx) => (
                  <tr key={idx} className="hover:bg-blue-50/20 align-middle transition-colors">
                    <td className="px-6 py-4 text-xs font-black text-slate-900 text-center">{item.pmNo}</td>
                    <td className="px-6 py-4 text-center"><span className={cn("px-2.5 py-1 rounded-full text-[10px] font-black uppercase", item.inOut === "In" ? "bg-emerald-50 text-emerald-600" : "bg-orange-50 text-orange-600")}>{item.inOut}</span></td>
                    <td className="px-6 py-4 text-xs font-black text-blue-600 text-center whitespace-nowrap">{item.date}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3 justify-center">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm shadow-blue-100 text-white" style={{ background: "linear-gradient(135deg, #1d4ed8, #4f46e5)" }}>{(item.name || "?").charAt(0)}</div>
                        <div><p className="text-sm font-bold text-slate-800">{item.name}</p><p className="text-[10px] text-slate-400 font-bold">{item.employeeId}</p></div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500 text-center max-w-[150px] truncate">{item.reason}</td>
                    <td className="px-6 py-4 text-xs font-black text-slate-700 text-center">{item.punchMissTime}</td>
                    <td className="px-6 py-4 text-center">
                      {item.image ? (
                        <div className="w-10 h-10 rounded-xl border border-slate-200 overflow-hidden cursor-pointer mx-auto shadow-sm hover:scale-110 transition-transform" onClick={() => window.open(item.image, "_blank")}>
                          <img src={item.image} className="w-full h-full object-cover" />
                        </div>
                      ) : <span className="text-slate-300 text-[10px]">No Photo</span>}
                    </td>
                    <td className="px-6 py-4"><div className="flex justify-center"><StatusBadge status={item.status} /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Outside Duty */}
          {activeModule === "outside-duty" && (
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead className="sticky top-0 z-10" style={{ background: "linear-gradient(135deg, #eff6ff, #eef2ff)", borderBottom: "2px solid #bfdbfe" }}>
                <tr>
                  {["Timestamp", "Unique No.", "Employee", "Date", "Time", "What", "Remark", "Image", "Status"].map(h => (
                    <th key={h} className="px-4 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {isLoading ? (
                  <tr><td colSpan={9} className="px-6 py-16 text-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" /><p className="text-slate-500 font-medium">Loading outside duty history...</p></td></tr>
                ) : filteredOutside.length === 0 ? (
                  <tr><td colSpan={9} className="px-6 py-16 text-center text-slate-300 font-bold">No outside duty records found</td></tr>
                ) : filteredOutside.map((item, idx) => (
                  <tr key={idx} className="transition-colors hover:bg-blue-50/30 align-middle">
                    <td className="px-4 py-3.5 text-[11px] text-slate-500 whitespace-nowrap font-semibold">{item.timestamp ? format(new Date(item.timestamp), "dd/MM/yy HH:mm") : "—"}</td>
                    <td className="px-4 py-3.5"><span className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg text-[11px] font-black whitespace-nowrap">{item.uniqueNo || "—"}</span></td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-black shadow-sm shadow-blue-100 shrink-0" style={{ background: "linear-gradient(135deg, #1d4ed8, #4f46e5)" }}>{(item.nameOfEmployee || "?").charAt(0).toUpperCase()}</div>
                        <p className="text-sm font-bold text-slate-800 whitespace-nowrap">{item.nameOfEmployee || "—"}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-sm font-bold text-slate-700 whitespace-nowrap">{item.date || "—"}</td>
                    <td className="px-4 py-3.5 text-sm font-semibold text-slate-600">{item.time || "—"}</td>
                    <td className="px-4 py-3.5 text-sm font-semibold text-slate-700 max-w-[160px] truncate" title={item.what}>{item.what || "—"}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-500 max-w-[130px] truncate" title={item.remark}>{item.remark || "—"}</td>
                    <td className="px-4 py-3.5">
                      {item.image ? (
                        <div className="w-10 h-10 rounded-xl overflow-hidden border-2 border-blue-100 bg-slate-50 cursor-pointer hover:scale-110 hover:border-blue-400 transition-all shadow-sm" onClick={() => window.open(item.image, "_blank")}>
                          <img src={item.image} alt="Proof" className="w-full h-full object-cover" />
                        </div>
                      ) : <span className="text-[10px] text-slate-300 font-bold italic">None</span>}
                    </td>
                    <td className="px-4 py-3.5"><StatusBadge status={item.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Work From Home */}
          {activeModule === "wfh" && (
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead className="sticky top-0 z-10" style={{ background: "linear-gradient(135deg, #eff6ff, #eef2ff)", borderBottom: "2px solid #bfdbfe" }}>
                <tr>
                  {["HW No", "Date Range", "Employee", "Type", "Days", "Reason", "Status"].map(h => (
                    <th key={h} className="px-6 py-4 text-xs font-bold text-slate-500 whitespace-nowrap text-center">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {isLoading ? (
                  <tr><td colSpan={7} className="px-6 py-16 text-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" /><p className="text-slate-500 font-medium">Loading work from home history...</p></td></tr>
                ) : filteredHoliday.length === 0 ? (
                  <tr><td colSpan={7} className="px-6 py-16 text-center text-slate-300 font-bold">No work from home records found</td></tr>
                ) : filteredHoliday.map((item, idx) => (
                  <tr key={idx} className="hover:bg-blue-50/20 align-middle transition-colors">
                    <td className="px-6 py-4 text-xs font-black text-slate-900 text-center">{item.holidayWorkingNo}</td>
                    <td className="px-6 py-4 text-center">
                      <p className="text-xs font-black text-blue-600 whitespace-nowrap">{item.workingDateFrom}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">To {item.workingDateTo}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3 justify-center">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm shadow-blue-100 text-white" style={{ background: "linear-gradient(135deg, #1d4ed8, #4f46e5)" }}>{(item.name || "?").charAt(0)}</div>
                        <div><p className="text-sm font-bold text-slate-800">{item.name}</p><p className="text-[10px] text-slate-400 font-bold">{item.employeeId}</p></div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center"><span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-black uppercase tracking-wider">{item.status1}</span></td>
                    <td className="px-6 py-4 text-center"><span className="text-sm font-black text-slate-700">{item.numberOfDays}</span><span className="text-[10px] text-slate-400 font-bold ml-1 uppercase">Days</span></td>
                    <td className="px-6 py-4 text-xs text-slate-500 text-center max-w-[150px] truncate">{item.reason}</td>
                    <td className="px-6 py-4"><div className="flex justify-center"><StatusBadge status={item.status3} /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
