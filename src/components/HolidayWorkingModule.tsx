import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { HolidayWorkingFms } from "../types";
import { Plus, Search, CheckCircle, AlertCircle, Loader2, Briefcase, X, Send } from "lucide-react";
import { format } from "date-fns";

const StatusBadge = ({ status }: { status: string }) => {
  const s = status || "Pending";
  const cfg =
    s === "Work Done" ? { bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe", label: "Approved" } :
      s === "Rejected" ? { bg: "#fef2f2", color: "#dc2626", border: "#fecaca", label: "Rejected" } :
        { bg: "#fffbeb", color: "#d97706", border: "#fde68a", label: "Pending" };
  return (
    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider" style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
      {cfg.label}
    </span>
  );
};

export const HolidayWorkingModule = () => {
  const { user } = useAuth();
  const [data, setData] = useState<HolidayWorkingFms[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState({
    status1: "Full Day",           // default to Full Day
    workingDateFrom: format(new Date(), "yyyy-MM-dd"),
    workingDateTo: format(new Date(), "yyyy-MM-dd"),
    numberOfDays: 1,
    workDoneReason: ""
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const result = await api.getHolidayWorking(user?.role === "Admin" ? undefined : user?.employeeId);
      setData((result || []).filter(d => d.timestamp));
    } catch (error) {
      console.error("Error fetching holiday working data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const payload = {
        ...formData,
        employeeId: user?.employeeId,
        name: user?.name,
        timestamp: format(new Date(), "yyyy-MM-dd HH:mm:ss")
      };
      const success = await api.submitHolidayWorking(payload as any);
      if (success) {
        setIsFormOpen(false);
        fetchData();
      }
    } catch (error) {
      console.error("Error submitting holiday working:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredData = useMemo(() => data.filter(item =>
    item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.employeeId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.holidayWorkingNo?.toLowerCase().includes(searchTerm.toLowerCase())
  ), [data, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input type="text" placeholder="Search holiday work records..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium text-sm" />
        </div>
        <button onClick={() => setIsFormOpen(true)} className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-2.5 text-white font-bold rounded-2xl shadow-lg shadow-blue-100 transition-all active:scale-[0.98]" style={{ background: "linear-gradient(135deg, #1e3a8a, #1d4ed8)" }}>
          <Plus className="w-5 h-5" />
          New Request
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4" style={{ borderTop: "4px solid #1d4ed8" }}>
          <div className="p-3 bg-blue-50 rounded-2xl text-blue-600"><Briefcase className="w-6 h-6" /></div>
          <div><p className="text-sm text-slate-500 font-bold">Total Requests</p><p className="text-3xl font-black text-slate-900 tracking-tight">{data.length}</p></div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4" style={{ borderTop: "4px solid #d97706" }}>
          <div className="p-3 bg-amber-50 rounded-2xl text-amber-600"><AlertCircle className="w-6 h-6" /></div>
          <div><p className="text-sm text-slate-500 font-bold">Pending</p><p className="text-3xl font-black text-slate-900 tracking-tight">{data.filter(d => d.status3 === "Pending").length}</p></div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4" style={{ borderTop: "4px solid #059669" }}>
          <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600"><CheckCircle className="w-6 h-6" /></div>
          <div><p className="text-sm text-slate-500 font-bold">Approved</p><p className="text-3xl font-black text-slate-900 tracking-tight">{data.filter(d => d.status3 === "Work Done").length}</p></div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto overflow-y-auto" style={{ maxHeight: "550px" }}>
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead className="sticky top-0 z-10" style={{ background: "linear-gradient(135deg, #eff6ff, #eef2ff)", borderBottom: "2px solid #bfdbfe" }}>
              <tr>
                {["HW No", "Date Range", "Employee", "Type", "Days", "Reason", "Status"].map(h => (
                  <th key={h} className="px-6 py-4 text-xs font-bold text-slate-500 whitespace-nowrap text-center">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                <tr><td colSpan={7} className="px-6 py-20 text-center"><Loader2 className="w-10 h-10 animate-spin text-blue-600 mx-auto mb-4" /><p className="text-slate-500 font-bold">Loading records...</p></td></tr>
              ) : filteredData.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-20 text-center text-slate-300 font-bold">No holiday work records found</td></tr>
              ) : (
                filteredData.map((item, idx) => (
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
                    <td className="px-6 py-4 text-center">
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-black uppercase tracking-wider">{item.status1}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm font-black text-slate-700">{item.numberOfDays}</span>
                      <span className="text-[10px] text-slate-400 font-bold ml-1 uppercase">Days</span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500 text-center max-w-[150px] truncate">{item.reason}</td>
                    <td className="px-6 py-4 text-center"><StatusBadge status={item.status3} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-[32px] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-8 border-b border-slate-100 bg-blue-50/30 flex items-center justify-between">
              <div><h3 className="text-xl font-black text-slate-900">Work From Home</h3><p className="text-xs text-slate-500 font-bold mt-1 uppercase tracking-widest"></p></div>
              <button onClick={() => setIsFormOpen(false)} className="p-2 hover:bg-white rounded-xl transition-colors shadow-sm"><X className="w-6 h-6 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 ml-1">Work Type</label>
                {/* Updated dropdown with Half Day / Full Day */}
                <select
                  value={formData.status1}
                  onChange={(e) => setFormData({ ...formData, status1: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-sm"
                >
                  <option value="Half Day">Half Day</option>
                  <option value="Full Day">Full Day</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5"><label className="text-xs font-bold text-slate-500 ml-1">Working From <span className="text-red-400">*</span></label><input type="date" required value={formData.workingDateFrom} onChange={(e) => setFormData({ ...formData, workingDateFrom: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-sm" /></div>
                <div className="space-y-1.5"><label className="text-xs font-bold text-slate-500 ml-1">Working To <span className="text-red-400">*</span></label><input type="date" required value={formData.workingDateTo} onChange={(e) => setFormData({ ...formData, workingDateTo: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-sm" /></div>
              </div>
              <div className="space-y-1.5"><label className="text-xs font-bold text-slate-500 ml-1">Total Days <span className="text-red-400">*</span></label><input type="number" step="0.5" min="0.5" required value={formData.numberOfDays} onChange={(e) => setFormData({ ...formData, numberOfDays: parseFloat(e.target.value) })} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-sm" /></div>
              <div className="space-y-1.5"><label className="text-xs font-bold text-slate-500 ml-1">Work Details <span className="text-red-400">*</span></label><textarea required value={formData.workDoneReason} onChange={(e) => setFormData({ ...formData, workDoneReason: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none h-24 resize-none font-bold text-sm" placeholder="Explain the work to be performed..." /></div>
              <div className="pt-4 flex gap-4"><button type="button" onClick={() => setIsFormOpen(false)} className="flex-1 py-4 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-all">Cancel</button><button type="submit" disabled={isLoading} className="flex-[2] py-4 text-white font-bold rounded-2xl hover:opacity-90 shadow-xl shadow-blue-100 transition-all flex items-center justify-center gap-3" style={{ background: "linear-gradient(135deg, #1e3a8a, #1d4ed8)" }}>{isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="w-5 h-5" /> Submit Request</>}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};