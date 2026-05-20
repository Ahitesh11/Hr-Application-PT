import { useState, useEffect } from "react";
import { api } from "../services/api";
import { PunchMissFms, LeaveFms, HolidayWorkingFms, OutsideAttendance, JoiningFms } from "../types";
import { Loader2, CheckCircle, XCircle, AlertCircle, RefreshCw } from "lucide-react";
import { cn } from "../lib/utils";
import { format } from "date-fns";

export const ApprovalModule = () => {
  const [punchMissData, setPunchMissData] = useState<PunchMissFms[]>([]);
  const [leaveData, setLeaveData] = useState<LeaveFms[]>([]);
  const [holidayData, setHolidayData] = useState<HolidayWorkingFms[]>([]);
  const [outsideAttendanceData, setOutsideAttendanceData] = useState<OutsideAttendance[]>([]);
  const [joiningData, setJoiningData] = useState<JoiningFms[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState<"punch" | "leave" | "holiday" | "outside" | "leaving">("leave");
  const [selectedRequest, setSelectedRequest] = useState<{ sheet: string, id: string, step: number, rowIndex?: number } | null>(null);
  const [extraFields, setExtraFields] = useState<any>({});

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [pm, lv, hw, oa, jn] = await Promise.all([
        api.getPunchMiss(),
        api.getLeaves(),
        api.getHolidayWorking(),
        api.getOutsideAttendance(),
        api.getJoining()
      ]);

      const sortFn = (a: any, b: any) => {
        const timeA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
        const timeB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
        return timeB - timeA;
      };

      setPunchMissData(pm.filter(d => d.timestamp && d.planned && (!d.actual)).sort(sortFn));
      setLeaveData(lv.filter(d => d.timestamp && (!d.actual2)).sort(sortFn));
      setHolidayData(hw.filter(d => d.timestamp && (!d.actual2)).sort(sortFn));
      setOutsideAttendanceData(oa.filter(d => d.status === "Pending").sort(sortFn));
      setJoiningData(jn.filter(d => d.dateOfLeaving && (!d.actual)).sort(sortFn));
    } catch (error) {
      console.error("Error fetching approval data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleApprove = async (sheetName: string, rowId: string, step: number, status?: string, fieldsOverride?: any, rowIndex?: number) => {
    setSelectedRequest(null);
    setExtraFields({});
    try {
      const actualTime = format(new Date(), "yyyy-MM-dd HH:mm:ss");
      const success = await api.updateStep(sheetName, rowId, step, actualTime, status, fieldsOverride || extraFields, rowIndex);
      if (success) fetchData();
      else alert("Operation failed.");
    } catch (error) {
      console.error("Error approving:", error);
      fetchData();
    }
  };

  const StatusBadge = ({ status }: { status: string }) => {
    const s = status || "Pending";
    const cfg =
      s === "Work Done" ? { bg: "#fdf2f8", color: "#db2777", border: "#fbcfe8", label: "Approved" } :
      s === "Rejected"  ? { bg: "#fef2f2", color: "#dc2626", border: "#fecaca", label: "Rejected" } :
                          { bg: "#fffbeb", color: "#d97706", border: "#fde68a", label: "Pending" };
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap" style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
        {s === "Pending" && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5 animate-pulse" />}
        {cfg.label}
      </span>
    );
  };

  const subTabs = [
    { id: "leave", label: "Leave Requests", count: leaveData.length },
    { id: "punch", label: "Punch Miss", count: punchMissData.length },
    { id: "holiday", label: "Holiday Work", count: holidayData.length },
    { id: "outside", label: "Outside Duty", count: outsideAttendanceData.length },
    { id: "leaving", label: "Employee Leaving", count: joiningData.length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 items-center">
        {subTabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm"
            style={activeSubTab === tab.id
              ? { background: "linear-gradient(135deg,#1e3a8a,#1d4ed8)", color: "white", boxShadow: "0 4px 12px rgba(30,64,175,0.3)" }
              : { background: "white", color: "#64748b", border: "1px solid #e2e8f0" }}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold bg-white/20 text-white ml-1">
                {tab.count}
              </span>
            )}
          </button>
        ))}
        <button onClick={fetchData} disabled={isLoading} className="p-2.5 bg-white border border-slate-200 text-blue-600 rounded-xl hover:bg-blue-50 transition-all disabled:opacity-50 ml-auto">
          <RefreshCw className={cn("w-5 h-5", isLoading && "animate-spin")} />
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden transition-all hover:shadow-md">
        <div className="overflow-x-auto overflow-y-auto" style={{ maxHeight: "550px" }}>
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead className="sticky top-0 z-10" style={{ background: "linear-gradient(135deg, #eff6ff, #eef2ff)", borderBottom: "2px solid #bfdbfe" }}>
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 whitespace-nowrap">Details</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 whitespace-nowrap">Employee</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 whitespace-nowrap">Reason / Remark</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 whitespace-nowrap text-center">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 whitespace-nowrap text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr><td colSpan={5} className="px-6 py-20 text-center"><Loader2 className="w-10 h-10 animate-spin text-blue-600 mx-auto mb-4" /><p className="text-slate-500 font-medium">Fetching pending requests...</p></td></tr>
              ) : (
                <>
                  {activeSubTab === "leave" && (leaveData.length === 0 ? <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400">No pending leave requests</td></tr> : leaveData.map((item, idx) => (
                    <tr key={idx} className="hover:bg-blue-50/20 align-middle">
                      <td className="px-6 py-4"><p className="text-sm font-bold text-slate-900">{item.leaveNo}</p><p className="text-[11px] font-semibold text-pink-600">{item.dateRequestedFrom} to {item.dateRequestedTo}</p></td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-pink-100 flex items-center justify-center text-pink-600 text-sm font-bold">{(item.nameOfEmployee || "?").charAt(0)}</div>
                          <div><p className="text-sm font-bold text-slate-800">{item.nameOfEmployee}</p><p className="text-[11px] text-slate-400 font-semibold">{item.employeeIdCode}</p></div>
                        </div>
                      </td>
                      <td className="px-6 py-4"><p className="text-xs text-slate-600 leading-relaxed max-w-xs">{item.reasonForRequestedLeave}</p></td>
                      <td className="px-6 py-4 text-center"><StatusBadge status={item.status2} /></td>
                      <td className="px-6 py-4 text-center"><button onClick={() => setSelectedRequest({ sheet: "Leave Fms", id: item.leaveNo, step: 2, rowIndex: item._row })} className="px-4 py-2 bg-blue-700 text-white text-xs font-bold rounded-xl hover:bg-blue-800 transition-all shadow-md shadow-blue-100">Take Action</button></td>
                    </tr>
                  )))}
                  {/* ... other subtabs (simplified) ... */}
                  {activeSubTab === "punch" && punchMissData.map((item, idx) => (
                    <tr key={idx} className="hover:bg-blue-50/20 align-middle">
                      <td className="px-6 py-4"><p className="text-sm font-bold text-slate-900">{item.pmNo}</p><p className="text-[11px] font-semibold text-slate-400">{item.date} ({item.inOut})</p></td>
                      <td className="px-6 py-4"><p className="text-sm font-bold text-slate-800">{item.name}</p></td>
                      <td className="px-6 py-4 text-xs text-slate-600">{item.reason}</td>
                      <td className="px-6 py-4 text-center"><StatusBadge status={item.status} /></td>
                      <td className="px-6 py-4 text-center"><button onClick={() => setSelectedRequest({ sheet: "Punch Miss Fms", id: item.pmNo, step: 1, rowIndex: item._row })} className="px-4 py-2 bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md">Action</button></td>
                    </tr>
                  ))}
                  {activeSubTab === "outside" && outsideAttendanceData.map((item, idx) => (
                    <tr key={idx} className="hover:bg-blue-50/20 align-middle">
                      <td className="px-6 py-4"><p className="text-sm font-bold text-slate-900">{item.date}</p><p className="text-[11px] font-semibold text-slate-400">{item.time}</p></td>
                      <td className="px-6 py-4"><p className="text-sm font-bold text-slate-800">{item.nameOfEmployee}</p></td>
                      <td className="px-6 py-4 text-xs text-slate-600">{item.what}</td>
                      <td className="px-6 py-4 text-center"><StatusBadge status={item.status} /></td>
                      <td className="px-6 py-4 text-center"><button onClick={() => setSelectedRequest({ sheet: "Outside Attendance", id: item.uniqueNo, step: 1, rowIndex: item._row })} className="px-4 py-2 bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md">Action</button></td>
                    </tr>
                  ))}
                  {activeSubTab === "holiday" && (holidayData.length === 0 ? (
                    <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400 font-semibold">No pending holiday work requests</td></tr>
                  ) : holidayData.map((item: any, idx) => (
                    <tr key={idx} className="hover:bg-blue-50/20 align-middle">
                      <td className="px-6 py-4"><p className="text-sm font-bold text-slate-900">{item.holidayDate || item.date}</p><p className="text-[11px] font-semibold text-slate-400">{item.dayName || item.hwNo}</p></td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-pink-100 flex items-center justify-center text-pink-600 text-sm font-bold">{(item.nameOfEmployee || "?").charAt(0)}</div>
                          <div><p className="text-sm font-bold text-slate-800">{item.nameOfEmployee}</p><p className="text-[11px] text-slate-400 font-semibold">{item.employeeIdCode}</p></div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600">{item.reasonForHolidayWork || item.reason || "—"}</td>
                      <td className="px-6 py-4 text-center"><StatusBadge status={item.status2 || item.status} /></td>
                      <td className="px-6 py-4 text-center"><button onClick={() => setSelectedRequest({ sheet: "Holiday Working Fms", id: item.hwNo, step: 2, rowIndex: item._row })} className="px-4 py-2 bg-blue-700 text-white text-xs font-bold rounded-xl hover:bg-blue-800 transition-all shadow-md shadow-blue-100">Take Action</button></td>
                    </tr>
                  )))}
                  {activeSubTab === "leaving" && (joiningData.length === 0 ? (
                    <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400 font-semibold">No pending leaving approvals</td></tr>
                  ) : joiningData.map((item, idx) => (
                    <tr key={idx} className="hover:bg-red-50/30 align-middle bg-red-50/10">
                      <td className="px-6 py-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-50 border border-red-100 rounded-xl">
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                          <p className="text-sm font-black text-red-700">{item.dateOfLeaving}</p>
                        </div>
                        <p className="text-[11px] text-slate-400 font-semibold mt-1">Date of Leaving</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-red-100 flex items-center justify-center text-red-600 text-sm font-bold shrink-0">{(item.nameOfEmployee || "?").charAt(0)}</div>
                          <div>
                            <p className="text-sm font-bold text-slate-800">{item.nameOfEmployee}</p>
                            <p className="text-[11px] text-slate-400 font-semibold">{item.employeeIdCode}&nbsp;·&nbsp;{item.designation}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600 leading-relaxed max-w-xs">{item.reasonOfLeaving || "—"}</td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5 animate-pulse" />Pending
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button onClick={() => setSelectedRequest({ sheet: "Joining Fms", id: item.employeeIdCode, step: 1, rowIndex: item._row })}
                          className="px-4 py-2 bg-red-600 text-white text-xs font-bold rounded-xl hover:bg-red-700 transition-all shadow-md shadow-red-100">
                          Process
                        </button>
                      </td>
                    </tr>
                  )))}

                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedRequest && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-8 text-center animate-in fade-in zoom-in duration-200">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mx-auto mb-4">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-1">Take Action</h3>
            <p className="text-slate-500 text-sm mb-8 font-semibold">Review and update the status for this request.</p>

            <div className="space-y-4 mb-8">
              {(selectedRequest.sheet === "Outside Attendance" || selectedRequest.sheet === "Punch Miss Fms") && (
                <div className="space-y-3">
                  <input placeholder="Planned Date/Time" type="text" onChange={e => setExtraFields({ ...extraFields, planned: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-sm" />
                  <input placeholder="Delay Remark (if any)" type="text" onChange={e => setExtraFields({ ...extraFields, delay: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-sm" />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => handleApprove(selectedRequest.sheet, selectedRequest.id, selectedRequest.step, "Rejected", undefined, selectedRequest.rowIndex)} className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-red-100 bg-red-50 text-red-600 font-bold hover:bg-red-100 transition-all"><XCircle className="w-6 h-6" />Reject</button>
              <button onClick={() => handleApprove(selectedRequest.sheet, selectedRequest.id, selectedRequest.step, "Work Done", undefined, selectedRequest.rowIndex)} className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-emerald-100 bg-emerald-50 text-emerald-600 font-bold hover:bg-emerald-100 transition-all"><CheckCircle className="w-6 h-6" />Approve</button>
            </div>
            <button onClick={() => { setSelectedRequest(null); setExtraFields({}); }} className="mt-8 text-slate-400 font-bold text-sm hover:text-slate-600 transition-colors">Close</button>
          </div>
        </div>
      )}
    </div>
  );
};
